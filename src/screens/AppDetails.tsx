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

  if (!pairing) {
    return null
  }

  return (
    <SafeAreaView style={styles.container}>
      <PullTab />
      <View style={styles.header}>
        <View style={styles.iconContainer}>
          <Icon
            style={styles.icon}
            url={pairing.peer.metadata.icons[0]}
            iconSize={50}
          />
        </View>
        <Text style={styles.nameText}>
          {pairing.peer.metadata.name}
        </Text>
        <Text style={styles.descriptionText}>
        {pairing.peer.metadata.description}
        </Text>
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
  nameText: {
    ...FONTS.xl,
    marginTop: SIZES.lg,
    fontWeight: FONTWEIGHTS.normal,
  },
  descriptionText: {
    ...FONTS.md,
    marginTop: SIZES.lg,
    fontWeight: FONTWEIGHTS.normal,
    color: COLORS.gray[900],
  },
  iconContainer: {
    alignItems: "center",
    height: 100,
    width: 100,
  },
  icon: {
    height: 100,
    width: 100,
    borderRadius: 26,
  },
  details: {
    borderRadius: SIZES.lg,
    overflow: "hidden",
    marginTop: SIZES["2xl"],
    width: "100%",
  },
})
