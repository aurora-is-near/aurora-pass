import { useMemo } from "react"
import { useQuery, useQueryClient } from "react-query"
import { format } from "date-fns"
import {
  checkTransactionsStatus,
  getTransactions,
  syncTransactionsIndexedData,
} from "../utils/localTransactions"
import { SavedTransaction, WalletTransaction } from "../types/custom"
import useWallet from "./useWallet"
import { logger } from "../logger"
import { useUserProfile } from "./useUserProfile"
import { EIP155_TEST_CHAINS } from "../utils/EIP155Data"

const ONE_MINUTE = 1000 * 60

const useTransactionHistory = () => {
  const { walletAddress } = useWallet()
  const queryClient = useQueryClient()
  const { userProfile } = useUserProfile()
  const showTestnetAssets = userProfile?.show_testnet_assets ?? true

  const {
    data: rawTransactions = [],
    isLoading,
    isError,
    refetch,
    isRefetching,
  } = useQuery(
    "transactions",
    async () => {
      let transactions: SavedTransaction[] = []

      try {
        transactions = await getTransactions()
        if (transactions.length > 0) {
          queryClient.setQueryData("transactions", transactions)
        }

        transactions = await checkTransactionsStatus()
        if (transactions.length > 0) {
          queryClient.setQueryData("transactions", transactions)
        }

        transactions = await syncTransactionsIndexedData(
          walletAddress as string
        )

        return transactions
      } catch (error) {
        logger.error(error)
        throw new Error("Could not load transactions.")
      }
    },
    {
      enabled: !!walletAddress,
      staleTime: ONE_MINUTE,
      refetchInterval: ONE_MINUTE,
    }
  )

  const transactions = useMemo(() => {
    if (!walletAddress) {
      return []
    }
    const wallet = walletAddress.toLowerCase()
    const filteredTransactions = rawTransactions.filter((t) => {
      if (!showTestnetAssets) {
        const testnetChainIds = Object.keys(EIP155_TEST_CHAINS).map(
          (chain) => chain.split(":")[1]
        )

        if (testnetChainIds.includes(t.tx.chainId.toString())) {
          return false
        }
      }

      return (
        (t.recipient && t.recipient.toLowerCase() === wallet) ||
        (t.sender && t.sender.toLowerCase() === wallet) ||
        ((t.tx as WalletTransaction).from &&
          (t.tx as WalletTransaction).from.toLowerCase() === wallet) ||
        ((t.tx as WalletTransaction).to &&
          (t.tx as WalletTransaction).to.toLowerCase() === wallet)
      )
    })
    const sortedTransactions = filteredTransactions.sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    )

    return sortedTransactions
  }, [rawTransactions, walletAddress, showTestnetAssets])

  const groupedTransactions = useMemo(
    () =>
      transactions.reduce<Record<string, SavedTransaction[]>>(
        (acc, transaction) => {
          const date = format(new Date(transaction.date), "dd MMMM yyyy")
          if (!acc[date]) {
            acc[date] = []
          }
          acc[date].push(transaction)
          return acc
        },
        {}
      ),
    [transactions]
  )

  return {
    transactions,
    groupedTransactions,
    isLoading,
    isError,
    refetch,
    isRefetching,
  }
}

export default useTransactionHistory
