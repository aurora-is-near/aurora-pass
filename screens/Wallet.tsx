import { StyleSheet, ScrollView, Image, View, Alert } from "react-native"
import { useEffect, useState } from "react"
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

const ONE_DAY = 60 * 60 * 24 * 1000

type Props = NativeStackScreenProps<RootStackParamList, "Wallet">

const Wallet = ({ route }: Props) => {
  const [loading, setLoading] = useState(false)
  const { walletAddress, createWallet } = useWallet()

  const handleCreateWallet = async () => {
    try {
      setLoading(true)

      await createWallet()
      setLoading(false)
      navigate("WalletCreated")
    } catch {
      Alert.alert("Something went wrong.", "Wallet could not be created.")
      setLoading(false)
    }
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

  if (!walletAddress) {
    return (
      <SafeAreaView style={styles.container}>
        <View />
        <View style={{ alignItems: "center" }}>
          <View style={styles.logoContainer}>
            <Image
              source={require("../assets/AuroraTriangleGradient.png")}
              style={{
                height: 52,
                width: 52,
                resizeMode: "contain",
              }}
            />
          </View>
        </View>
        <View
          style={{
            width: "100%",
          }}
        >
          <Button onPress={() => navigate("ImportWallet")}>
            Import wallet
          </Button>
          <Button
            loading={loading}
            type="transparent"
            onPress={handleCreateWallet}
            style={{
              marginTop: SIZES.spacing.md,
            }}
          >
            Create new wallet
          </Button>
        </View>
      </SafeAreaView>
    )
  }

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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.gray.light,
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SIZES.spacing.xl,
    paddingVertical: 50,
  },
  logoContainer: {
    height: 110,
    width: 110,
    borderRadius: SIZES.radius["2xl"],
    backgroundColor: "#013F2D",
    alignItems: "center",
    justifyContent: "center",
  },
})
