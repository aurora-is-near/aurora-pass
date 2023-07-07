import { useQuery } from "react-query"
import { RemainingTransactionsResponse } from "../types/custom"
import { useAuroraPassApi } from "./useAuroraPassApi"
import { useSession } from "../providers/SessionProvider"

export const useRemainingTransactions = () => {
  const { getRemainingTransactions } = useAuroraPassApi()
  const { session } = useSession()

  const { data, isLoading } = useQuery(
    ["remaining-transactions"],
    getRemainingTransactions,
    { enabled: !!session }
  )

  const remainingTransactions: RemainingTransactionsResponse = data ?? {
    freeTransactions: 0,
    prepaidTransactions: 0,
  }

  return {
    isLoading,
    remainingTransactions,
  }
}
