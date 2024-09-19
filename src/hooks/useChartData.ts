import { useQuery } from "react-query"
import coingeckoTokensMap from "../utils/coingeckoTokensMap"
import { CoingeckoToken } from "../types/custom"
import { useAuroraPassApi } from "./useAuroraPassApi"

const FIVE_MINUTES = 1000 * 60 * 5

type UseChartData = {
  chartData: { value: number }[]
  high: number
  low: number
  change: number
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

  const chartData = Array.isArray(data)
    ? data.map((value: number) => ({
        value,
      }))
    : []

  const values = chartData.map((item) => item.value)
  const high = values ? Math.max(...values) : 0
  const low = values ? Math.min(...values) : 0

  const first = chartData.at(0)?.value || 0
  const last = chartData.at(-1)?.value || 0
  const change = ((last - first) / first) * 100

  return { chartData, high, low, change, isLoading, isError }
}

export default useChartData
