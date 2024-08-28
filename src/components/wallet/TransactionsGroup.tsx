import { Text, View } from "react-native"
import { SavedTransaction } from "../../types/custom"
import TransactionItem from "./TransactionItem"

const TransactionsGroup = ({
  date,
  transactions,
}: {
  date: string
  transactions: SavedTransaction[]
}) => (
  <View className="py-4 border-b gap-y-3 border-slate-100">
    <Text className="text-sm leading-none font-sans-medium text-slate-500">
      {date}
    </Text>

    {transactions.map((transaction) => (
      <TransactionItem key={transaction.hash} transaction={transaction} />
    ))}
  </View>
)

export default TransactionsGroup
