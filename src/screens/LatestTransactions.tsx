import { Pressable, Text, View } from "react-native"
import { NavigationProp, useNavigation } from "@react-navigation/native"
import TransactionItem from "../components/wallet/TransactionItem"
import useTheme from "../hooks/useTheme"
import ChevronRightIconSm from "../icons/ChevronRightIconSm"
import { SavedTransaction } from "../types/custom"
import { RootStackParamList } from "../types/navigation"

const LatestTransactions = ({
  transactions,
}: {
  transactions: SavedTransaction[]
}) => {
  const { colors } = useTheme()
  const navigation = useNavigation<NavigationProp<RootStackParamList>>()

  return (
    <View
      className="px-4 pb-4 bg-white border shadow-light rounded-xl border-slate-100"
      style={{
        elevation: 10,
      }}
    >
      <View className="flex-row items-center justify-between pt-1.5 pb-1">
        <Pressable
          onPress={() => navigation.navigate("HomeTabs", { screen: "History" })}
          className="flex-row gap-x-0.5 py-2.5 pr-2.5"
        >
          <Text className="text-sm leading-none text-slate-500 font-sans-medium">
            Transactions
          </Text>
          <ChevronRightIconSm
            height={14}
            width={14}
            color={colors.slate[500]}
          />
        </Pressable>
      </View>
      <View className="gap-y-3">
        {transactions.slice(0, 3).map((transaction) => (
          <TransactionItem key={transaction.hash} transaction={transaction} />
        ))}
      </View>
    </View>
  )
}

export default LatestTransactions
