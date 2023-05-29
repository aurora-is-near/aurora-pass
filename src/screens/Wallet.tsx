import { ScrollView, View, RefreshControl } from "react-native"
import { useCallback, useEffect, useState } from "react"
import { SafeAreaView } from "react-native-safe-area-context"
import { navigate } from "../utils/RootNavigation"
import { allowsNotifications } from "../utils/notifications"
import { COLORS, SIZES } from "../constants/theme"
import Actions from "../components/wallet/Actions"
import Balance from "../components/wallet/Balance"
import Tokens from "../components/wallet/Tokens"
import Apps from "../components/wallet/Apps"
import Transactions from "../components/wallet/Transactions"
import TransactionsCount from "../components/wallet/TransactionsCount"
import type { NativeStackScreenProps } from "@react-navigation/native-stack"
import { RootStackParamList } from "../components/Screens"
import { NOTIFICATIONS_LAST_ASKED } from "../utils/constants"
import useBalances from "../hooks/useBalances"
import { useSecureUserStorage } from "../hooks/useSecureUserStorage"
import { featureFlags } from "../feature-flags"

const ONE_DAY = 60 * 60 * 24 * 1000

type Props = NativeStackScreenProps<RootStackParamList, "Wallet">

const Wallet = ({ route }: Props) => {
  const [refreshing, setRefreshing] = useState(false)
  const { refetch } = useBalances()
  const { getItem } = useSecureUserStorage()

  const onRefresh = useCallback(async () => {
    setRefreshing(true)
    await refetch()
    setRefreshing(false)
  }, [])

  useEffect(() => {
    ;(async () => {
      const { granted, canAskAgain } = await allowsNotifications()

      if (!granted && canAskAgain) {
        const lastAsked = await getItem(NOTIFICATIONS_LAST_ASKED)

        if (Date.now() - Number(lastAsked) > ONE_DAY) {
          navigate("Notifications")
        }
      }
      await refetch()
    })()
  }, [])

  return (
    <SafeAreaView
      edges={["top", "left", "right"]}
      style={{
        flex: 1,
        backgroundColor: COLORS.white,
      }}
    >
      <ScrollView
        alwaysBounceVertical={false}
        style={{
          backgroundColor: COLORS.gray[100],
          width: "100%",
        }}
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
          {featureFlags.getAsBoolean('transactions_enabled') && (
            <TransactionsCount />
          )}
        </View>
        <Apps />
        <Transactions />
      </ScrollView>
    </SafeAreaView>
  )
}

export default Wallet
