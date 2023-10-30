import { useQuery, useQueryClient } from "react-query"
import { useCallback } from "react"
import { lastDayOfMonth } from "date-fns"
import { RemainingTransactionsResponse } from "../types/custom"
import { useAuroraPassApi } from "./useAuroraPassApi"
import { useSession } from "../providers/SessionProvider"

const CACHE_KEY = ["remaining-transactions"]

const getNextResetDate = (freeTransactionsLastReset: string) => {
  const now = new Date()
  const lastResetDate = new Date(freeTransactionsLastReset)
  const lastResetDay = lastResetDate.getDate()
  const lastResetMonth = lastResetDate.getMonth() + 1
  const lastDayOfCurrentMonth = lastDayOfMonth(now).getDate()

  const currentMonth = now.getMonth() + 1
  const currentDay = now.getDate()

  const nextResetDay =
    lastResetDay <= lastDayOfCurrentMonth ? lastResetDay : lastDayOfCurrentMonth
  const nextResetMonth =
    lastResetDay < currentDay ? currentMonth + 1 : currentMonth
  const nextResetYear =
    lastResetMonth === 12
      ? lastResetDate.getFullYear() + 1
      : lastResetDate.getFullYear()

  return new Date(`${nextResetYear}-${nextResetMonth}-${nextResetDay}`)
}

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
    freeTransactionsLastTouch: "",
    prepaidTransactions: 0,
  }

  const refreshRemainingTransactions = useCallback(() => {
    queryClient.invalidateQueries(CACHE_KEY)
  }, [queryClient])

  return {
    isLoading,
    remainingTransactions,
    refreshRemainingTransactions,
    nextResetDate: getNextResetDate(
      remainingTransactions.freeTransactionsLastReset
    ),
  }
}
