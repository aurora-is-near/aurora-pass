import { logger } from "../logger"
import { toError } from "./errors"

const formatMoney = (amount: number, forceDecimals?: number) => {
  if (amount === 0) {
    return "0.00"
  }

  const absAmount = Math.abs(amount)
  let decimals = forceDecimals ?? 2

  if (forceDecimals === undefined && absAmount < 1) {
    decimals = Math.max(2, -Math.floor(Math.log10(absAmount)) + 1)
  }

  // Decimals must be in the range 0 - 20, inclusive.
  decimals = Math.min(Math.max(decimals, 0), 20)

  try {
    return new Intl.NumberFormat("en-US", {
      maximumFractionDigits: decimals,
    }).format(amount)
  } catch (err) {
    logger.error(`Failed to format amount: ${amount}: ${toError(err).message}`)

    return amount.toFixed(decimals)
  }
}

export default formatMoney
