import { BigNumber, utils } from "ethers"
import {
  SavedTransaction,
  SavedTransactionStatus,
  SavedTransactionType,
  TokenInfo,
  TokenTransfer,
} from "../types/custom"
import { EIP155_CHAINS, TEIP155Chain } from "./EIP155Data"
import parseTxData, {
  ERC20_TRANSFER_SIGHASH,
  TransactionDescription,
} from "./parseTxData"
import { logger } from "../logger"
import { toError } from "./errors"
import { TokenListsType } from "../hooks/useBalances"

export type ExplorerTx = {
  to: string
  from: string
  input: string
  value: string
  hash: string
  nearHash?: string
  txreceipt_status: string
  timeStamp: string
  gasPrice: string
  gas: string
  nonce: string
}
export type InternalExplorerTx = {
  transactionHash: string
  to: string
  from: string
  value: string
  timeStamp: string
}
export type ExplorerFtEvent = {
  to: string
  from: string
  value: string
  hash: string
  timeStamp: string
  contractAddress: string
  tokenDecimal: string
  tokenName: string
  tokenSymbol: string
}
export type ExplorerData = {
  fromToTxs: ExplorerTx[] | null
  fromToInternal: InternalExplorerTx[] | null
  ftEvents: ExplorerFtEvent[] | null
  chainId: TEIP155Chain
}

const parseSimpleSendNep141 = ({
  transactions,
  parsedData,
  tx,
  chainId,
  nep141Token,
  localTransaction,
}: {
  transactions: SavedTransaction[]
  parsedData: TransactionDescription
  tx: ExplorerTx
  chainId: number
  nep141Token: TokenInfo
  localTransaction?: SavedTransaction
}) => {
  const tokenTransfers: TokenTransfer[] = [
    {
      token: nep141Token,
      amount: parsedData.nearData.amount,
      from: tx.from.toLowerCase(),
      to: parsedData.nearData.receiver_id,
    },
  ]
  if (!localTransaction) {
    transactions.push(
      formatIndexedTransaction({
        type: "send",
        tx,
        tokenTransfers,
        parsedData,
        chainId,
      })
    )
  } else {
    localTransaction.type = "send"
    localTransaction.token = tokenTransfers[0].token
    localTransaction.amount = tokenTransfers[0].amount
    localTransaction.recipient = tokenTransfers[0].to
    localTransaction.sender = tokenTransfers[0].from
    localTransaction.tokenTransfers = tokenTransfers
  }
}

const parseSimpleSendNativeNear = ({
  transactions,
  parsedData,
  tx,
  chainId,
  nativeCurrency,
  localTransaction,
}: {
  transactions: SavedTransaction[]
  parsedData: TransactionDescription
  tx: ExplorerTx
  chainId: number
  nativeCurrency: TokenInfo
  localTransaction?: SavedTransaction
}) => {
  const tokenTransfers: TokenTransfer[] = [
    {
      token: nativeCurrency,
      amount: tx.value,
      from: tx.from.toLowerCase(),
      to: parsedData?.nearReceiverId ?? "",
    },
  ]
  if (!localTransaction) {
    transactions.push(
      formatIndexedTransaction({
        type: "send",
        tx,
        tokenTransfers,
        parsedData,
        chainId,
      })
    )
  } else {
    localTransaction.type = "send"
    localTransaction.token = tokenTransfers[0].token
    localTransaction.amount = tokenTransfers[0].amount
    localTransaction.recipient = tokenTransfers[0].to
    localTransaction.sender = tokenTransfers[0].from
    localTransaction.tokenTransfers = tokenTransfers
  }
}

