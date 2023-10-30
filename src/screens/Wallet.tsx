import { RefreshControl, ScrollView, StyleSheet, View } from "react-native"
import { useCallback, useEffect, useState } from "react"
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context"
import type { NativeStackScreenProps } from "@react-navigation/native-stack"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { navigate } from "../utils/RootNavigation"
import { allowsNotifications } from "../utils/notifications"
import { COLORS, SIZES } from "../constants/theme"
import Actions from "../components/wallet/Actions"
import Balance from "../components/wallet/Balance"
import Tokens from "../components/wallet/Tokens"
import Apps from "../components/wallet/Apps"
import Transactions from "../components/wallet/Transactions"
import TransactionsCount from "../components/wallet/TransactionsCount"
import { RootStackParamList } from "../components/Screens"
import {
  NOTIFICATIONS_LAST_ASKED,
  NUMBER_OF_FREE_TRANSACTIONS,
} from "../utils/constants"
import useBalances from "../hooks/useBalances"
import { useRemainingTransactions } from "../hooks/useRemainingTransactions"
import StarIcon from "../icons/StarIcon"
import ExclamationIcon from "../icons/ExclamationIcon"
import { useWalletConnectDeepLink } from "../hooks/useWalletConnectDeepLink"
import FooterActions from "../components/wallet/FooterActions"
import { useDeepLinkConnection } from "../hooks/useDeepLinkConnection"

const ONE_DAY = 60 * 60 * 24 * 1000

type Props = NativeStackScreenProps<RootStackParamList, "Wallet">

const Wallet = ({ route }: Props) => {
  const [refreshing, setRefreshing] = useState(false)
  const { refetch } = useBalances()
  const { bottom } = useSafeAreaInsets()
  const { deepLinkAppId } = useDeepLinkConnection()
  const {
    remainingTransactions,
    isLoading: isLoadingTransactions,
    refreshRemainingTransactions,
  } = useRemainingTransactions()

  const { freeTransactions, prepaidTransactions } = remainingTransactions ?? {}
  const hasNoFreeTransactions = !freeTransactions && !isLoadingTransactions

  useWalletConnectDeepLink()

  const onRefresh = useCallback(async () => {
    setRefreshing(true)
    await refetch()
    refreshRemainingTransactions()
    setRefreshing(false)
  }, [refetch, refreshRemainingTransactions])

  // Process deep link app ID
  useEffect(() => {
    if (deepLinkAppId) {
      navigate("DeeplinkConnection", { appId: deepLinkAppId })
    }
  }, [deepLinkAppId])

  useEffect(() => {
    ;(async () => {
      const { granted, canAskAgain } = await allowsNotifications()

      if (!granted && canAskAgain) {
        const lastAsked = await AsyncStorage.getItem(NOTIFICATIONS_LAST_ASKED)

        if (Date.now() - Number(lastAsked) > ONE_DAY) {
          navigate("Notifications")
        }
      }

      await refetch()
    })()
  }, [refetch])

  return (
    <SafeAreaView
      edges={["top", "left", "right"]}
      style={styles.outerContainer}
    >
      <ScrollView
        alwaysBounceVertical={false}
        style={styles.container}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View style={styles.mainContainer}>
          <Balance />
          <Actions isBackupDone={route.params?.backupDone} />
          <Tokens />
          <TransactionsCount
            showInfoIcon
            isEmpty={hasNoFreeTransactions}
            title="Free transactions"
            showGetMore={!isLoadingTransactions && !prepaidTransactions}
            remainingTransactions={freeTransactions ?? 0}
            isLoading={isLoadingTransactions}
            totalTransactions={NUMBER_OF_FREE_TRANSACTIONS}
            ProgressIcon={
              hasNoFreeTransactions && (
                <ExclamationIcon
                  color={COLORS.yellow[500]}
                  style={styles.progressIcon}
                />
              )
            }
            progressBackgroundColor={
              hasNoFreeTransactions ? COLORS.yellow[500] : undefined
            }
          />
          {!!prepaidTransactions && (
            <TransactionsCount
              showGetMore
              title="Value pack"
              isLoading={isLoadingTransactions}
              remainingTransactions={prepaidTransactions}
              ProgressIcon={
                <StarIcon
                  color={COLORS.auroraDark}
                  style={styles.progressIcon}
                />
              }
            />
          )}
        </View>
        <Apps />
        <Transactions />
      </ScrollView>
      <SafeAreaView
        edges={["bottom"]}
        style={[
          styles.footerSafeArea,
          { paddingBottom: bottom ? 0 : SIZES.xl },
        ]}
      >
        <FooterActions />
      </SafeAreaView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.gray[100],
    width: "100%",
  },
  footerSafeArea: {
    backgroundColor: COLORS.gray[100],
  },
  mainContainer: {
    backgroundColor: COLORS.white,
    paddingTop: SIZES.lg,
  },
  outerContainer: {
    backgroundColor: COLORS.white,
    flex: 1,
  },
  progressIcon: {
    height: 20,
    width: 20,
  },
})

export default Wallet
