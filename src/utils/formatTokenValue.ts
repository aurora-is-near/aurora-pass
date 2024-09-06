import { ethers } from "ethers"
import { Token } from "../types/custom"
import formatMoney from "./formatMoney"

const formatTokenValue = (token: Token) => {
  if (!token.price) {
    return "$0.0"
  }

  const value = +(
    Number(token.price) *
    Number(ethers.utils.formatUnits(token.balance, token.decimals))
  )

  const formattedValue = formatMoney(value)

  return `$${formattedValue}`
}

export default formatTokenValue
