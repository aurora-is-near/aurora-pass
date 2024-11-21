import { utils } from "ethers"
import { TokenListsType } from "../../hooks/useBalances"
import { SavedTransaction, TokenInfo, TokenTransfer } from "../../types/custom"
import { TEIP155Chain } from "../EIP155Data"
import { ERC20_TRANSFER_SIGHASH, TransactionDescription } from "../parseTxData"
import formatIndexedTransaction from "./formatIndexedTransaction"
import { ExplorerTx } from "./explorerTypes"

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

const parseSimpleSendNep141Rlp = ({
  transactions,
  parsedData,
  tx,
  chainId,
  nep141TokenAsErc20,
  localTransaction,
}: {
  transactions: SavedTransaction[]
  parsedData: TransactionDescription
  tx: ExplorerTx
  chainId: number
  nep141TokenAsErc20: TokenInfo
  localTransaction?: SavedTransaction
}) => {
  if (!parsedData.args || parsedData.args.length !== 2) {
    throw new Error(
      "Invalid parsedData args for calling parseSimpleSendNep141Rlp"
    )
  }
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
    parseSimpleSendNep141Rlp({
      transactions,
      parsedData,
      tx,
      chainId,
      nep141TokenAsErc20,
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

export default parseNearTransaction
