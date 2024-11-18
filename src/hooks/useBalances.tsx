import { providers, utils } from "ethers"
import { createContext, ReactNode, useContext, useMemo } from "react"
import { useQuery, UseQueryResult } from "react-query"
import { env } from "../env"
import { Token, TokenInfo } from "../types/custom"
import coingeckoTokensMap from "../utils/coingeckoTokensMap"
import useTokenPrices from "./useTokenPrices"
import useWallet from "./useWallet"
import {
  AURORA_CHAINS,
  AuroraChain,
  EIP155_CHAINS,
  EIP155_TEST_CHAINS,
  TEIP155Chain,
  TESTNET_CHAINS,
} from "../utils/EIP155Data"
import { getTokenBalances } from "../utils/getTokenBalances"
import { logger } from "../logger"
import { toError } from "../utils/errors"
import { useUserProfile } from "./useUserProfile"

const auroraTokenListUrl =
  "https://raw.githubusercontent.com/aurora-is-near/bridge-assets/master/assets/aurora.tokenlist.json"

const silosTokenListUrl = `${env.AURORA_PLUS_API_URL}/ap/silo-tokens`

export type TokenListsType = { [key in TEIP155Chain]?: TokenInfo[] }

type UseBalancesContextType = {
  balances: Token[]
  balancesLoading: boolean
  portfolioValue: number
  portfolioValueLoading: boolean
  tokenLists?: TokenListsType
  mergedBalances: Token[]
  multiChainTokens: string[]
  refetch: (options?: {
    throwOnError: boolean
    cancelRefetch: boolean
  }) => Promise<UseQueryResult>
}

const UseBalancesContext = createContext({} as UseBalancesContextType)

const useBalances = () => {
  const context = useContext(UseBalancesContext)

  if (!context) {
    throw new Error("useBalances must be used within useBalancesContext")
  }

  return context
}

export const UseBalancesProvider = ({ children }: { children: ReactNode }) => {
  const { userProfile } = useUserProfile()
  const showTestnetAssets = userProfile?.show_testnet_assets ?? true
  const { walletAddress: address } = useWallet()
  const tokenPrices = useTokenPrices()

  const { data: auroraMainnetTokenList } = useQuery(
    "auroraMainnetTokenList",
    async (): Promise<TokenInfo[]> => {
      try {
        const auroraTokenListResponse = await fetch(auroraTokenListUrl)

        if (!auroraTokenListResponse.ok) {
          return []
        }

        const { tokens } = await auroraTokenListResponse.json()
        const auroraMainnetTokenList = tokens.filter(
          (token: TokenInfo) => token.symbol !== "ETH"
        )

        return auroraMainnetTokenList
      } catch (error) {
        logger.error(error)
        return []
      }
    }
  )

  const { data: silosTokenList } = useQuery(
    "silosTokenList",
    async (): Promise<TokenListsType> => {
      try {
        const silosTokenListResponse = await fetch(silosTokenListUrl)

        if (!silosTokenListResponse.ok) {
          return {}
        }

        const silosTokenList = await silosTokenListResponse.json()

        return silosTokenList
      } catch (error) {
        logger.error(error)
        return {}
      }
    }
  )

  const tokenLists = useMemo(() => {
    if (!auroraMainnetTokenList || !silosTokenList) {
      return
    }
    return {
      ...silosTokenList,
      "eip155:1313161554": [
        ...(auroraMainnetTokenList ?? []),
        ...(silosTokenList ? silosTokenList["eip155:1313161554"] ?? [] : []),
      ],
    }
  }, [auroraMainnetTokenList, silosTokenList])

  const {
    data: balancesByChain,
    refetch,
    isLoading,
  } = useQuery(
    ["tokenBalances", address, tokenLists, showTestnetAssets],
    async () => {
      if (!address || !tokenLists) {
        return
      }

      const tokenBalancesArray = await Promise.all(
        AURORA_CHAINS.map(async (chain) => {
          try {
            const provider = new providers.JsonRpcBatchProvider(
              EIP155_CHAINS[chain].rpc
            )

            if (
              !showTestnetAssets &&
              Object.keys(EIP155_TEST_CHAINS).includes(chain)
            ) {
              return []
            }

            const tokens = await getTokenBalances(
              address,
              tokenLists[chain] ?? [],
              provider,
              EIP155_CHAINS[chain].nativeCurrency,
              chain
            )

            return tokens
          } catch (error) {
            logger.error(
              new Error(
                `Failed to query chain ${chain} balances: ${
                  toError(error).message
                }`
              )
            )
            return []
          }
        })
      )

      const chainTokenBalances: { [key in AuroraChain]?: Token[] } = {}

      AURORA_CHAINS.forEach((chainId, i) => {
        chainTokenBalances[chainId] = tokenBalancesArray[i]
      })

      return chainTokenBalances
    },
    {
      enabled: !!address && !!tokenLists,
      refetchInterval: 60000,
      refetchOnMount: false,
      refetchOnReconnect: false,
      refetchOnWindowFocus: false,
      onError: (error) => logger.log(toError(error).message),
    }
  )

  const portfolioValue = useMemo(() => {
    if (!balancesByChain || !tokenPrices) {
      return 0
    }

    return Object.values(balancesByChain)
      .flat()
      .filter((token) => !TESTNET_CHAINS.includes(token.chain))
      .reduce((total, token) => {
        const price: number | undefined =
          tokenPrices[
            coingeckoTokensMap[token.symbol as keyof typeof coingeckoTokensMap]
          ]?.usd

        if (!price) {
          return total
        }

        return (
          total +
          Number(price) *
            Number(utils.formatUnits(token.balance, token.decimals))
        )
      }, 0)
  }, [balancesByChain, tokenPrices])

  const balances = useMemo(() => {
    if (!balancesByChain) {
      return []
    }

    const balances = Object.values(balancesByChain).flat()

    if (!tokenPrices) {
      return balances
    }

    return balances.map((token) => ({
      ...token,
      price: TESTNET_CHAINS.includes(token.chain)
        ? 0
        : tokenPrices[
            coingeckoTokensMap[token.symbol as keyof typeof coingeckoTokensMap]
          ]?.usd,
    }))
  }, [balancesByChain, tokenPrices])

  const [multiChainTokens, mergedBalances] = useMemo(() => {
    if (!balances) {
      return [[], []]
    }
    const multiChainTokens: string[] = []
    const mergedBalances: Token[] = []
    balances.forEach((token) => {
      if (multiChainTokens.includes(token.symbol)) {
        return
      }
      const tokenBalances = balances.filter((t) => t.symbol === token.symbol)
      const totalBalance = tokenBalances
        .map((t) => t.balance)
        .reduce((totalBalance, balance) => totalBalance.add(balance))
      mergedBalances.push({
        ...token,
        balance: totalBalance,
      })
      if (tokenBalances.length > 1) {
        multiChainTokens.push(token.symbol)
      }
    })
    return [multiChainTokens, mergedBalances]
  }, [balances])

  return (
    <UseBalancesContext.Provider
      value={{
        balances,
        balancesLoading: isLoading,
        portfolioValue,
        portfolioValueLoading: isLoading,
        tokenLists,
        multiChainTokens,
        mergedBalances,
        refetch,
      }}
    >
      {children}
    </UseBalancesContext.Provider>
  )
}

export default useBalances
