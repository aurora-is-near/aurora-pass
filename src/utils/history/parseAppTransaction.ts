import { TokenListsType } from "../../hooks/useBalances"
import { SavedTransaction, TokenInfo, TokenTransfer } from "../../types/custom"
import { TransactionDescription } from "../parseTxData"
import formatIndexedTransaction from "./formatIndexedTransaction"
import parseNearTransaction from "./parseNearTransaction"
import {
  ExplorerFtEvent,
  ExplorerTx,
  InternalExplorerTx,
} from "./explorerTypes"

const parseAppTransaction = ({
  transactions,
  tx,
  chainId,
  nativeCurrency,
  parsedData,
  tokenLists,
  localTransaction,
  wallet,
  txErc20Events,
  fromToInternal,
}: {
  transactions: SavedTransaction[]
  tx: ExplorerTx
  chainId: number
  nativeCurrency: TokenInfo
  parsedData?: TransactionDescription
  tokenLists?: TokenListsType
  localTransaction?: SavedTransaction
  wallet: string
  txErc20Events: ExplorerFtEvent[]
  fromToInternal: InternalExplorerTx[]
}) => {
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
          chainId,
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
          chainId,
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
  } else if (sendEvents.length === 1 && internalReceiveEth.length === 1) {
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
          chainId,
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
        new Date(b.timeStamp).getTime() - new Date(a.timeStamp).getTime()
    )
    if (chainId === 398 || chainId === 397) {
      // NOTE: If the transfer type was not parsed previously using ftEvents and fromToInternal,
      // parseNearTransaction will parse simple sends (NEP-141, ERC-20, native NEAR) without using events.
      parseNearTransaction({
        transactions,
        parsedData,
        tx,
        chainId,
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
            chainId,
          })
        )
      } else if (!localTransaction.tokenTransfers) {
        localTransaction.type = "dapp"
        localTransaction.tokenTransfers = tokenTransfers
      }
    }
  }
}

export default parseAppTransaction
