const formatMoney = (amount: number) => {
  if (amount === 0) {
    return "0.00"
  }

  const absAmount = Math.abs(amount)
  let decimals = 2

  if (absAmount < 1) {
    decimals = Math.max(2, -Math.floor(Math.log10(absAmount)) + 1)
  }

  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: decimals,
  }).format(amount)
}

export default formatMoney
