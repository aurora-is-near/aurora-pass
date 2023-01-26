import { APP_ENV } from "@env"
import { BigNumber, providers, Contract, ethers } from "ethers"
import { useEffect, useState } from "react"
import config from "../constants/config"
import { Token, TokenInfo } from "../types/custom"
import coingeckoTokensMap from "../utils/coingeckoTokensMap"
import useTokenPrices from "./useTokenPrices"
import useWallet from "./useWallet"

const erc20Abi = config[APP_ENV].erc20Abi

const tokensUrl =
  "https://raw.githubusercontent.com/aurora-is-near/bridge-assets/master/assets/aurora.tokenlist.json"

export const provider = new providers.JsonRpcBatchProvider(
  config[APP_ENV].auroraRpc
)

export const getBalance = async (
  erc20Address: string,
  userAddress: string
): Promise<BigNumber> => {
  try {
    const token = new Contract(erc20Address, erc20Abi, provider)
    return await token.balanceOf(userAddress)
  } catch (error) {
    console.error(error)
    throw new Error(`Failed to get balance for token ${erc20Address}`)
  }
}

export const getTokenBalances = async (
  userAddress: string,
  tokenList: TokenInfo[]
): Promise<Token[]> => {
  if (!ethers.utils.isAddress(userAddress)) return []

  const erc20Tokens = tokenList.filter((token) => token.symbol !== "ETH")
  const balances = await Promise.all([
    ...erc20Tokens.map((token) => getBalance(token.address, userAddress)),
    provider.getBalance(userAddress),
  ])

  const ethBalance: Token = {
    address: "0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE",
    symbol: "ETH",
    name: "Ether",
    decimals: 18,
    logoURI: "",
    balance: balances[balances.length - 1],
  }

  const tokenBalances = erc20Tokens.map((token, i) => ({
    ...token,
    balance: balances[i],
  }))

  return [...tokenBalances, ethBalance].filter(
    (token) => !token.balance.isZero()
  )
}

const useBalances = () => {
  const { wallet } = useWallet()
  const address = wallet?.address
  const [balances, setBalances] = useState<Token[]>([])
  const [tokenList, setTokenList] = useState<TokenInfo[]>([])
  const tokenPrices = useTokenPrices()

  useEffect(() => {
    if (tokenList.length) return
    ;(async () => {
      const response = await fetch(tokensUrl)
      if (response.ok) {
        const { tokens } = await response.json()
        setTokenList(tokens)
      }
    })()
  }, [])

  useEffect(() => {
    if (!address || !tokenList.length) return
    ;(async () => {
      try {
        const tokens = await getTokenBalances(address, tokenList)
        setBalances(tokens)
      } catch (error) {
        console.log(error)
      }
    })()
  }, [address, tokenList])

  const totalPortfolioValue =
    balances.length > 0 && tokenPrices
      ? balances.reduce((total, token) => {
          const price: number | undefined =
            tokenPrices[
              coingeckoTokensMap[
                token.symbol as keyof typeof coingeckoTokensMap
              ]
            ]?.usd

          if (!price) return total

          return (
            total +
            Number(price) *
              Number(ethers.utils.formatUnits(token.balance, token.decimals))
          )
        }, 0)
      : 0

  const balancesWithPrices = balances.map((token) => {
    const price: number | undefined =
      tokenPrices[
        coingeckoTokensMap[token.symbol as keyof typeof coingeckoTokensMap]
      ]?.usd

    return {
      ...token,
      price: price,
    }
  })

  return { balances: balancesWithPrices, totalPortfolioValue }
}

export default useBalances
