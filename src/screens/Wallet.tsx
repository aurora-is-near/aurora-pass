import { Pressable, RefreshControl, ScrollView, Text, View } from "react-native"
import { useCallback, useEffect, useState } from "react"
import { SafeAreaView } from "react-native-safe-area-context"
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
import { HomeTabsParamList } from "../components/Screens"
import { NOTIFICATIONS_LAST_ASKED } from "../utils/constants"
import useBalances from "../hooks/useBalances"
import { useRemainingTransactions } from "../hooks/useRemainingTransactions"
import StarIcon from "../icons/StarIcon"
import ExclamationIcon from "../icons/ExclamationIcon"
import { useWalletConnectDeepLink } from "../hooks/useWalletConnectDeepLink"
import FooterActions from "../components/wallet/FooterActions"
import { useDeepLinkConnection } from "../hooks/useDeepLinkConnection"
import FooterSafeAreaView from "./FooterSafeAreaView"
import Container from "../components/Container"
import ChevronRightIcon from "../icons/ChevronRightIcon"
import ArrowRightIcon from "../icons/ArrowRightIcon"
import ChevronRightIconSm from "../icons/ChevronRightIconSm"

const ONE_DAY = 60 * 60 * 24 * 1000

type Props = NativeStackScreenProps<HomeTabsParamList, "Wallet">

const Wallet = ({ route }: Props) => {
  const [refreshing, setRefreshing] = useState(false)
  const { refetch } = useBalances()
  const { deepLinkAppId } = useDeepLinkConnection()
  const { refreshRemainingTransactions } = useRemainingTransactions()

  useWalletConnectDeepLink()

  useEffect(() => {
    if (refreshing) {
      const timeout = setTimeout(() => setRefreshing(false), 500)
      return () => clearTimeout(timeout)
    }
  }, [refreshing])

  const onRefresh = useCallback(() => {
    setRefreshing(true)
    refetch()
    refreshRemainingTransactions()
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
          // TODO: Show notifications permission request in a modal
          navigate("Notifications")
        }
      }

      refetch()
    })()
  }, [refetch])

  return (
    <SafeAreaView
      edges={["top", "left", "right"]}
      className="bg-[#171B49] flex-1"
    >
      <ScrollView
        className="flex-1 bg-slate-50"
        alwaysBounceVertical={false}
        stickyHeaderIndices={[0]}
        refreshControl={
          <RefreshControl
            style={{ backgroundColor: "#0D103A" }}
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={COLORS.white}
            colors={[COLORS.white]}
          />
        }
      >
        <View className="relative z-0 bg-[#171B49] pb-4">
          <Balance />
        </View>
        <View className="relative z-10 -mt-4">
          <View className="h-5 bg-slate-50 rounded-t-xl shadow-card" />
          <View className="pb-5 bg-slate-50 gap-y-3">
            <Container className="gap-y-3">
              <TransactionsCount />
              <Apps />
              <Tokens />
            </Container>
          </View>
        </View>
      </ScrollView>
      {/* <ScrollView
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
      <FooterSafeAreaView>
        <FooterActions />
      </FooterSafeAreaView> */}
    </SafeAreaView>
  )
}

export default Wallet
