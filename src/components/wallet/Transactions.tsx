import { useMemo } from "react"
import { FlatList, RefreshControl, Text, View } from "react-native"
import TransactionsGroup from "./TransactionsGroup"
import TransactionListLoader from "./TransactionListLoader"
import ExclamationCircleIcon from "../../icons/ExclamationCircleIcon"
import Button from "../Button"
import { COLORS } from "../../constants/theme"
import useTransactionHistory from "../../hooks/useTransactionHistory"
import Container from "../Container"
import useOpenReceiveModal from "../../hooks/useOpenReceiveModal"
import ArrowDownIconSm from "../../icons/ArrowDownIconSm"

const Transactions = () => {
  // TODO: Settings button to let the user clear history and sync from scratch.
  const { groupedTransactions, isLoading, isError, refetch, isRefetching } =
    useTransactionHistory()
  const openReceiveModal = useOpenReceiveModal()

  const daysArray = useMemo(
    () => Object.keys(groupedTransactions),
    [groupedTransactions]
  )

  if (isLoading) {
    return <TransactionListLoader />
  }

  if (isError && !daysArray.length) {
    return (
      <View className="flex flex-col items-center justify-center flex-grow gap-y-3">
        <View className="rounded-full bg-rose-500 h-9 w-9">
          <ExclamationCircleIcon
            height={36}
            width={36}
            color={COLORS.rose[200]}
          />
        </View>
        <Text className="text-base leading-none text-center font-sans-medium text-slate-900">
          Error loading transactions
        </Text>
        <Text className="font-sans text-sm leading-none text-center text-slate-500">
          Please try again.
        </Text>
        <View className="max-w-32">
          <Button
            onPress={refetch}
            loading={isRefetching}
            type="outline"
            size="xs"
          >
            Try again
          </Button>
        </View>
      </View>
    )
  }

  if (!daysArray.length) {
    return (
      <Container className="items-center justify-center flex-grow gap-y-2.5">
        <Text className="text-base leading-none text-center text-slate-900 font-sans-medium">
          No transactions found!
        </Text>
        <Button
          className="mt-2.5"
          type="outline"
          size="md"
          onPress={() => openReceiveModal()}
        >
          <ArrowDownIconSm height={24} width={24} color={COLORS.slate[900]} />
          Receive tokens
        </Button>
      </Container>
    )
  }

  return (
    <FlatList
      data={daysArray}
      keyExtractor={(date) => date}
      contentContainerClassName="px-4 mx-auto w-full max-w-md pb-20"
      refreshControl={
        <RefreshControl
          style={{
            backgroundColor: COLORS.white,
          }}
          refreshing={isRefetching}
          onRefresh={refetch}
          tintColor={COLORS.slate[300]}
          colors={[COLORS.slate[900]]}
        />
      }
      renderItem={({ item: date }) => (
        <TransactionsGroup
          date={date}
          transactions={groupedTransactions[date]}
        />
      )}
    />
  )
}

export default Transactions
