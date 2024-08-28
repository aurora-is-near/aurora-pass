import { Pressable, View } from "react-native"
import { NavigationProp, useNavigation } from "@react-navigation/native"
import TransactionIcon from "./TransactionIcon"
import TransactionTypeText from "./TransactionTypeText"
import TransactionStatusText from "./TransactionStatusText"
import TransactionAmount from "./TransactionAmount"
import TransactionStatusIcon from "./TransactionStatusIcon"
import { RootStackParamList } from "../Screens"
import { SavedTransaction } from "../../types/custom"

const TransactionItem = ({
  transaction,
}: {
  transaction: SavedTransaction
}) => {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>()

  return (
    <Pressable
      onPress={() => {
        navigation.navigate("Transaction", {
          hash: transaction.hash,
        })
      }}
      className="flex-row justify-between gap-2.5 items-center"
    >
      <View className="flex-row items-center gap-2.5">
        <TransactionIcon transaction={transaction} />

        <View className="items-start gap-1">
          <TransactionTypeText
            transaction={transaction}
            className="text-sm leading-none font-sans-medium text-slate-900"
          />
          <View className="flex-row items-center gap-1">
            <TransactionStatusIcon transaction={transaction} />
            <TransactionStatusText
              transaction={transaction}
              className="font-sans text-xs leading-4 text-slate-500"
            />
          </View>
        </View>
      </View>
      {transaction.type !== "dapp" && (
        <View className="items-end gap-1">
          <TransactionAmount
            transaction={transaction}
            className="text-sm leading-none text-right text-slate-900 font-sans-medium"
          />
          <View className="h-4" />
        </View>
      )}
    </Pressable>
  )
}

export default TransactionItem
