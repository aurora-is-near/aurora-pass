import { useQuery, useQueryClient } from "react-query"
import { useCallback } from "react"
import { lastDayOfMonth } from "date-fns"
import { RemainingTransactionsResponse } from "../types/custom"
import { useAuroraPassApi } from "./useAuroraPassApi"
import { useSession } from "../providers/SessionProvider"
import { NUMBER_OF_FREE_TRANSACTIONS } from "../utils/constants"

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

/**
 * Patch the free transactions count.
 *
 * Free transactions are currently only reset in the Proxy API when a user
 * attempts to make a transaction. There is a plan to eventually make the
 * relevant variable reset on a schedule but for now we will have to work around
 * it in the app.
 */
const patchFreeTransactions = (data: RemainingTransactionsResponse): number => {
  const now = new Date()
  const lastResetDate = new Date(data.freeTransactionsLastReset)
  const lastTouchDate = new Date(data.freeTransactionsLastTouch)

  // If the last reset date is in the past and the transactions have not been
  // touched since the last reset, then we can assume that the free transactions
  // should be reset (and will be the next time a transaction is made).
  if (lastResetDate <= now && lastTouchDate <= lastResetDate) {
    return NUMBER_OF_FREE_TRANSACTIONS
  }

  return data.freeTransactions
}

/**
 * Apply fixes to the data returned from the Proxy API.
 */
const patchRemainingTransactions = (
  data?: RemainingTransactionsResponse
): RemainingTransactionsResponse | null => {
  if (!data) {
    return null
  }

  return {
    ...data,
    freeTransactions: patchFreeTransactions(data),
  }
}

export const useRemainingTransactions = () => {
  const { getRemainingTransactions } = useAuroraPassApi()
  const { session } = useSession()
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery(CACHE_KEY, getRemainingTransactions, {
    enabled: !!session,
  })

  const refreshRemainingTransactions = useCallback(() => {
    queryClient.invalidateQueries(CACHE_KEY)
  }, [queryClient])

  const remainingTransactions = patchRemainingTransactions(data)
  const nextResetDate = remainingTransactions
    ? getNextResetDate(remainingTransactions.freeTransactionsLastReset)
    : null

  return {
    isLoading,
    remainingTransactions,
    refreshRemainingTransactions,
    nextResetDate,
  }
}
