import { useQuery, useQueryClient } from "react-query"
import { useCallback } from "react"
import { RemainingTransactionsResponse } from "../types/custom"
import { useAuroraPassApi } from "./useAuroraPassApi"
import { useSession } from "../providers/SessionProvider"

const CACHE_KEY = ["remaining-transactions"]

export const useRemainingTransactions = () => {
  const { getRemainingTransactions } = useAuroraPassApi()
  const { session } = useSession()
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery(CACHE_KEY, getRemainingTransactions, {
    enabled: !!session,
  })

  const remainingTransactions: RemainingTransactionsResponse = data ?? {
    freeTransactions: 0,
    freeTransactionsLastReset: "",
    prepaidTransactions: 0,
  }

  const refreshRemainingTransactions = useCallback(() => {
    queryClient.invalidateQueries(CACHE_KEY)
  }, [queryClient])

  return {
    isLoading,
    remainingTransactions,
    refreshRemainingTransactions,
  }
}
