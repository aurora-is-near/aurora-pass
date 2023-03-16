import { ScrollView, View } from "react-native"
import { useEffect } from "react"
import { SafeAreaView } from "react-native-safe-area-context"
import { navigate } from "../utils/RootNavigation"
import Button from "../components/Button"
import useWallet from "../hooks/useWallet"
import { allowsNotifications } from "../utils/notifications"
import { getItemAsync } from "expo-secure-store"
import { COLORS, SIZES } from "../constants/theme"
import Actions from "../components/wallet/Actions"
import Balance from "../components/wallet/Balance"
import Tokens from "../components/wallet/Tokens"
import Apps from "../components/wallet/Apps"
import Transactions from "../components/wallet/Transactions"
import TransactionsCount from "../components/wallet/TransactionsCount"
import type { NativeStackScreenProps } from "@react-navigation/native-stack"
import { RootStackParamList } from "../components/Screens"
import { useAuth } from "../hooks/useAuth"

const ONE_DAY = 60 * 60 * 24 * 1000

type Props = NativeStackScreenProps<RootStackParamList, "Wallet">

const Wallet = ({ route }: Props) => {
  const { deleteWallet } = useWallet()
  const { signOut } = useAuth()

  const reset = async () => {
    await deleteWallet()
    await signOut()
  }

  useEffect(() => {
    ;(async () => {
      const { granted, canAskAgain } = await allowsNotifications()

      if (!granted && canAskAgain) {
        const lastAsked = await getItemAsync("notificationsLastAsked")

        if (Date.now() - Number(lastAsked) > ONE_DAY) {
          navigate("Notifications")
        }
      }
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
          backgroundColor: COLORS.gray.light,
          width: "100%",
        }}
      >
        <Button onPress={deleteWallet}>delete wallet</Button>
        <Button onPress={signOut}>sign out</Button>
        <Button onPress={reset}>delete wallet & sign out</Button>
        <View
          style={{
            backgroundColor: COLORS.white,
            paddingTop: SIZES.spacing.lg,
          }}
        >
          <Balance />
          <Actions isBackupDone={route.params?.backupDone} />
          <Tokens />
          <TransactionsCount />
        </View>
        <Apps />
        <Transactions />
      </ScrollView>
    </SafeAreaView>
  )
}

export default Wallet
