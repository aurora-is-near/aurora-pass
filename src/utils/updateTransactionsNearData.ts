import { BigNumber, utils } from "ethers"
import { SavedTransaction } from "../types/custom"
import { EIP155_CHAINS, TEIP155Chain } from "./EIP155Data"
import { logger } from "../logger"
import { toError } from "./errors"
import { TokenListsType } from "../hooks/useBalances"
import {
  ExplorerFtEvent,
  ExplorerTx,
  InternalExplorerTx,
} from "./history/explorerTypes"
import { updateTransactionsEvmData } from "./updateTransactionsEvmData"

export type NearExplorerReceipt = {
  receiver_account_id: string
  actions: any[]
  transaction_hash: string
  predecessor_account_id: string
  receipt_outcome: any
  block_timestamp: string
  outcomes: any
}

export type NearExplorerData = {
  nearReceipts: NearExplorerReceipt[] | null
  ftEvents: ExplorerFtEvent[] | null
  chainId: TEIP155Chain
}

// Update the transactions object with explorer data.
export const updateTransactionsNearData = async ({
  wallet,
  transactions,
  explorerData,
  tokenLists,
}: {
  wallet: string
  transactions: SavedTransaction[]
  explorerData: NearExplorerData
  tokenLists: TokenListsType
}) => {
  const { nearReceipts, ftEvents, chainId } = explorerData
  try {
    if (!nearReceipts) {
      throw new Error(`Explorer data not available for chain: ${chainId}`)
    }
    const rlpExecuteTxs: ExplorerTx[] = []
    const receiveNearTxs: InternalExplorerTx[] = []
    nearReceipts.forEach((nearReceipt) => {
      if (
        nearReceipt.receiver_account_id === wallet &&
        nearReceipt.actions.length === 1 &&
        nearReceipt.actions[0].method === "rlp_execute"
      ) {
        // RLP transaction sent from wallet
        const args = JSON.parse(nearReceipt.actions[0].args)
        const rawEthTx = `0x${Buffer.from(args.tx_bytes_b64, "base64").toString(
          "hex"
        )}`
        const ethTx = utils.parseTransaction(rawEthTx)
        const rlpExecuteCallback = nearReceipts.find(
          (otherTx) =>
            otherTx.transaction_hash === nearReceipt.transaction_hash &&
            otherTx.predecessor_account_id === wallet &&
            otherTx.actions.length === 1 &&
            otherTx.actions[0].method === "rlp_execute_callback"
        )
        if (!rlpExecuteCallback) {
          // NOTE: ignore tx without a callback (it could still be pending)
          return
        }
        // NOTE: the tx can have other failed receipts, for example a swap (token contract -> ref finance),
        // can fail due to slippage, but we cannot know this without checking individual transactions.
        // eth_getTransactionReceipt returns a failed status, but it will be success
        // when syncing the tx on a new device.
        const foundFailedReceipt = nearReceipts.find(
          (tx) =>
            tx.transaction_hash === nearReceipt.transaction_hash &&
            tx.receipt_outcome.status === false
        )
        const status = foundFailedReceipt ? "0" : "1"
        if (
          !ethTx.from ||
          !ethTx.to ||
          (!ethTx.nonce && ethTx.nonce !== 0) ||
          !ethTx.value ||
          !ethTx.data ||
          !ethTx.gasPrice ||
          !ethTx.gasLimit ||
          !ethTx.hash
        ) {
          // NOTE: ignore the transaction if it is missing necessary data.
          return
        }
        // NOTE: temporarily store in rlpExecuteTxs to process them using updateTransactionsEvmData.
        rlpExecuteTxs.push({
          from: ethTx.from,
          to: ethTx.to,
          nonce: ethTx.nonce.toString(),
          value: ethTx.value.toString(),
          input: ethTx.data,
          gasPrice: ethTx.gasPrice.toString(),
          gas: ethTx.gasLimit.toString(),
          timeStamp: BigNumber.from(nearReceipt.block_timestamp)
            .div(1_000_000_000)
            .toString(),
          txreceipt_status: status,
          hash: ethTx.hash,
          nearHash: nearReceipt.transaction_hash,
        })
      } else {
        const txAlreadyProcessed = transactions.find(
          (otherTx) => otherTx.hash === nearReceipt.transaction_hash
        )
        const isRlpExecuteTransaction = nearReceipts.find(
          (otherReceipt) =>
            otherReceipt.transaction_hash === nearReceipt.transaction_hash &&
            otherReceipt.receiver_account_id === wallet &&
            otherReceipt.actions.length === 1 &&
            otherReceipt.actions[0].method === "rlp_execute"
        )
        if (txAlreadyProcessed || isRlpExecuteTransaction) {
          return
        }
        if (
          nearReceipt.predecessor_account_id === wallet &&
          nearReceipt.receiver_account_id !== wallet &&
          nearReceipt.actions.length > 0 &&
          nearReceipt.actions[0].action === "FUNCTION_CALL"
        ) {
          // Transaction executed by the app UI with a function call limited access key (LAK).
          transactions.push({
            hash: nearReceipt.transaction_hash,
            type: "dapp",
            status:
              nearReceipt.outcomes.status === true ? "succeded" : "failed",
            date: new Date(
              BigNumber.from(nearReceipt.block_timestamp)
                .div(1_000_000)
                .toNumber()
            ).toISOString(),
            tx: {
              chainId: EIP155_CHAINS[chainId].chainId,
              hash: nearReceipt.transaction_hash,
            },
            sender: wallet,
            parsedData: {
              nearData: nearReceipt.actions[0].args ?? undefined,
              nearFunctionName: nearReceipt.actions[0].method ?? undefined,
              nearReceiverId: nearReceipt.receiver_account_id,
            },
          })
        } else if (
          nearReceipt.predecessor_account_id !== wallet &&
          nearReceipt.receiver_account_id === wallet &&
          nearReceipt.actions.length === 1 &&
          nearReceipt.actions[0].action === "TRANSFER"
        ) {
          // Received NEAR transfer.
          // NOTE: Deposit can be in scientific notation.
          const stringValue = String(nearReceipt.actions[0].deposit).includes(
            "e"
          )
            ? nearReceipt.actions[0].deposit.toLocaleString("en-US", {
                useGrouping: false,
              })
            : String(nearReceipt.actions[0].deposit)
          receiveNearTxs.push({
            transactionHash: nearReceipt.transaction_hash,
            to: nearReceipt.receiver_account_id,
            from: nearReceipt.predecessor_account_id,
            value: BigNumber.from(stringValue).div(1e6).toString(),
            timeStamp: BigNumber.from(nearReceipt.block_timestamp)
              .div(1e9)
              .toString(),
          })
        } else {
          return
        }
      }
    })
    await updateTransactionsEvmData({
      wallet,
      transactions,
      explorerData: {
        fromToTxs: rlpExecuteTxs,
        fromToInternal: receiveNearTxs,
        ftEvents,
        chainId,
      },
      tokenLists,
    })
  } catch (error) {
    // NOTE: catch the error and continue sync of other chains.
    logger.error(
      `Failed to update chain ${chainId} indexed data from explorer: ${
        toError(error).message
      }`
    )
  }
}
