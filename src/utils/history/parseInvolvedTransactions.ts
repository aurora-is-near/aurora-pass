import {
  SavedTransaction,
  SavedTransactionStatus,
  SavedTransactionType,
  TokenInfo,
  TokenTransfer,
} from "../../types/custom"
import {
  ExplorerFtEvent,
  ExplorerTx,
  InternalExplorerTx,
} from "./explorerTypes"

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

const parseInvolvedTransactions = ({
  transactions,
  chainId,
  nativeCurrency,
  wallet,
  fromToTxs,
  ftEvents,
  fromToInternal,
}: {
  transactions: SavedTransaction[]
  chainId: number
  nativeCurrency: TokenInfo
  wallet: string
  fromToTxs: ExplorerTx[]
  ftEvents: ExplorerFtEvent[]
  fromToInternal: InternalExplorerTx[]
}) => {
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
          chainId,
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
          chainId,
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
          chainId,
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
          chainId,
        })
      )
    }
  }
}

export default parseInvolvedTransactions
