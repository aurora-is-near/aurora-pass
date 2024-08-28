import { BigNumber, providers } from "ethers"
import AsyncStorage from "@react-native-async-storage/async-storage"
import {
  SavedTransaction,
  SavedTransactionStatus,
  SavedTransactionType,
  TokenInfo,
  TokenTransfer,
  WalletTransaction,
} from "../types/custom"
import { TRANSACTIONS } from "./constants"
import { featureFlags } from "../feature-flags"
import { AURORA_CHAINS, EIP155_CHAINS, TEIP155Chain } from "./EIP155Data"
import parseTxData, {
  ERC20_TRANSFER_SIGHASH,
  TransactionDescription,
} from "./parseTxData"
import { logger } from "../logger"
import { toError } from "./errors"

type EvmExplorerTx = {
  to: string
  from: string
  input: string
  value: string
  hash: string
  txreceipt_status: string
  timeStamp: string
  gasPrice: string
  gas: string
  nonce: string
}
type EvmInternalExplorerTx = {
  transactionHash: string
  to: string
  from: string
  value: string
  timeStamp: string
}
type EvmExplorerErc20Event = {
  to: string
  from: string
  input: string
  value: string
  hash: string
  timeStamp: string
  contractAddress: string
  tokenDecimal: string
  tokenName: string
  tokenSymbol: string
}
type ExplorerData = {
  fromToTxs: EvmExplorerTx[] | null
  fromToInternal: EvmInternalExplorerTx[] | null
  erc20Events: EvmExplorerErc20Event[] | null
  chainId: TEIP155Chain
}

export const saveTransaction = async (transaction: SavedTransaction) => {
  const transactions = JSON.parse(
    (await AsyncStorage.getItem(TRANSACTIONS)) ?? "[]"
  )

  const allTransactions = [...transactions, transaction]

  await AsyncStorage.setItem(TRANSACTIONS, JSON.stringify(allTransactions))
}

export const deleteTransactions = async () => {
  await AsyncStorage.removeItem(TRANSACTIONS)
}

export const checkTransactionsStatus = async () => {
  let transactions: SavedTransaction[] = JSON.parse(
    (await AsyncStorage.getItem(TRANSACTIONS)) ?? "[]"
  )
  transactions = await Promise.all(
    transactions.map(async (transaction) => {
      const tx = transaction.tx as WalletTransaction
      if (transaction.status !== "pending" || !tx.from) {
        return transaction
      }
      const provider = new providers.JsonRpcProvider(
        EIP155_CHAINS[`eip155:${transaction.tx.chainId}` as TEIP155Chain].rpc
      )
      const nonce = await provider.getTransactionCount(tx.from)
      if (nonce <= tx.nonce) {
        return transaction
      }
      const receipt = await provider.getTransactionReceipt(transaction.hash)
      if (!receipt && nonce > tx.nonce + 1) {
        // Aurora rpc infra doens't guaranty that a mined nonce will have its tx receipt available.
        // We keep the transaction as pending until we are sure the tx is dropped (tx is replaced and new tx executed on top).
        return { ...transaction, status: "dropped" }
      } else if (!receipt) {
        return transaction
      }
      return {
        ...transaction,
        status: receipt.status ? "succeded" : "failed",
      }
    })
  )
  await AsyncStorage.setItem(TRANSACTIONS, JSON.stringify(transactions))
  return transactions
}