const parseNearTransaction = ({
  transactions,
  tx,
  chainId,
  nativeCurrency,
  tokenTransfers,
  parsedData,
  tokenLists,
  localTransaction,
}: {
  transactions: SavedTransaction[]
  tx: ExplorerTx
  chainId: number
  nativeCurrency: TokenInfo
  tokenTransfers: TokenTransfer[]
  parsedData?: TransactionDescription
  tokenLists?: TokenListsType
  localTransaction?: SavedTransaction
}) => {
  // NOTE: check if nep141Token or nep141TokenAsErc20 are known otherwise show the tx
  // as a dapp transaction because we don't have the metadata.
  // This function is not called if ftEvents and fromToInternal were available and the
  // transaction was already processed earlier in updateTransactionsEvmData.
  const nep141Token = parsedData?.nearReceiverId
    ? tokenLists?.[`eip155:${chainId}` as TEIP155Chain]?.find(
        (t) =>
          t.address.toLowerCase() ===
          `0x${utils
            .keccak256(Buffer.from(parsedData.nearReceiverId!))
            .slice(26, 66)}`
      )
    : undefined
  const nep141TokenAsErc20 = tokenLists?.[
    `eip155:${chainId}` as TEIP155Chain
  ]?.find((t) => t.address.toLowerCase() === tx.to.toLowerCase())
  if (
    nep141Token &&
    parsedData?.nearData &&
    parsedData?.nearReceiverId &&
    parsedData?.nearFunctionName === "ft_transfer"
  ) {
    // Simple send NEP-141 from welcome-to-near portfolio.
    parseSimpleSendNep141({
      transactions,
      parsedData,
      tx,
      chainId,
      nep141Token,
      localTransaction,
    })
  } else if (parsedData?.nearReceiverId && parsedData?.name === "transfer") {
    // Simple send native $NEAR from welcome-to-near portfolio.
    parseSimpleSendNativeNear({
      transactions,
      parsedData,
      tx,
      chainId,
      nativeCurrency,
      localTransaction,
    })
  } else if (
    nep141TokenAsErc20 &&
    parsedData?.args &&
    tx.txreceipt_status === "1" &&
    tx.input.startsWith(ERC20_TRANSFER_SIGHASH)
  ) {
    // Simple send ERC-20 from an Ethereum wallet.
    const tokenTransfers: TokenTransfer[] = [
      {
        token: nep141TokenAsErc20,
        amount: parsedData.args[1].toString(),
        from: tx.from,
        to: parsedData.args[0],
      },
    ]
    if (!localTransaction) {
      transactions.push(
        formatIndexedTransaction({
          type: "send",
          tx,
          tokenTransfers,
          parsedData,
          chainId,
        })
      )
    } else {
      localTransaction.type = "send"
      localTransaction.sender = tx.from.toLowerCase()
      localTransaction.tokenTransfers = tokenTransfers
    }
  } else {
    if (!localTransaction) {
      transactions.push(
        formatIndexedTransaction({
          type: "dapp",
          tx,
          tokenTransfers,
          parsedData,
          chainId,
        })
      )
    } else {
      localTransaction.type = "dapp"
      localTransaction.tokenTransfers = tokenTransfers
    }
  }
}

