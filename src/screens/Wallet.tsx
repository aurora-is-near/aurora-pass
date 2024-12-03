import { Platform, RefreshControl, ScrollView, View } from "react-native"
import { useCallback, useEffect, useState } from "react"
import { SafeAreaView } from "react-native-safe-area-context"
import { ResizeMode, Video } from "expo-av"
import { cssInterop } from "nativewind"
import { LinearGradient } from "expo-linear-gradient"
import clsx from "clsx"
import { navigate } from "../utils/RootNavigation"
import useTheme from "../hooks/useTheme"
import Container from "../components/Container"
import Balance from "../components/wallet/Balance"
import Tokens from "../components/wallet/Tokens"
import Apps from "../components/wallet/Apps"
import BackupPrompt from "../components/BackupPrompt"
import TransactionsCount from "../components/wallet/TransactionsCount"
import useBalances from "../hooks/useBalances"
import { useRemainingTransactions } from "../hooks/useRemainingTransactions"
import { useWalletConnectDeepLink } from "../hooks/useWalletConnectDeepLink"
import { useDeepLinkConnection } from "../hooks/useDeepLinkConnection"
import useNotificationPermission from "../hooks/useNotificationPermission"
import useTransactionHistory from "../hooks/useTransactionHistory"
import LatestTransactions from "./LatestTransactions"
import { useApps } from "../hooks/useApps"
import PromoBanner from "../components/PromoBanner"

cssInterop(Video, {
  className: {
    target: "style",
  },
})
cssInterop(LinearGradient, {
  className: {
    target: "style",
  },
})

const Wallet = () => {
  useNotificationPermission()
  const { colors } = useTheme()
  const [refreshing, setRefreshing] = useState(false)
  const { refetch: refetchBalances } = useBalances()
  const { deepLinkAppId } = useDeepLinkConnection()
  const { refreshRemainingTransactions } = useRemainingTransactions()
  const { transactions } = useTransactionHistory()

  useWalletConnectDeepLink()
  useApps()

  const onRefresh = useCallback(async () => {
    setRefreshing(true)
    refreshRemainingTransactions()
    await refetchBalances()
    setRefreshing(false)
  }, [refetchBalances, refreshRemainingTransactions])

  // Process deep link app ID
  useEffect(() => {
    if (deepLinkAppId) {
      navigate("DeeplinkConnection", { appId: deepLinkAppId })
    }
  }, [deepLinkAppId])

  return (
    <>
      <SafeAreaView
        edges={["top", "left", "right"]}
        className="flex-1 bg-black"
      >
        <Video
          className="absolute top-0 left-0 right-0 h-96"
          source={require("../../assets/videos/aurora-borealis-background.mp4")}
          useNativeControls={false}
          resizeMode={ResizeMode.COVER}
          isLooping
          shouldPlay
        />
        <LinearGradient
          className="absolute top-0 w-full h-32"
          colors={[colors.black, colors.transparent]}
          start={{
            x: 0,
            y: 0,
          }}
          end={{
            x: 0,
            y: 1,
          }}
        />
        <View className="absolute bottom-0 w-full h-48 bg-slate-50" />
        <ScrollView
          className="relative flex-grow"
          contentContainerClassName="flex-grow"
          alwaysBounceVertical={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.white}
              colors={[colors.slate[900]]}
            />
          }
        >
          <View
            className={clsx("pb-11", Platform.OS === "android" && "pt-2.5")}
          >
            <Balance />
          </View>
          <View className="flex-grow -mt-4 bg-slate-50 rounded-t-xl">
            <View className="h-5" />
            <View className="pb-5 gap-y-3">
              <Container className="gap-y-3">
                <BackupPrompt />
                <PromoBanner />
                <TransactionsCount />
                <Apps />
                <Tokens />
                {transactions.length > 0 ? (
                  <LatestTransactions transactions={transactions} />
                ) : null}
              </Container>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </>
  )
}

export default Wallet
