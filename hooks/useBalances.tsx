import { providers, utils } from "ethers"
import {
  ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react"
import { Token, TokenInfo } from "../types/custom"
import coingeckoTokensMap from "../utils/coingeckoTokensMap"
import useTokenPrices from "./useTokenPrices"
import useWallet from "./useWallet"
import { AURORA_CHAINS, EIP155_CHAINS, TEIP155Chain } from "../utils/EIP155Data"
import { getTokenBalances } from "../utils/getTokenBalances"

const tokensUrl =
  "https://raw.githubusercontent.com/aurora-is-near/bridge-assets/master/assets/aurora.tokenlist.json"

type TokenListsType = { [key in TEIP155Chain]?: TokenInfo[] } | null

type UseBalancesContextType = {
  balances: Token[]
  totalPortfolioValue: number
  tokenLists: TokenListsType
  refetch: () => void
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
  const { walletAddress: address } = useWallet()
  const [balancesByChain, setBalancesByChain] = useState<
    { [key in TEIP155Chain]?: Token[] } | null
  >(null)
  const [tokenLists, setTokenLists] = useState<TokenListsType>(null)
  const tokenPrices = useTokenPrices()

  useEffect(() => {
    if (tokenLists) return
    ;(async () => {
      const response = await fetch(tokensUrl)
      if (response.ok) {
        const { tokens } = await response.json()
        const auroraMainnetTokenList = tokens.filter(
          (token: TokenInfo) => token.symbol !== "ETH"
        )
        const innovationSiloTokenList = [
          {
            address: "0x191Fe8de59E4470F35612b669b97DA5C9d308197",
            symbol: "POODL",
            name: "POODL",
            decimals: 18,
            logoURI: "https://auroracloud.dev/static/tokens/POODLE.svg",
          },
          auroraMainnetTokenList.find(
            (token: TokenInfo) => token.symbol === "AURORA"
          ),
        ]
        setTokenLists({
          "eip155:1313161554": auroraMainnetTokenList,
          "eip155:1313161556": innovationSiloTokenList,
        })
      }
    })()
  }, [])

  const fetchTokenBalances = useCallback(() => {
    if (!address || !tokenLists) return
    ;(async () => {
      try {
        const tokenBalancesArray = await Promise.all(
          Object.values(AURORA_CHAINS).map(async (chain) => {
            try {
              const provider = new providers.JsonRpcBatchProvider(
                EIP155_CHAINS[chain as TEIP155Chain].rpc
              )
              const tokens = await getTokenBalances(
                address,
                tokenLists[chain as TEIP155Chain] ?? [],
                provider,
                EIP155_CHAINS[chain].nativeCurrency,
                chain
              )
              return tokens
            } catch (error) {
              console.error(`Failed to query chain ${chain} balances`, error)
              return []
            }
          })
        )
        const chainTokenBalances: { [key in TEIP155Chain]?: Token[] } = {}
        Object.values(AURORA_CHAINS).forEach((chainId, i) => {
          chainTokenBalances[chainId as TEIP155Chain] = tokenBalancesArray[i]
        })
        setBalancesByChain(chainTokenBalances)
      } catch (error) {
        console.log(error)
      }
    })()
  }, [address, tokenLists])

  useEffect(() => {
    fetchTokenBalances()
  }, [fetchTokenBalances])

  const totalPortfolioValue = useMemo(() => {
    if (!balancesByChain || !tokenPrices) return 0
    return Object.values(balancesByChain)
      .flat()
      .reduce((total, token) => {
        const price: number | undefined =
          tokenPrices[
            coingeckoTokensMap[token.symbol as keyof typeof coingeckoTokensMap]
          ]?.usd
        if (!price) return total
        return (
          total +
          Number(price) *
            Number(utils.formatUnits(token.balance, token.decimals))
        )
      }, 0)
  }, [balancesByChain, tokenPrices])

  const balances = useMemo(() => {
    if (!balancesByChain) return []
    // TODO: Update after design decision for displaying tokens on multiple silos.
    const balances = Object.values(balancesByChain).flat()
    if (!tokenPrices) return balances
    return balances.map((token) => ({
      ...token,
      price:
        tokenPrices[
          coingeckoTokensMap[token.symbol as keyof typeof coingeckoTokensMap]
        ]?.usd,
    }))
  }, [balancesByChain, tokenPrices])

  return (
    <UseBalancesContext.Provider
      value={{
        balances,
        totalPortfolioValue,
        tokenLists,
        refetch: fetchTokenBalances,
      }}
    >
      {children}
    </UseBalancesContext.Provider>
  )
}

export default useBalances
