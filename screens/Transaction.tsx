import { StyleSheet, Text, View } from "react-native"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import { SafeAreaView } from "react-native-safe-area-context"
import { RouteProp, useNavigation, useRoute } from "@react-navigation/native"
import { RootStackParamList } from "../components/Screens"
import { useEffect, useState } from "react"
import { SavedTransaction } from "../types/custom"
import { getTransaction } from "../utils/localTransactions"
import { TransactionIcon } from "../components/wallet/TransactionIcon"
import { TransactionTypeText } from "../components/wallet/TransactionTypeText"
import { TransactionStatusText } from "../components/wallet/TransactionStatusText"
import PullTab from "../components/PullTab"
import { TransactionAmount } from "../components/wallet/TransactionAmount"
import { getTransactionSymbol } from "../utils/helpers"
import { TransactionAmountContainer } from "../components/wallet/TransactionAmountContainer"
import TransactionRow from "../components/wallet/TransactionRow"

type TransactionRouteProp = RouteProp<RootStackParamList, 'Transaction'>;


const Transaction = () => {
  const route = useRoute<TransactionRouteProp>()
  const [transaction, setTransaction] = useState<SavedTransaction>()

  const loadTransaction = async () => {
    setTransaction(await getTransaction(route.params.hash));
  };

  useEffect(() => {
    loadTransaction();
  }, []);

  if (!transaction) {
    return null;
  }

  console.log(transaction)

  return (
    <SafeAreaView style={styles.container}>
      <PullTab />
      <View style={styles.header}>
        {transaction && (
          <TransactionIcon isLarge transaction={transaction} />
        )}
        <Text style={styles.transactionTypeTextContainer}>
          <TransactionTypeText isLarge transaction={transaction} />
        </Text>
        <TransactionStatusText
          transaction={transaction}
          dateFormat="MMM dd, yyyy"
        />
      </View>
      <View style={styles.details}>
        {transaction.type !== "dapp" && (
          <TransactionRow
            title="Amount"
            value={<TransactionAmount transaction={transaction} />}>
              <TransactionAmountContainer transaction={transaction}>
                {getTransactionSymbol(transaction)}
              </TransactionAmountContainer>
          </TransactionRow>
        )}
        {transaction.toToken?.address && (
          <TransactionRow
            title="Recipient"
            value={[
              transaction.toToken.address.slice(0, 6),
              transaction.toToken.address.slice(-4),
            ].join('...')} />
        )}
      </View>
    </SafeAreaView>
  )
}

export default Transaction

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.gray[400],
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SIZES.xl,
    paddingTop: SIZES.xl,
    paddingBottom: 25,
  },
  header: {
    alignItems: 'center',
  },
  transactionTypeTextContainer: {
    marginTop: SIZES.xl,
  },
  details: {
    borderRadius: SIZES.lg,
    overflow: 'hidden',
    marginTop: SIZES["2xl"],
    width: '100%',
  },
})
