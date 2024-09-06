import coingeckoTokensMap from "./coingeckoTokensMap"

const getCoingeckoSymbol = (symbol?: string) =>
  symbol
    ? coingeckoTokensMap[symbol as keyof typeof coingeckoTokensMap]
    : undefined

export default getCoingeckoSymbol
