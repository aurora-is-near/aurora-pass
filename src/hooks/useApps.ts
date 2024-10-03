import { useQuery } from "react-query"
import { useAuroraPassApi } from "./useAuroraPassApi"

export const useApps = () => {
  const { getApps } = useAuroraPassApi()

  return useQuery("apps", getApps)
}
