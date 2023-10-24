import { providers, utils, Wallet } from "ethers"
import { WalletTransaction } from "../types/custom"
import { logger } from "../logger"

export type SentAuroraTransactionType = {
  hash: string
  signedTx: string
  error?: any
}

const transactionExecuted = (error: any): boolean => {
  return (
    // TODO: check error message of new infra.
    error?.body &&
    ![
      "ERR_NOT_ALLOWED",
      "Gas price too low",
      "intrinsic gas too low",
      "Internal Error",
      "ERR_INCORRECT_NONCE",
      "Out Of Fund",
      "rejected: ERR_INVALID",
    ].some((err) => error.body.includes(err))
  )
}

/**
 * Send an Aurora transaction.
 * @param tx Transaction to sign and broadcast.
 * @param provider Borealis provider.
 * @param wallet Wallet to sign the tx.
 * @returns Signed tx and optional execution error if tx failed.
 * @throws When the transaction is not executed.
 */
const sendAuroraTransaction = async ({
  tx,
  provider,
  wallet,
}: {
  tx: WalletTransaction
  provider: providers.JsonRpcProvider
  wallet: Wallet
}): Promise<SentAuroraTransactionType> => {
  const signedTx = await wallet.signTransaction(tx)
  const hash = utils.keccak256(signedTx)

  try {
    await provider.sendTransaction(signedTx)

    return { hash, signedTx }
  } catch (error: any) {
    logger.error(error)

    // NOTE: throw when aurora tx not executed, return error and tx hash when executed.
    if (!transactionExecuted(error)) {
      throw error
    }

    return { hash, signedTx, error }
  }
}

export default sendAuroraTransaction