// Update the transactions object with explorer data.
export const updateTransactionsEvmData = async ({
  wallet,
  transactions,
  explorerData,
  tokenLists,
}: {
  wallet: string
  transactions: SavedTransaction[]
  explorerData: ExplorerData
  tokenLists?: TokenListsType
}) => {
  const { fromToTxs, fromToInternal, ftEvents, chainId } = explorerData
  try {
    if (!fromToTxs || !fromToInternal || !ftEvents) {
      throw new Error(`Explorer data not available for chain: ${chainId}`)
    }
    const chain = EIP155_CHAINS[chainId]
    const nativeCurrency = {
      address: "0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE",
      ...chain.nativeCurrency,
    }

    // eslint-disable-next-line no-restricted-syntax
    for (const tx of fromToTxs) {
      const to = tx.to.toLowerCase()
      const from = tx.from.toLowerCase()
      const localTransaction = transactions.find(
        (localTx) => localTx.hash === tx.hash
      )
      if (localTransaction && localTransaction.type !== "dapp") {
        // NOTE: the transaction was already processed to a send/receive/swap.
        // If processed again with fewer events it would be converted to the wrong type.
        // There is still a small chance that a tx is parsed to the wrong type in case of
        // missing event data (for example a send instead of a swap).
        // eslint-disable-next-line no-continue
        continue
      }
      if (to === wallet && tx.value !== "0") {
        // Receive native currency
        const tokenTransfers: TokenTransfer[] = [
          {
            token: nativeCurrency,
            amount: tx.value,
            from: tx.from,
            to: tx.to,
          },
        ]
        const txType = from === wallet ? "send" : "receive"
        if (!localTransaction) {
          transactions.push(
            formatIndexedTransaction({
              type: txType,
              tx,
              tokenTransfers,
              chainId: chain.chainId,
            })
          )
        } else {
          localTransaction.type = txType
          localTransaction.sender = tx.from
          localTransaction.tokenTransfers = tokenTransfers
        }
      } else if (from === wallet && tx.input === "0x") {
        // Simple send native currency
        const tokenTransfers: TokenTransfer[] = [
          {
            token: nativeCurrency,
            amount: tx.value,
            from: tx.from,
            to: tx.to,
          },
        ]
        if (!localTransaction) {
          transactions.push(
            formatIndexedTransaction({
              type: "send",
              tx,
              tokenTransfers,
              chainId: chain.chainId,
            })
          )
        } else {
          localTransaction.type = "send"
          localTransaction.sender = tx.from
          localTransaction.tokenTransfers = tokenTransfers
        }
      } else if (from === wallet) {
        // Other transactions (ERC20, dapp interactions)
        let parsedData
        if (
          !localTransaction?.parsedData &&
          tx.to.length &&
          !localTransaction?.tokenTransfers
        ) {
          // NOTE: querying the abi in explorer for every tx is slow and contracts are not regularly verified
          // so we only query it when the indexed data (tokenTransfers) hasn't been processed yet.
          // To update the parsedData later, user can clear the transaction history.
          try {
            parsedData = await parseTxData(
              { to: tx.to, data: tx.input, value: tx.value },
              chainId
            )
          } catch (error) {}
        }
        if (parsedData && localTransaction) {
          localTransaction.parsedData = parsedData
        }
        if (!parsedData && localTransaction?.parsedData) {
          parsedData = localTransaction.parsedData
        }
        const txErc20Events = ftEvents.filter(
          (e) => e.hash === (tx.nearHash ?? tx.hash)
        )
        if (
          txErc20Events.length === 1 &&
          tx.input.startsWith(ERC20_TRANSFER_SIGHASH)
        ) {
          // Simple send ERC-20
          const event = txErc20Events[0]
          const token: TokenInfo = {
            address: event.contractAddress,
            symbol: event.tokenSymbol,
            name: event.tokenName,
            decimals: +event.tokenDecimal,
            logoURI: "",
          }
          const tokenTransfers: TokenTransfer[] = [
            {
              token,
              amount: event.value,
              from: event.from,
              to: event.to,
            },
          ]
          if (!localTransaction) {
            transactions.push(
              formatIndexedTransaction({
                type: "send",
                tx,
                tokenTransfers,
                parsedData,
                chainId: chain.chainId,
              })
            )
          } else {
            localTransaction.type = "send"
            localTransaction.sender = event.from
            localTransaction.tokenTransfers = tokenTransfers
          }
        } else {
          const sendEvents = txErc20Events.filter(
            (e) => e.from.toLowerCase() === wallet
          )
          const receiveEvents = txErc20Events.filter(
            (e) => e.to.toLowerCase() === wallet
          )
          const internalReceiveEth = fromToInternal.filter(
            (internalTx) =>
              internalTx.transactionHash === (tx.nearHash ?? tx.hash) &&
              internalTx.from !== wallet
          )
          if (tx.value !== "0" && receiveEvents.length === 1) {
            // Swap ETH for ERC-20
            const event = receiveEvents[0]
            const tokenTransfers: TokenTransfer[] = [
              {
                token: nativeCurrency,
                amount: tx.value,
                from: tx.from,
                // NOTE: nearReceiverId is the actual recipient of a NEAR Protocol tx.
                // But this case should never happen because $NEAR is converted to wNEAR before a swap.
                to: parsedData?.nearReceiverId ?? tx.to,
              },
              {
                token: {
                  address: event.contractAddress,
                  symbol: event.tokenSymbol,
                  name: event.tokenName,
                  decimals: +event.tokenDecimal,
                  logoURI: "",
                },
                amount: event.value,
                from: event.from,
                to: event.to,
              },
            ]
            if (!localTransaction) {
              transactions.push(
                formatIndexedTransaction({
                  type: "swap",
                  tx,
                  tokenTransfers,
                  parsedData,
                  chainId: chain.chainId,
                })
              )
            } else {
              localTransaction.type = "swap"
              localTransaction.fromToken = tokenTransfers[0].token
              localTransaction.fromAmount = tokenTransfers[0].amount
              localTransaction.toToken = tokenTransfers[1].token
              localTransaction.toAmount = tokenTransfers[1].amount
              localTransaction.tokenTransfers = tokenTransfers
            }
          } else if (
            sendEvents.length === 1 &&
            receiveEvents.length === 1 &&
            // NOTE: a failed NEP-141 swap will refund the token and create events.
            sendEvents[0].contractAddress !== receiveEvents[0].contractAddress
          ) {
            // Swap ERC-20 for ERC-20
            const sendEvent = sendEvents[0]
            const receiveEvent = receiveEvents[0]
            const tokenTransfers: TokenTransfer[] = [
              {
                token: {
                  address: sendEvent.contractAddress,
                  symbol: sendEvent.tokenSymbol,
                  name: sendEvent.tokenName,
                  decimals: +sendEvent.tokenDecimal,
                  logoURI: "",
                },
                amount: sendEvent.value,
                from: sendEvent.from,
                to: sendEvent.to,
              },
              {
                token: {
                  address: receiveEvent.contractAddress,
                  symbol: receiveEvent.tokenSymbol,
                  name: receiveEvent.tokenName,
                  decimals: +receiveEvent.tokenDecimal,
                  logoURI: "",
                },
                amount: receiveEvent.value,
                from: receiveEvent.from,
                to: receiveEvent.to,
              },
            ]
            if (!localTransaction) {
              transactions.push(
                formatIndexedTransaction({
                  type: "swap",
                  tx,
                  tokenTransfers,
                  parsedData,
                  chainId: chain.chainId,
                })
              )
            } else {
              localTransaction.type = "swap"
              localTransaction.fromToken = tokenTransfers[0].token
              localTransaction.fromAmount = tokenTransfers[0].amount
              localTransaction.toToken = tokenTransfers[1].token
              localTransaction.toAmount = tokenTransfers[1].amount
              localTransaction.tokenTransfers = tokenTransfers
            }
          } else if (
            sendEvents.length === 1 &&
            internalReceiveEth.length === 1
          ) {
            // Swap ERC-20 for ETH
            const event = sendEvents[0]
            const internalTx = internalReceiveEth[0]
            const tokenTransfers: TokenTransfer[] = [
              {
                token: {
                  address: event.contractAddress,
                  symbol: event.tokenSymbol,
                  name: event.tokenName,
                  decimals: +event.tokenDecimal,
                  logoURI: "",
                },
                amount: event.value,
                from: event.from,
                to: event.to,
              },
              {
                token: nativeCurrency,
                amount: internalTx.value,
                from: internalTx.from,
                to: internalTx.to,
              },
            ]
            if (!localTransaction) {
              transactions.push(
                formatIndexedTransaction({
                  type: "swap",
                  tx,
                  tokenTransfers,
                  parsedData,
                  chainId: chain.chainId,
                })
              )
            } else {
              localTransaction.type = "swap"
              localTransaction.fromToken = tokenTransfers[0].token
              localTransaction.fromAmount = tokenTransfers[0].amount
              localTransaction.toToken = tokenTransfers[1].token
              localTransaction.toAmount = tokenTransfers[1].amount
              localTransaction.tokenTransfers = tokenTransfers
            }
          } else {
            // Other dapp interactions (claim, stake...)
            // NOTE: a swap with a custom recipient will appear here because
            // the wallet didn't receive tokens.
            const sendEth =
              tx.value !== "0"
                ? [
                    {
                      token: nativeCurrency,
                      amount: tx.value,
                      from: tx.from,
                      // NOTE: nearReceiverId is the actual recipient of a NEAR Protocol tx.
                      to: parsedData?.nearReceiverId ?? tx.to,
                      timeStamp: tx.timeStamp,
                    },
                  ]
                : []
            const tokenTransfers: TokenTransfer[] = [
              ...sendEth,
              ...sendEvents.map((e) => ({
                token: {
                  address: e.contractAddress,
                  symbol: e.tokenSymbol,
                  name: e.tokenName,
                  decimals: +e.tokenDecimal,
                  logoURI: "",
                },
                amount: e.value,
                from: e.from,
                to: e.to,
                timeStamp: e.timeStamp,
              })),
              ...receiveEvents.map((e) => ({
                token: {
                  address: e.contractAddress,
                  symbol: e.tokenSymbol,
                  name: e.tokenName,
                  decimals: +e.tokenDecimal,
                  logoURI: "",
                },
                amount: e.value,
                from: e.from,
                to: e.to,
                timeStamp: e.timeStamp,
              })),
              ...internalReceiveEth.map((i) => ({
                token: nativeCurrency,
                amount: i.value,
                from: i.from,
                to: i.to,
                timeStamp: i.timeStamp,
              })),
            ].sort(
              (a, b) =>
                new Date(b.timeStamp).getTime() -
                new Date(a.timeStamp).getTime()
            )
            if (chainId === "eip155:398" || chainId === "eip155:397") {
              // NOTE: If the transfer type was not parsed previously using ftEvents and fromToInternal,
              // parseNearTransaction will parse simple sends (NEP-141, ERC-20, native NEAR) without using events.
              parseNearTransaction({
                transactions,
                parsedData,
                tx,
                chainId: chain.chainId,
                nativeCurrency,
                tokenTransfers,
                tokenLists,
                localTransaction,
              })
            } else {
              if (!localTransaction) {
                transactions.push(
                  formatIndexedTransaction({
                    type: "dapp",
                    tx,
                    tokenTransfers,
                    parsedData,
                    chainId: chain.chainId,
                  })
                )
              } else if (!localTransaction.tokenTransfers) {
                localTransaction.type = "dapp"
                localTransaction.tokenTransfers = tokenTransfers
              }
            }
          }
        }
      }
    }

    // Send/receive tokens (ERC-20 or ETH) in a transaction not initiated by the wallet.
    const involvedErc20Events = ftEvents.filter(
      (e) => !fromToTxs.find((tx) => (tx.nearHash ?? tx.hash) === e.hash)
    )
    // Only receive because sending ETH from EOA is not possible without signing a tx (in case of ERC-20 it is possible with approve/transaferFrom).
    const receiveEth = fromToInternal.filter(
      (internalTx) =>
        !fromToTxs.find(
          (tx) => (tx.nearHash ?? tx.hash) === internalTx.transactionHash
        )
    )
    // eslint-disable-next-line no-restricted-syntax
    for (const event of involvedErc20Events) {
      const localTransaction = transactions.find(
        (localTx) => (localTx.nearHash ?? localTx.hash) === event.hash
      )
      if (localTransaction) {
        // Already processed and created a local transaction for this token transfer
        // eslint-disable-next-line no-continue
        continue
      }
      const txInvolvedEvents = involvedErc20Events.filter(
        (e) => e.hash === event.hash
      )
      const internalReceiveEth = receiveEth.filter(
        (i) => i.transactionHash === event.hash
      )
      if (
        txInvolvedEvents.length === 1 &&
        internalReceiveEth.length === 0 &&
        // NOTE: if tokens were sent from the wallet it is a contract interaction with transferFrom
        event.from.toLowerCase() !== wallet
      ) {
        // Simple receive ERC-20 or swap with custom recipient.
        const tokenTransfers: TokenTransfer[] = [
          {
            token: {
              address: event.contractAddress,
              symbol: event.tokenSymbol,
              name: event.tokenName,
              decimals: +event.tokenDecimal,
              logoURI: "",
            },
            amount: event.from !== event.to ? event.value : "0",
            from: event.from,
            to: event.to,
          },
        ]
        transactions.push(
          formatIndexedEvent({
            type: "receive",
            hash: event.hash,
            timeStamp: +event.timeStamp,
            tokenTransfers,
            chainId: chain.chainId,
          })
        )
      } else {
        // TODO: Handle the "swap" type. For example a 1inch intent being fulfilled:
        // A user approved ERC-20 and signed a message with the intent, then an LP executed
        // the intent on behalf of the user. 1inch router doesn't currently support these
        // transactions on Aurora.
        // Other dapp interactions where multiple transfers were made.
        const tokenTransfers: TokenTransfer[] = [
          ...txInvolvedEvents.map((e) => ({
            token: {
              address: e.contractAddress,
              symbol: e.tokenSymbol,
              name: e.tokenName,
              decimals: +e.tokenDecimal,
              logoURI: "",
            },
            amount: e.value,
            from: e.from,
            to: e.to,
            timeStamp: e.timeStamp,
          })),
          ...internalReceiveEth.map((i) => ({
            token: nativeCurrency,
            amount: i.value,
            from: i.from,
            to: i.to,
            timeStamp: i.timeStamp,
          })),
        ].sort(
          (a, b) =>
            new Date(b.timeStamp).getTime() - new Date(a.timeStamp).getTime()
        )
        transactions.push(
          formatIndexedEvent({
            type: "dapp",
            hash: event.hash,
            timeStamp: +event.timeStamp,
            tokenTransfers,
            chainId: chain.chainId,
          })
        )
      }
    }
    // eslint-disable-next-line no-restricted-syntax
    for (const internalTx of receiveEth) {
      const localTransaction = transactions.find(
        (localTx) =>
          (localTx.nearHash ?? localTx.hash) === internalTx.transactionHash
      )
      if (localTransaction) {
        // Already processed and created a local transaction for this token transfer
        // eslint-disable-next-line no-continue
        continue
      }
      const txInvolvedEvents = involvedErc20Events.filter(
        (e) => e.hash === internalTx.transactionHash
      )
      const internalReceiveEth = receiveEth.filter(
        (i) => i.transactionHash === internalTx.transactionHash
      )
      if (txInvolvedEvents.length === 0 && internalReceiveEth.length === 1) {
        // Simple receive ETH or swap with custom recipient.
        const tokenTransfers: TokenTransfer[] = [
          {
            token: nativeCurrency,
            amount: internalTx.value,
            from: internalTx.from,
            to: internalTx.to,
          },
        ]
        transactions.push(
          formatIndexedEvent({
            type: "receive",
            hash: internalTx.transactionHash,
            timeStamp: +internalTx.timeStamp,
            tokenTransfers,
            chainId: chain.chainId,
          })
        )
      } else {
        // TODO: Handle the "swap" type. For example a 1inch intent being fulfilled:
        // A user approved ERC-20 and signed a message with the intent, then an LP executed
        // the intent on behalf of the user. 1inch router doesn't currently support these
        // transactions on Aurora.
        // Other dapp interactions where multiple transfers were made.
        const tokenTransfers: TokenTransfer[] = [
          ...txInvolvedEvents.map((e) => ({
            token: {
              address: e.contractAddress,
              symbol: e.tokenSymbol,
              name: e.tokenName,
              decimals: +e.tokenDecimal,
              logoURI: "",
            },
            amount: e.value,
            from: e.from,
            to: e.to,
            timeStamp: e.timeStamp,
          })),
          ...internalReceiveEth.map((i) => ({
            token: nativeCurrency,
            amount: i.value,
            from: i.from,
            to: i.to,
            timeStamp: i.timeStamp,
          })),
        ].sort(
          (a, b) =>
            new Date(b.timeStamp).getTime() - new Date(a.timeStamp).getTime()
        )
        transactions.push(
          formatIndexedEvent({
            type: "dapp",
            hash: internalTx.transactionHash,
            timeStamp: +internalTx.timeStamp,
            tokenTransfers,
            chainId: chain.chainId,
          })
        )
      }
    }
  } catch (error) {
    // NOTE: catch the error and continue sync of other chains.
    logger.error(
      `Failed to update chain ${chainId} indexed data from explorer: ${
        toError(error).message
      }`
    )
  }
}