// Update the transactions object with explorer data.
export const updateTransactionsEvmData = async ({
  wallet,
  transactions,
  explorerData,
}: {
  wallet: string
  transactions: SavedTransaction[]
  explorerData: ExplorerData
}) => {
  const { fromToTxs, fromToInternal, erc20Events, chainId } = explorerData
  try {
    if (!fromToTxs || !fromToInternal || !erc20Events) {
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
      if (to === wallet) {
        // Receive ETH
        if (to === from) {
          // Wallet sent ETH to itself, tx data is ignored.
          const tokenTransfers: TokenTransfer[] = [
            {
              token: nativeCurrency,
              amount: "0",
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
          } else if (!localTransaction.tokenTransfers) {
            localTransaction.type = "send"
            localTransaction.sender = tx.from
            localTransaction.tokenTransfers = tokenTransfers
          }
        } else {
          // Simple receive ETH, tx data is ignored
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
                type: "receive",
                tx,
                tokenTransfers,
                chainId: chain.chainId,
              })
            )
          } else if (!localTransaction.tokenTransfers) {
            localTransaction.type = "receive"
            localTransaction.sender = tx.from
            localTransaction.tokenTransfers = tokenTransfers
          }
        }
      } else if (from === wallet && tx.input === "0x") {
        // Simple send ETH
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
        } else if (!localTransaction.tokenTransfers) {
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
        const txErc20Events = erc20Events.filter((e) => e.hash === tx.hash)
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
          } else if (!localTransaction.tokenTransfers) {
            localTransaction.type = "send"
            localTransaction.sender = event.from
            localTransaction.tokenTransfers = tokenTransfers
          }
          if (parsedData && localTransaction) {
            localTransaction.parsedData = parsedData
          }
        } else {
          const sendEvents = txErc20Events.filter(
            (e) => e.from.toLowerCase() === wallet
          )
          const receiveEvents = txErc20Events.filter(
            (e) => e.to.toLowerCase() === wallet
          )
          const internalReceiveEth = fromToInternal.filter(
            (internalTx) => internalTx.transactionHash === tx.hash
          )
          if (tx.value !== "0" && receiveEvents.length === 1) {
            // Swap ETH for ERC-20
            const event = receiveEvents[0]
            const tokenTransfers: TokenTransfer[] = [
              {
                token: nativeCurrency,
                amount: tx.value,
                from: tx.from,
                to: tx.to,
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
            } else if (!localTransaction.tokenTransfers) {
              localTransaction.type = "swap"
              localTransaction.fromToken = tokenTransfers[0].token
              localTransaction.fromAmount = tokenTransfers[0].amount
              localTransaction.toToken = tokenTransfers[1].token
              localTransaction.toAmount = tokenTransfers[1].amount
              localTransaction.tokenTransfers = tokenTransfers
            }
            if (parsedData && localTransaction) {
              localTransaction.parsedData = parsedData
            }
          } else if (sendEvents.length === 1 && receiveEvents.length === 1) {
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
            } else if (!localTransaction.tokenTransfers) {
              localTransaction.type = "swap"
              localTransaction.fromToken = tokenTransfers[0].token
              localTransaction.fromAmount = tokenTransfers[0].amount
              localTransaction.toToken = tokenTransfers[1].token
              localTransaction.toAmount = tokenTransfers[1].amount
              localTransaction.tokenTransfers = tokenTransfers
            }
            if (parsedData && localTransaction) {
              localTransaction.parsedData = parsedData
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
            } else if (!localTransaction.tokenTransfers) {
              localTransaction.type = "swap"
              localTransaction.fromToken = tokenTransfers[0].token
              localTransaction.fromAmount = tokenTransfers[0].amount
              localTransaction.toToken = tokenTransfers[1].token
              localTransaction.toAmount = tokenTransfers[1].amount
              localTransaction.tokenTransfers = tokenTransfers
            }
            if (parsedData && localTransaction) {
              localTransaction.parsedData = parsedData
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
                      to: tx.to,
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
            if (parsedData && localTransaction) {
              localTransaction.parsedData = parsedData
            }
          }
        }
      }
    }

    // Send/receive tokens (ERC-20 or ETH) in a transaction not initiated by the wallet.
    const involvedErc20Events = erc20Events.filter(
      (e) => !fromToTxs.find((tx) => tx.hash === e.hash)
    )
    // Only receive because sending ETH from EOA is not possible without signing a tx (in case of ERC-20 it is possible with approve/transaferFrom).
    const receiveEth = fromToInternal.filter(
      (internalTx) =>
        !fromToTxs.find((tx) => tx.hash === internalTx.transactionHash)
    )
    // eslint-disable-next-line no-restricted-syntax
    for (const event of involvedErc20Events) {
      const localTransaction = transactions.find(
        (localTx) => localTx.hash === event.hash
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
        (localTx) => localTx.hash === internalTx.transactionHash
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

export const syncTransactionsIndexedData = async (walletAddress: string) => {
  const wallet = walletAddress.toLowerCase()
  const explorerChainData: ExplorerData[] = await Promise.all(
    AURORA_CHAINS.map(async (chainId) => {
      const chain = EIP155_CHAINS[chainId]
      try {
        // All wallet transaction where from or to is the wallet.
        const fromToResult = await fetch(
          `${chain.explorer}/api?module=account&action=txlist&address=${wallet}&sort=desc`,
          { method: "GET" }
        )
        const { result: fromToTxs }: { result: EvmExplorerTx[] } =
          await fromToResult.json()

        // All internal transactions where from or to is the wallet. Since the wallet is EOA, this should only return results where to is the wallet (received ETH)
        const fromToInternalResult = await fetch(
          `${chain.explorer}/api?module=account&action=txlistinternal&address=${wallet}&sort=desc`,
          { method: "GET" }
        )
        const { result: fromToInternal }: { result: EvmInternalExplorerTx[] } =
          await fromToInternalResult.json()

        // All ERC-20 transfers: some happened within fromToTxs transactions.
        const erc20Results = await fetch(
          `${chain.explorer}/api?module=account&action=tokentx&address=${wallet}&sort=desc`,
          { method: "GET" }
        )
        const { result: erc20Events }: { result: EvmExplorerErc20Event[] } =
          await erc20Results.json()

        return {
          chainId,
          fromToTxs,
          fromToInternal,
          erc20Events,
        }
      } catch (error) {
        return {
          chainId,
          fromToTxs: null,
          fromToInternal: null,
          erc20Events: null,
        }
      }
    })
  )
  const transactions: SavedTransaction[] = JSON.parse(
    (await AsyncStorage.getItem(TRANSACTIONS)) ?? "[]"
  )
  // eslint-disable-next-line no-restricted-syntax
  for (const explorerData of explorerChainData) {
    if (
      explorerData.chainId === "eip155:398" ||
      explorerData.chainId === "eip155:397"
    ) {
      // eslint-disable-next-line no-continue
      continue
      // TODO: updateTransactionsNearData
    } else {
      await updateTransactionsEvmData({ wallet, transactions, explorerData })
    }
  }
  await AsyncStorage.setItem(TRANSACTIONS, JSON.stringify(transactions))
  return transactions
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
  tx: EvmExplorerTx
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

export const getTransactions = async (): Promise<SavedTransaction[]> => {
  const transactions: SavedTransaction[] = JSON.parse(
    (await AsyncStorage.getItem(TRANSACTIONS)) ?? "[]"
  )
  if (!featureFlags.getAsBoolean("example_transactions")) {
    return transactions
  }

  const exampleTransactions: SavedTransaction[] = [
    {
      hash: "0x1",
      type: "swap",
      fromToken: {
        symbol: "AURORA",
        address: "",
        name: "",
        decimals: 18,
        logoURI: "",
      },
      fromAmount: "",
      toToken: {
        symbol: "ETH",
        address: "0x8BEc47865aDe3B172A928df8f990Bc7f2A3b9f79",
        name: "",
        decimals: 18,
        logoURI: "",
      },
      toAmount: "543200000000000000",
      status: "failed",
      date: new Date("01-05-2024").toISOString(),
      tx: { chainId: 1313161556 } as WalletTransaction,
    },
    {
      hash: "0x2",
      type: "send",
      token: {
        symbol: "AURORA",
        address: "",
        name: "",
        decimals: 18,
        logoURI: "",
      },
      amount: "1000000000000000000000",
      recipient: "0x8BEc47865aDe3B172A928df8f990Bc7f2A3b9f79",
      status: "succeded",
      date: new Date("01-03-2024").toISOString(),
      tx: { chainId: 1313161556 } as WalletTransaction,
    },
    {
      hash: "0x3",
      type: "swap",
      fromAmount: "",
      fromToken: {
        symbol: "ETH",
        address: "",
        name: "",
        decimals: 18,
        logoURI: "",
      },
      toToken: {
        symbol: "AURORA",
        address: "0x8BEc47865aDe3B172A928df8f990Bc7f2A3b9f79",
        name: "",
        decimals: 18,
        logoURI: "",
      },
      toAmount: "100432000000000000000",
      status: "succeded",
      date: new Date("01-04-2024").toISOString(),
      tx: { chainId: 1313161556 } as WalletTransaction,
    },
    {
      hash: "0x4",
      type: "receive",
      token: {
        symbol: "AURORA",
        address: "",
        name: "",
        decimals: 18,
        logoURI: "",
      },
      amount: "500000000000000000000",
      status: "succeded",
      date: new Date("01-02-2024").toISOString(),
      tx: { chainId: 1313161556 } as WalletTransaction,
    },
    {
      hash: "0x5",
      type: "dapp",
      status: "succeded",
      date: new Date("01-01-2024").toISOString(),
      tx: {
        chainId: 1313161556,
        to: "0x8BEc47865aDe3B172A928df8f990Bc7f2A3b9f79",
        nonce: 5,
      } as WalletTransaction,
      dappName: "Web2 app name",
      dappUrl: "https://web2.com",
      dappIcon:
        "https://rainbow-bridge-next-testnet-git-pa-wc-v2-auroraisnear.vercel.app/static/apple-icon-180x180.png",
    },
  ]

  return [...exampleTransactions, ...transactions]
}

export const getTransaction = async (hash: string) => {
  const transactions = await getTransactions()

  return transactions.find((transaction) => transaction.hash === hash)
}
