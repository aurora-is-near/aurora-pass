import { useCallback, useState } from "react"
import {
  NavigationProp,
  useFocusEffect,
  useNavigation,
} from "@react-navigation/native"
import { Pressable, StyleSheet, Text, View } from "react-native"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../../constants/theme"
import ChevronRightIcon from "../../icons/ChevronRightIcon"
import { getTransactions } from "../../utils/localTransactions"
import { SavedTransaction } from "../../types/custom"
import { RootStackParamList } from "../Screens"
import { TransactionIcon } from "./TransactionIcon"
import { TransactionTypeText } from "./TransactionTypeText"
import { TransactionStatusText } from "./TransactionStatusText"
import { TransactionAmount } from "./TransactionAmount"
import { TransactionAmountContainer } from "./TransactionAmountContainer"
import useWallet from "../../hooks/useWallet"

const Transactions = () => {
  const [transactions, setTransactions] = useState<SavedTransaction[]>([])
  const navigation = useNavigation<NavigationProp<RootStackParamList>>()
  const { walletAddress } = useWallet()

  useFocusEffect(
    useCallback(() => {
      ;(async () => {
        const transactions = await getTransactions()
        const filteredTransactions = transactions.filter(
          (t) =>
            !t.tx.from ||
            t.tx.from.toLowerCase() === walletAddress?.toLowerCase()
        )

        const sortedTransactions = filteredTransactions.sort(
          (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
        )

        setTransactions(sortedTransactions)
      })()
    }, [walletAddress])
  )

  if (!transactions.length) {
    return null
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Recent transactions</Text>

      <View style={styles.transactionsContainer}>
        {transactions.map((transaction, index) => {
          const isLast = index === transactions.length - 1

          return (
            <Pressable
              key={index}
              onPress={() => {
                navigation.navigate("Transaction", { hash: transaction.hash })
              }}
              style={{
                ...styles.transactionRow,
                borderBottomWidth: isLast ? 0 : 1,
              }}
            >
              <View
                style={{
                  flex: 1,
                  flexDirection: "row",
                  alignItems: "center",
                }}
              >
                <TransactionIcon transaction={transaction} />
                <View
                  style={{
                    marginLeft: SIZES.sm,
                  }}
                >
                  <TransactionTypeText transaction={transaction} />
                  <TransactionStatusText
                    transaction={transaction}
                    dateFormat="MMM dd"
                  />
                </View>
              </View>
              {transaction.type !== "dapp" && (
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                  }}
                >
                  <TransactionAmountContainer transaction={transaction}>
                    <TransactionAmount hasSymbol transaction={transaction} />
                  </TransactionAmountContainer>
                  <ChevronRightIcon
                    color={COLORS.gray[900]}
                    style={{
                      marginLeft: SIZES.sm,
                      height: 12,
                      width: 12,
                    }}
                  />
                </View>
              )}
            </Pressable>
          )
        })}
      </View>
    </View>
  )
}

export default Transactions

const styles = StyleSheet.create({
  container: {
    marginTop: SIZES["2xl"],
    paddingBottom: SIZES.lg,
    paddingHorizontal: SIZES.lg,
  },
  heading: {
    ...FONTS.xl,
    fontWeight: FONTWEIGHTS.medium,
  },
  transactionRow: {
    alignItems: "center",
    borderColor: COLORS.gray[300],
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: SIZES.md,
  },
  transactionsContainer: {
    marginTop: SIZES.sm,
    paddingBottom: SIZES.md,
  },
})
