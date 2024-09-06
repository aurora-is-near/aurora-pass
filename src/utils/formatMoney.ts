const formatMoney = (amount: number, forceDecimals?: number) => {
  if (amount === 0) {
    return "0.00"
  }

  const absAmount = Math.abs(amount)
  let decimals = forceDecimals ?? 2

  if (forceDecimals === undefined && absAmount < 1) {
    decimals = Math.max(2, -Math.floor(Math.log10(absAmount)) + 1)
  }

  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: decimals,
  }).format(amount)
}

export default formatMoney
