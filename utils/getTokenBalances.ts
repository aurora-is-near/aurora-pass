import { BigNumber, Contract, providers, utils } from "ethers"
import coingeckoTokensMap from "../utils/coingeckoTokensMap"
import { Token, TokenInfo } from "../types/custom"

export const getBalance = async (
  erc20Address: string,
  userAddress: string,
  provider: providers.JsonRpcProvider
): Promise<BigNumber> => {
  try {
    const token = new Contract(
      erc20Address,
      ["function balanceOf(address owner) view returns (uint)"],
      provider
    )
    return await token.balanceOf(userAddress)
  } catch (error) {
    console.error(error)
    throw new Error(`Failed to get balance for token ${erc20Address}`)
  }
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
  tokenPrices: any
): Promise<Token[]> => {
  if (!utils.isAddress(userAddress)) return []

  const balances = await Promise.all([
    ...erc20Tokens.map((token) =>
      getBalance(token.address, userAddress, provider)
    ),
    provider.getBalance(userAddress),
  ])

  const ethBalance: Token = {
    address: "0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE",
    symbol: nativeCurrency.symbol,
    name: nativeCurrency.name,
    decimals: nativeCurrency.decimals,
    logoURI: nativeCurrency.logoURI,
    balance: balances[balances.length - 1],
    price:
      tokenPrices[
        coingeckoTokensMap[
          nativeCurrency.symbol as keyof typeof coingeckoTokensMap
        ]
      ]?.usd,
  }

  const tokenBalances = erc20Tokens.map((token, i) => ({
    ...token,
    price:
      tokenPrices[
        coingeckoTokensMap[token.symbol as keyof typeof coingeckoTokensMap]
      ]?.usd,
    balance: balances[i],
  }))

  return [...tokenBalances, ethBalance].filter(
    (token) => !token.balance.isZero()
  )
}
