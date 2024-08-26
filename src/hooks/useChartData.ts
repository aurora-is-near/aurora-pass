import { useQuery } from "react-query"
import coingeckoTokensMap from "../utils/coingeckoTokensMap"
import { CoingeckoToken } from "../types/custom"
import { useAuroraPassApi } from "./useAuroraPassApi"

const FIVE_MINUTES = 1000 * 60 * 5

type UseChartData = {
  data: number[] | undefined
  isLoading: boolean
  isError: boolean
}

const useChartData = (token: CoingeckoToken): UseChartData => {
  const { getChartData } = useAuroraPassApi()

  const validToken =
    Boolean(token) && Object.values(coingeckoTokensMap).includes(token)

  const { data, isLoading, isError } = useQuery(
    ["chart-data", token],
    async () => getChartData(token),
    {
      enabled: validToken,
      staleTime: FIVE_MINUTES,
    }
  )

  return { data, isLoading, isError }
}

export default useChartData
