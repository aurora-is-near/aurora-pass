import { BigNumber, utils } from "ethers"
import {
  SavedTransaction,
  SavedTransactionStatus,
  SavedTransactionType,
  TokenInfo,
  TokenTransfer,
} from "../types/custom"
import { EIP155_CHAINS, TEIP155Chain } from "./EIP155Data"
import { logger } from "../logger"
import { toError } from "./errors"
import parseTxData from "./parseTxData"

export type NearExplorerData = {
  fromToTxs: any[] | null
  chainId: TEIP155Chain
}

// Update the transactions object with explorer data.
export const updateTransactionsNearData = async ({
  wallet,
  transactions,
  explorerData,
}: {
  wallet: string
  transactions: SavedTransaction[]
  explorerData: NearExplorerData
}) => {
  const { fromToTxs, chainId } = explorerData
  try {
    if (!fromToTxs) {
      throw new Error(`Explorer data not available for chain: ${chainId}`)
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
