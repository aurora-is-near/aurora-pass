import { useState, useCallback, useEffect } from "react"
import { NavigationProp, useFocusEffect, useNavigation } from "@react-navigation/native"
import { StyleSheet, Pressable, Text, View } from "react-native"
import analytics from '@react-native-firebase/analytics'
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../../constants/theme"
import ChevronRightIcon from "../../icons/ChevronRightIcon"
import { getTransactions } from "../../utils/localTransactions"
import { SavedTransaction } from "../../types/custom"
import SearchInput from "../SearchInput"
import { RootStackParamList } from "../Screens"
import { TransactionIcon } from "./TransactionIcon"
import { TransactionTypeText } from "./TransactionTypeText"
import { TransactionStatusText } from "./TransactionStatusText"
import { TransactionAmount } from "./TransactionAmount"
import { TransactionAmountContainer } from "./TransactionAmountContainer"
import { useAnalytics } from "../../hooks/useAnalytics"

const Transactions = () => {
  const [searchValue, setSearchValue] = useState("")
  const [transactions, setTransactions] = useState<SavedTransaction[]>([])
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const analytics = useAnalytics();

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const transactions = await getTransactions()
        setTransactions(transactions)
      })()
    }, [])
  )

  useEffect(() => {
    if (searchValue) {
      analytics.logEvent('search', {
        search_term: searchValue,
        search_type: 'transaction',
      })
    }
  }, [searchValue, analytics]);

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Recent transactions</Text>

      <SearchInput onChangeText={setSearchValue} value={searchValue} />

      <View style={styles.transactionsContainer}>
        {transactions.map((transaction, index) => {
          const isLast = index === transactions.length - 1

          return (
            <Pressable
              key={index}
              onPress={() => {
                navigation.navigate('Transaction', { hash: transaction.hash })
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
                    <TransactionAmount
                      hasSymbol
                      transaction={transaction} />
                  </TransactionAmountContainer>
                  <ChevronRightIcon
                    color={COLORS.gray[600]}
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
  transactionsContainer: {
    marginTop: SIZES.sm,
    paddingBottom: SIZES.md,
  },
  transactionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: SIZES.md,
    borderColor: COLORS.gray[500],
  },
})
