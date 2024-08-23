import { useCallback, useMemo, useState } from "react"
import {
  NavigationProp,
  useFocusEffect,
  useNavigation,
} from "@react-navigation/native"
import { Pressable, StyleSheet, View } from "react-native"
import { COLORS, SIZES } from "../../constants/theme"
import ChevronRightIcon from "../../icons/ChevronRightIcon"
import {
  checkTransactionsStatus,
  getTransactions,
  syncTransactionsIndexedData,
} from "../../utils/localTransactions"
import { SavedTransaction, WalletTransaction } from "../../types/custom"
import { RootStackParamList } from "../Screens"
import { TransactionIcon } from "./TransactionIcon"
import { TransactionTypeText } from "./TransactionTypeText"
import { TransactionStatusText } from "./TransactionStatusText"
import { TransactionAmount } from "./TransactionAmount"
import { TransactionAmountContainer } from "./TransactionAmountContainer"
import useWallet from "../../hooks/useWallet"
import { logger } from "../../logger"

const Transactions = () => {
  const [rawTransactions, setRawTransactions] = useState<SavedTransaction[]>([])
  // TODO: Settings button to let the user clear history and sync from scratch.
  // TODO: show a sync status.
  const [isLoading, setIsLoading] = useState(false)
  const navigation = useNavigation<NavigationProp<RootStackParamList>>()
  const { walletAddress } = useWallet()

  useFocusEffect(
    useCallback(() => {
      if (!walletAddress) {
        return
      }
      ;(async () => {
        setIsLoading(true)
        try {
          const transactions = await getTransactions()
          setRawTransactions(transactions)
          const syncedPendingTxs = await checkTransactionsStatus()
          setRawTransactions(syncedPendingTxs)
          const transactionsWithIndexedData = await syncTransactionsIndexedData(
            walletAddress
          )
          setRawTransactions(transactionsWithIndexedData)
        } catch (error) {
          logger.error(error)
        }
        setIsLoading(false)
      })()
    }, [walletAddress])
  )

  const transactions = useMemo(() => {
    if (!walletAddress) {
      return []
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
    return sortedTransactions
  }, [rawTransactions, walletAddress])

  if (!transactions.length) {
    return null
  }

  return (
    <View style={styles.container}>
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
