import { BigNumber, Contract, providers, utils } from "ethers"
import { Token, TokenInfo } from "../types/custom"
import { TEIP155Chain } from "./EIP155Data"

export const getBalance = async (
  erc20Address: string,
  userAddress: string,
  provider: providers.JsonRpcProvider
): Promise<BigNumber> => {
  const token = new Contract(
    erc20Address,
    ["function balanceOf(address owner) view returns (uint)"],
    provider
  )
  const balance = await token.balanceOf(userAddress)
  return balance
}

export const getTokenBalances = async (
  userAddress: string,
  erc20Tokens: TokenInfo[],
  provider: providers.JsonRpcProvider,
  nativeCurrency: {
    decimals: number
    name: string
    symbol: string
    logoURI: string
  },
  chain: TEIP155Chain
): Promise<Token[]> => {
  if (!utils.isAddress(userAddress)) return []

  const balances = await Promise.all([
    ...erc20Tokens.map((token) =>
      getBalance(token.address, userAddress, provider)
    ),
    provider.getBalance(userAddress),
  ])

  const nativeBalance: Token = {
    address: "0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE",
    symbol: nativeCurrency.symbol,
    name: nativeCurrency.name,
    decimals: nativeCurrency.decimals,
    logoURI: nativeCurrency.logoURI,
    balance: balances[balances.length - 1],
    chain,
  }

  const tokenBalances = erc20Tokens.map((token, i) => ({
    ...token,
    balance: balances[i],
    chain,
  }))

  return [...tokenBalances, nativeBalance].filter(
    (token) => !token.balance.isZero()
  )
}
