import { BigNumber, providers } from "ethers"
import { TEIP155Chain } from "./EIP155Data"
import { logger } from "../logger"
import { toError } from "./errors"

const getGasPrice = async (
  chainId: TEIP155Chain,
  provider: providers.JsonRpcProvider
): Promise<BigNumber> => {
  try {
    if (
      chainId === "eip155:1313161556" ||
      chainId === "eip155:398" ||
      chainId === "eip155:397"
    ) {
      // NOTE: innovation silo doesn't have free transactions so query gasPrice.
      const gasPrice = await provider.getGasPrice()

      return gasPrice
    } else {
      // NOTE: only free transactions available on Aurora (topup with apple/google pay)
      // Always set to 0 because the user may have run out of free transactions but the
      // contract being called pays for the user's gas and eth_gasPrice cannot be aware of it.
      return BigNumber.from(0)
    }
  } catch (error) {
    logger.error(
      new Error(`Failed to query gasPrice: ${toError(error).message}`)
    )

    return BigNumber.from(0)
  }
}

export default getGasPrice
