import { useMemo } from "react"
import { FlatList, RefreshControl, Text, View } from "react-native"
import { useQuery, useQueryClient } from "react-query"
import { format } from "date-fns"
import {
  checkTransactionsStatus,
  getTransactions,
  syncTransactionsIndexedData,
} from "../../utils/localTransactions"
import { SavedTransaction, WalletTransaction } from "../../types/custom"

import useWallet from "../../hooks/useWallet"
import { logger } from "../../logger"
import TransactionsGroup from "./TransactionsGroup"
import TransactionListLoader from "./TransactionListLoader"
import ExclamationCircleIcon from "../../icons/ExclamationCircleIcon"
import ButtonNew from "../ButtonNew"
import { COLORS } from "../../constants/theme"

const FIVE_MINUTES = 1000 * 60 * 5

const Transactions = () => {
  // TODO: Settings button to let the user clear history and sync from scratch.
  // TODO: show a sync status.

  const { walletAddress } = useWallet()
  const queryClient = useQueryClient()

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
        queryClient.setQueryData("transactions", transactions)

        transactions = await checkTransactionsStatus()
        queryClient.setQueryData("transactions", transactions)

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
      staleTime: FIVE_MINUTES,
    }
  )

  const transactions = useMemo(() => {
    if (!walletAddress) {
      return {}
    }
    const wallet = walletAddress.toLowerCase()
    const filteredTransactions = rawTransactions.filter(
      (t) =>
        (t.recipient && t.recipient.toLowerCase() === wallet) ||
        (t.sender && t.sender.toLowerCase() === wallet) ||
        ((t.tx as WalletTransaction).from &&
          (t.tx as WalletTransaction).from.toLowerCase() === wallet) ||
        ((t.tx as WalletTransaction).to &&
          (t.tx as WalletTransaction).to.toLowerCase() === wallet)
    )
    const sortedTransactions = filteredTransactions.sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    )

    // Group transactions by day
    const groupedTransactions = sortedTransactions.reduce<
      Record<string, SavedTransaction[]>
    >((acc, transaction) => {
      const date = format(new Date(transaction.date), "dd MMMM yyyy")
      if (!acc[date]) {
        acc[date] = []
      }
      acc[date].push(transaction)
      return acc
    }, {})

    return groupedTransactions
  }, [rawTransactions, walletAddress])

  const daysArray = useMemo(() => Object.keys(transactions), [transactions])

  if (isLoading) {
    return <TransactionListLoader />
  }

  if (isError && !daysArray.length) {
    return (
      <View className="flex flex-col items-center justify-center flex-grow gap-y-3">
        <View className="rounded-full bg-rose-500 h-9 w-9">
          <ExclamationCircleIcon height={36} width={36} color="#FECDD3" />
        </View>
        <Text className="text-base leading-none text-center font-sans-medium text-slate-900">
          Error loading transactions
        </Text>
        <Text className="font-sans text-sm leading-none text-center text-slate-500">
          Please try again.
        </Text>
        <View className="max-w-32">
          <ButtonNew
            onPress={refetch}
            loading={isRefetching}
            type="outline"
            size="xs"
          >
            Try again
          </ButtonNew>
        </View>
      </View>
    )
  }

  return (
    <FlatList
      data={daysArray}
      keyExtractor={(date) => date}
      contentContainerClassName="px-4 mx-auto w-full max-w-md"
      refreshControl={
        <RefreshControl
          style={{
            backgroundColor: COLORS.white,
          }}
          refreshing={isRefetching}
          onRefresh={refetch}
          tintColor={COLORS.slate[300]}
          colors={[COLORS.slate[300]]}
        />
      }
      renderItem={({ item: date }) => (
        <TransactionsGroup date={date} transactions={transactions[date]} />
      )}
    />
  )
}

export default Transactions
