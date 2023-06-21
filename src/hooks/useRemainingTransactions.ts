import { RemainingTransactionsResponse } from "../types/custom";
import { useAuroraPassApi } from "./useAuroraPassApi";
import { useQuery } from "react-query";

export const useRemainingTransactions = () => {
  const { getRemainingTransactions } = useAuroraPassApi()

  const { data, isLoading } = useQuery(
    ['remaining-transactions'],
    getRemainingTransactions,
  )

  const remainingTransactions: RemainingTransactionsResponse = data ?? {
    freeTransactions: 0,
    prepaidTransactions: 0,
  };

  return {
    isLoading,
    remainingTransactions,
  }
}
