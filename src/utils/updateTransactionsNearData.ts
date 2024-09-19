import { SavedTransaction } from "../types/custom"
import { TEIP155Chain } from "./EIP155Data"
import { logger } from "../logger"
import { toError } from "./errors"

export type NearExplorerData = {
  fromToTxs: any[] | null
  chainId: TEIP155Chain
}

// Update the transactions object with explorer data.
export const updateTransactionsNearData = async ({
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
