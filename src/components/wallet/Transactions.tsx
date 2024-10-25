import { useMemo } from "react"
import { FlatList, Pressable, RefreshControl, Text, View } from "react-native"
import TransactionsGroup from "./TransactionsGroup"
import TransactionListLoader from "./TransactionListLoader"
import ExclamationCircleIcon from "../../icons/ExclamationCircleIcon"
import Button from "../Button"
import useTheme from "../../hooks/useTheme"
import useTransactionHistory from "../../hooks/useTransactionHistory"
import Container from "../Container"
import useOpenReceiveModal from "../../hooks/useOpenReceiveModal"
import ArrowDownIconSm from "../../icons/ArrowDownIconSm"
import AppsIcon from "../../icons/AppsIcon"
import { navigate } from "../../utils/RootNavigation"

const Transactions = () => {
  const { colors } = useTheme()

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
            color={colors.rose[200]}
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
        <View className="flex-row gap-2.5">
          <Pressable
            onPress={() => navigate("HomeTabs", { screen: "Explore" })}
            className="items-center justify-center w-1/2 mt-6 rounded-xl bg-slate-50 p-11"
          >
            <View className="items-center justify-center w-10 h-10 rounded-full bg-slate-500">
              <AppsIcon height={20} width={20} color={colors.white} />
            </View>
            <Text className="mt-2 text-sm leading-none text-center text-slate-500 font-sans-medium">
              Browse apps
            </Text>
          </Pressable>
          <Pressable
            onPress={() => openReceiveModal()}
            className="items-center justify-center w-1/2 px-4 mt-6 rounded-xl bg-slate-50 py-11"
          >
            <View className="items-center justify-center w-10 h-10 rounded-full bg-slate-500">
              <ArrowDownIconSm height={20} width={20} color={colors.white} />
            </View>
            <Text className="mt-2 text-sm leading-none text-center text-slate-500 font-sans-medium">
              Receive tokens
            </Text>
          </Pressable>
        </View>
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
            backgroundColor: colors.white,
          }}
          refreshing={isRefetching}
          onRefresh={refetch}
          tintColor={colors.slate[300]}
          colors={[colors.slate[900]]}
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
