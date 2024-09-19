import { RefreshControl, ScrollView, View } from "react-native"
import { useCallback, useEffect, useState } from "react"
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context"
import { ResizeMode, Video } from "expo-av"
import { navigate } from "../utils/RootNavigation"
import { COLORS } from "../constants/theme"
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

const Wallet = () => {
  useNotificationPermission()

  const [refreshing, setRefreshing] = useState(false)
  const { refetch: refetchBalances } = useBalances()
  const { deepLinkAppId } = useDeepLinkConnection()
  const { refreshRemainingTransactions } = useRemainingTransactions()
  const { transactions } = useTransactionHistory()

  useWalletConnectDeepLink()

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

  const { top } = useSafeAreaInsets()

  return (
    <>
      <SafeAreaView edges={["left", "right"]} className="bg-[#171B49] flex-1">
        <ScrollView
          className="flex-1 bg-slate-50"
          alwaysBounceVertical={false}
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
          <View
            className="relative bg-gray-950 pb-11"
            style={{
              paddingTop: top,
            }}
          >
            <Video
              style={{
                position: "absolute",
                zIndex: 0,
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
              }}
              source={require("../../assets/video.mp4")}
              useNativeControls={false}
              resizeMode={ResizeMode.COVER}
              isLooping
              shouldPlay
            />
            <View
              className="absolute z-10 bg-black/50"
              style={{
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
              }}
            />
            <Balance />
          </View>
          <View className="-mt-4 bg-slate-50 rounded-t-xl">
            <View className="h-5" />
            <View className="pb-5 gap-y-3">
              <Container className="gap-y-3">
                <BackupPrompt />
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