const formatIndexedTransaction = ({
  type,
  tokenTransfers,
  tx,
  parsedData,
  chainId,
}: {
  type: SavedTransactionType
  tokenTransfers: TokenTransfer[]
  tx: ExplorerTx
  chainId: number
  parsedData?: TransactionDescription
}): SavedTransaction => {
  const savedTransactionDraft = {
    hash: tx.hash,
    type,
    status:
      tx.txreceipt_status === "1"
        ? "succeded"
        : ("failed" as SavedTransactionStatus),
    date: new Date(+tx.timeStamp * 1000).toISOString(),
    tx: {
      from: tx.from,
      to: tx.to,
      data: tx.input.length > 2 ? tx.input : "",
      value: BigNumber.from(tx.value),
      gasPrice: BigNumber.from(tx.gasPrice),
      gasLimit: BigNumber.from(tx.gas),
      nonce: +tx.nonce,
      chainId,
      type: 0,
    },
    parsedData,
    tokenTransfers,
  }
  if (type === "send" || type === "receive") {
    return {
      ...savedTransactionDraft,
      token: tokenTransfers[0].token,
      amount: tokenTransfers[0].amount,
      recipient: tokenTransfers[0].to,
      sender: tokenTransfers[0].from,
    }
  } else if (type === "swap") {
    return {
      ...savedTransactionDraft,
      fromToken: tokenTransfers[0].token,
      fromAmount: tokenTransfers[0].amount,
      toToken: tokenTransfers[1].token,
      toAmount: tokenTransfers[1].amount,
    }
  } else if (type === "dapp") {
    return savedTransactionDraft
  } else {
    throw new Error("Invalid saved transaction type.")
  }
}

const formatIndexedEvent = ({
  type,
  tokenTransfers,
  hash,
  timeStamp,
  chainId,
}: {
  type: SavedTransactionType
  tokenTransfers: TokenTransfer[]
  hash: string
  timeStamp: number
  chainId: number
}): SavedTransaction => {
  const savedTransactionDraft = {
    hash,
    type,
    status: "succeded" as SavedTransactionStatus,
    date: new Date(timeStamp * 1000).toISOString(),
    tokenTransfers,
    tx: { chainId, hash },
  }
  if (type === "send") {
    throw new Error("A tx type 'send' cannot be an InvolvedWalletTransaction.")
  }
  if (type === "receive") {
    return {
      ...savedTransactionDraft,
      token: tokenTransfers[0].token,
      amount: tokenTransfers[0].amount,
      recipient: tokenTransfers[0].to,
      sender: tokenTransfers[0].from,
    }
  } else {
    return savedTransactionDraft
  }
}
