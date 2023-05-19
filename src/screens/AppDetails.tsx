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
import Icon from "../components/Icon"

type AppDetailsRouteProp = RouteProp<RootStackParamList, "AppDetails">

const AppDetails = () => {
  const route = useRoute<AppDetailsRouteProp>()
  const { pairing } = route.params;

  console.log(pairing, route.params);

  if (!pairing) {
    return null
  }

  return (
    <SafeAreaView style={styles.container}>
      <PullTab />
      <View style={styles.header}>
        <Icon
          style={{
            height: 80,
            width: "100%",
            borderRadius: 26,
          }}
          url={pairing.peer.metadata.icons[0]}
          iconSize={50}
        />

        {/* {transaction && <TransactionIcon isLarge transaction={transaction} />} */}
        {/* <Text style={styles.transactionTypeTextContainer}>
          <TransactionTypeText isLarge transaction={transaction} />
        </Text> */}
      </View>
      {/* <View style={styles.details}>
        {transaction.type !== "dapp" && (
          <TransactionRow
            title="Amount"
            value={<TransactionAmount transaction={transaction} />}
          >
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
            ].join("...")}
          />
        )}
      </View> */}
    </SafeAreaView>
  )
}

export default AppDetails

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.gray[100],
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SIZES.xl,
    paddingTop: SIZES.xl,
    paddingBottom: 25,
  },
  header: {
    alignItems: "center",
  },
  transactionTypeTextContainer: {
    marginTop: SIZES.xl,
  },
  details: {
    borderRadius: SIZES.lg,
    overflow: "hidden",
    marginTop: SIZES["2xl"],
    width: "100%",
  },
})
