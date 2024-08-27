import { Pressable, Text, View } from "react-native"
import { NavigationProp, useNavigation } from "@react-navigation/native"
import TransactionIcon from "./TransactionIcon"
import TransactionTypeText from "./TransactionTypeText"
import TransactionStatusText from "./TransactionStatusText"
import TransactionAmount from "./TransactionAmount"
import TransactionStatusIcon from "./TransactionStatusIcon"
import { RootStackParamList } from "../Screens"
import { SavedTransaction } from "../../types/custom"

const TransactionsGroup = ({
  date,
  transactions,
}: {
  date: string
  transactions: SavedTransaction[]
}) => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>()

  return (
    <View className="py-4 border-b gap-y-3 border-slate-100">
      <Text className="text-sm leading-none font-sans-medium text-slate-500">
        {date}
      </Text>

      {transactions.map((transaction) => (
        <Pressable
          key={transaction.hash}
          onPress={() => {
            navigation.navigate("Transaction", {
              hash: transaction.hash,
            })
          }}
          className="flex-row justify-between gap-2.5 items-center"
        >
          <View className="flex-row items-center gap-2.5">
            <TransactionIcon transaction={transaction} />

            <View className="gap-1.5 items-start">
              <TransactionTypeText
                transaction={transaction}
                className="text-sm leading-none font-sans-medium text-slate-900"
              />
              <View className="flex-row items-center gap-1">
                <TransactionStatusIcon transaction={transaction} />
                <TransactionStatusText
                  transaction={transaction}
                  className="font-sans leading-4 tex-xs text-slate-500"
                />
              </View>
            </View>
          </View>
          {transaction.type !== "dapp" && (
            <View className="gap-1.5 items-end">
              <TransactionAmount
                transaction={transaction}
                className="text-sm leading-none text-right text-slate-900 font-sans-medium"
              />
              <View className="h-4" />
            </View>
          )}
        </Pressable>
      ))}
    </View>
  )
}

export default TransactionsGroup
