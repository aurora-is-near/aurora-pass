import {
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from "react-native"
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
import { RootStackParamList } from "../components/Screens"
import { NOTIFICATIONS_LAST_ASKED } from "../utils/constants"
import useBalances from "../hooks/useBalances"
import { useRemainingTransactions } from "../hooks/useRemainingTransactions"
import StarIcon from "../icons/StarIcon"
import ExclamationIcon from "../icons/ExclamationIcon"
import { useWalletConnectDeepLink } from "../hooks/useWalletConnectDeepLink"
import { useBranchIoDeepLink } from "../hooks/useBranchIoDeepLink"
import { ConnectButton } from "../components/ConnectButton"
import { BaseContainer } from "../components/BaseContainer"

const ONE_DAY = 60 * 60 * 24 * 1000

type Props = NativeStackScreenProps<RootStackParamList, "Wallet">

const Wallet = ({ route }: Props) => {
  const [refreshing, setRefreshing] = useState(false)
  const { refetch } = useBalances()
  const {
    remainingTransactions,
    isLoading: isLoadingTransactions,
    refreshRemainingTransactions,
  } = useRemainingTransactions()
  const { freeTransactions, prepaidTransactions } = remainingTransactions
  const hasNoFreeTransactions = !freeTransactions && !isLoadingTransactions

  useWalletConnectDeepLink()
  useBranchIoDeepLink()

  const onRefresh = useCallback(async () => {
    setRefreshing(true)
    await refetch()
    refreshRemainingTransactions()
    setRefreshing(false)
  }, [refetch, refreshRemainingTransactions])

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
      edges={["top", "left", "right", "bottom"]}
      style={{
        flex: 1,
        backgroundColor: COLORS.white,
      }}
    >
      <ScrollView
        alwaysBounceVertical={false}
        style={styles.container}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View
          style={{
            backgroundColor: COLORS.white,
            paddingTop: SIZES.lg,
          }}
        >
          <Balance />
          <Actions isBackupDone={route.params?.backupDone} />
          <Tokens />
          <TransactionsCount
            showInfoIcon
            isEmpty={hasNoFreeTransactions}
            title="Free transactions"
            showGetMore={!isLoadingTransactions && !prepaidTransactions}
            remainingTransactions={freeTransactions}
            isLoading={isLoadingTransactions}
            totalTransactions={50}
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
        {/*
          Apple have rejected the app as they seem to fundamentally dislike any
          app that connects to a dapp. Example rejection reason:

          Please remove all cryptocurrency transactions in non-embedded software,
          dApps, and the ability to load dApps, within your app and ensure any other
          non-embedded software meets all the conditions of App Store Review
          Guideline 4.7.

          So instead we hide the apps section entirely and show a connect button
          at the bottom of the screen instead.
        */}
        {Platform.OS !== "ios" && <Apps />}
        <Transactions />
      </ScrollView>
      {Platform.OS === "ios" && (
        <View style={styles.container}>
          <BaseContainer>
            <ConnectButton>Connect</ConnectButton>
          </BaseContainer>
        </View>
      )}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.gray[100],
    width: "100%",
  },
  iosFooter: {},
  progressIcon: {
    height: 20,
    width: 20,
  },
})

export default Wallet
