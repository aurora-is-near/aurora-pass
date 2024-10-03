import { useQuery } from "react-query"
import { useAuroraPassApi } from "./useAuroraPassApi"

const FIVE_MINUTES = 1000 * 60 * 5

export const useApps = () => {
  const { getApps } = useAuroraPassApi()

  return useQuery("apps", getApps, {
    staleTime: FIVE_MINUTES,
  })
}
