import { useQuery, useQueryClient } from "react-query"
import { useCallback } from "react"
import { RemainingTransactionsResponse } from "../types/custom"
import { useAuroraPassApi } from "./useAuroraPassApi"
import { useSession } from "../providers/SessionProvider"
import { NUMBER_OF_FREE_TRANSACTIONS } from "../utils/constants"

const CACHE_KEY = ["remaining-transactions"]

const getNextResetDate = (freeTransactionsLastReset: string) => {
  const lastResetDate = new Date(freeTransactionsLastReset)
  const nextResetDate = new Date(lastResetDate)

  // Set the next reset date to one month after the last reset date
  nextResetDate.setUTCMonth(nextResetDate.getUTCMonth() + 1)

  // If the next month has fewer days set the date to the last day of the next month
  // (e.g. a next reset of February 28th if the last reset was January 31st)
  if (nextResetDate.getUTCDate() !== lastResetDate.getUTCDate()) {
    nextResetDate.setUTCDate(0)
  }

  return nextResetDate
}

/**
 * Get the free transactions count.
 *
 * Free transactions are currently only reset in the Proxy API when a user
 * attempts to make a transaction. There is a plan to eventually make the
 * relevant variable reset on a schedule but for now we will have to work around
 * it in the app.
 */
const getFreeTransactions = (
  nextResetDate: Date | null,
  data?: RemainingTransactionsResponse
): number | undefined => {
  if (!data) {
    return undefined
  }

  const now = new Date()
  const lastTouchDate = new Date(data.freeTransactionsLastTouch)

  // If the next reset date is in the past and the transactions have not been
  // touched since the last reset, then we can assume that the free transactions
  // should be reset (and will be the next time a transaction is made).
  if (nextResetDate && nextResetDate <= now && lastTouchDate <= nextResetDate) {
    return NUMBER_OF_FREE_TRANSACTIONS
  }

  return data.freeTransactions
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

  const nextResetDate = data?.freeTransactionsLastReset
    ? getNextResetDate(data.freeTransactionsLastReset)
    : null

  const freeTransactions = getFreeTransactions(nextResetDate, data)

  return {
    isLoading,
    freeTransactions,
    prepaidTransactions: data?.prepaidTransactions,
    refreshRemainingTransactions,
    nextResetDate,
  }
}
