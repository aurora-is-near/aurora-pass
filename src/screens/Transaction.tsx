import { useCallback, useEffect, useMemo, useState } from "react"
import { Linking, StyleSheet, Text, View } from "react-native"
import { RouteProp, useRoute } from "@react-navigation/native"
import { RootStackParamList } from "../components/Screens"
import { SIZES } from "../constants/theme"
import { SavedTransaction, WalletTransaction } from "../types/custom"
import { getTransaction } from "../utils/localTransactions"
import { TransactionIcon } from "../components/wallet/TransactionIcon"
import { TransactionTypeText } from "../components/wallet/TransactionTypeText"
import { TransactionStatusText } from "../components/wallet/TransactionStatusText"
import { TransactionAmount } from "../components/wallet/TransactionAmount"
import { getTransactionSymbol, midTruncate } from "../utils/helpers"
import { TransactionAmountContainer } from "../components/wallet/TransactionAmountContainer"
import TransactionRow from "../components/wallet/TransactionRow"
import Button from "../components/Button"
import { EIP155_CHAINS, TEIP155Chain } from "../utils/EIP155Data"
import ModalScreen from "../components/ModalScreen"

type TransactionRouteProp = RouteProp<RootStackParamList, "Transaction">

const Transaction = () => {
  const route = useRoute<TransactionRouteProp>()
  const [transaction, setTransaction] = useState<SavedTransaction>()

  const loadTransaction = useCallback(async () => {
    setTransaction(await getTransaction(route.params.hash))
  }, [route.params.hash])

  useEffect(() => {
    loadTransaction()
  }, [loadTransaction])

  const explorerLink = useMemo(() => {
    if (!transaction) {
      return null
    }

    return `${
      EIP155_CHAINS[`eip155:${transaction.tx.chainId}` as TEIP155Chain].explorer
    }/tx/${transaction.hash}`
  }, [transaction])

  if (!transaction) {
    return null
  }

  return (
    <ModalScreen>
      <View style={styles.header}>
        {transaction && <TransactionIcon isLarge transaction={transaction} />}
        <Text style={styles.transactionTypeTextContainer}>
          <TransactionTypeText isLarge transaction={transaction} />
        </Text>
        <TransactionStatusText
          transaction={transaction}
          dateFormat="MMM dd, yyyy"
        />
      </View>
      <View style={styles.details}>
        {transaction.type === "send" && (
          <>
            <TransactionRow
              title="Amount"
              value={<TransactionAmount transaction={transaction} />}
            >
              <TransactionAmountContainer transaction={transaction}>
                {getTransactionSymbol(transaction)}
              </TransactionAmountContainer>
            </TransactionRow>
            {transaction.recipient && (
              <TransactionRow
                title="Recipient"
                value={`${midTruncate(transaction.recipient)}`}
              />
            )}
          </>
        )}
        {transaction.type === "receive" && (
          <>
            <TransactionRow
              title="Amount"
              value={<TransactionAmount transaction={transaction} />}
            >
              <TransactionAmountContainer transaction={transaction}>
                {getTransactionSymbol(transaction)}
              </TransactionAmountContainer>
            </TransactionRow>
            {transaction.sender && (
              <TransactionRow
                title="Sender"
                value={`${midTruncate(transaction.sender)}`}
              />
            )}
          </>
        )}
        {transaction.type === "dapp" && (
          <>
            {(transaction.tx as WalletTransaction).nonce && (
              <>
                <TransactionRow
                  title="Contract address"
                  value={`${
                    transaction.parsedData?.nearReceiverId ??
                    ((transaction.tx as WalletTransaction).to
                      ? midTruncate((transaction.tx as WalletTransaction).to)
                      : "Deploy contract")
                  }`}
                />
                <TransactionRow
                  title="Nonce"
                  value={(transaction.tx as WalletTransaction).nonce}
                />
              </>
            )}
            <TransactionRow
              title="Chain"
              value={
                EIP155_CHAINS[
                  `eip155:${transaction.tx.chainId}` as TEIP155Chain
                ].name
              }
            />
          </>
        )}
      </View>
      {explorerLink && (
        <Button
          style={{ marginTop: "auto" }}
          onPress={() => Linking.openURL(explorerLink)}
        >
          View on explorer
        </Button>
      )}
    </ModalScreen>
  )
}

export default Transaction

const styles = StyleSheet.create({
  details: {
    borderRadius: SIZES.lg,
    flex: 1,
    marginTop: SIZES["2xl"],
    overflow: "hidden",
    width: "100%",
  },
  header: {
    alignItems: "center",
  },
  transactionTypeTextContainer: {
    marginTop: SIZES.xl,
  },
})
