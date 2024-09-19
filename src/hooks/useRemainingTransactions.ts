import { useQuery, useQueryClient } from "react-query"
import { useCallback } from "react"
import { RemainingTransactionsResponse } from "../types/custom"
import { useAuroraPassApi } from "./useAuroraPassApi"
import { useSession } from "../providers/SessionProvider"
import { NUMBER_OF_FREE_TRANSACTIONS } from "../utils/constants"

const CACHE_KEY = ["remaining-transactions"]

const getNextResetDate = (
  fromDate: Date,
  freeTransactionsLastReset?: string
) => {
  if (!freeTransactionsLastReset) {
    return null
  }

  const lastResetDate = new Date(freeTransactionsLastReset)
  const nextResetDate = new Date(lastResetDate)

  nextResetDate.setUTCFullYear(fromDate.getUTCFullYear())
  nextResetDate.setUTCMonth(fromDate.getUTCMonth())

  if (nextResetDate < fromDate) {
    nextResetDate.setUTCMonth(nextResetDate.getUTCMonth() + 1)
  }

  // If the next month has fewer days set the date to the last day of that month
  // (e.g. set a next reset date of February 28th if the last reset date was
  // January 31st)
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
const getFreeTransactions = (data?: RemainingTransactionsResponse) => {
  if (!data) {
    return null
  }

  const now = new Date()
  const lastTouchDate = new Date(data.freeTransactionsLastTouch)
  const nextResetDateFromLastTouch = getNextResetDate(
    lastTouchDate,
    data.freeTransactionsLastReset
  )

  // If the transactions should have been reset since they were last touched
  // then return the default number of free transactions.
  if (nextResetDateFromLastTouch && nextResetDateFromLastTouch <= now) {
    return NUMBER_OF_FREE_TRANSACTIONS
  }

  return data.freeTransactions
}

export const useRemainingTransactions = () => {
  const { getRemainingTransactions } = useAuroraPassApi()
  const { session } = useSession()
  const queryClient = useQueryClient()

  const { data, isLoading, refetch } = useQuery(
    CACHE_KEY,
    getRemainingTransactions,
    {
      enabled: !!session,
    }
  )

  const refreshRemainingTransactions = useCallback(() => {
    queryClient.invalidateQueries(CACHE_KEY)
  }, [queryClient])

  return {
    isLoading,
    refetch,
    freeTransactions: getFreeTransactions(data),
    prepaidTransactions: data?.prepaidTransactions,
    refreshRemainingTransactions,
    nextResetDate: getNextResetDate(
      new Date(),
      data?.freeTransactionsLastReset
    ),
  }
}
