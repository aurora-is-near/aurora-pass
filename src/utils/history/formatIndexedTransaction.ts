import { BigNumber } from "ethers"
import {
  SavedTransaction,
  SavedTransactionStatus,
  SavedTransactionType,
  TokenTransfer,
} from "../../types/custom"
import { TransactionDescription } from "../parseTxData"
import { ExplorerTx } from "./explorerTypes"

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

export default formatIndexedTransaction
