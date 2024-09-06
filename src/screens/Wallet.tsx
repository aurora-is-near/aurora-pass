import { RefreshControl, ScrollView, View } from "react-native"
import { useCallback, useEffect, useState } from "react"
import { SafeAreaView } from "react-native-safe-area-context"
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

  return (
    <>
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
            <View className="h-5 bg-slate-50 rounded-t-xl" />
            <View className="pb-5 bg-slate-50 gap-y-3">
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
