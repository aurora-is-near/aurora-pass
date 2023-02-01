import { StyleSheet, ScrollView, Image, View, Text } from "react-native"
import { useEffect } from "react"
import { SafeAreaView } from "react-native-safe-area-context"
import { navigate } from "../utils/RootNavigation"
import Button from "../components/Button"
import useWallet from "../hooks/useWallet"
import { allowsNotifications } from "../utils/notifications"
import { getItemAsync } from "expo-secure-store"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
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
  const { wallet, createWallet } = useWallet()

  const handleCreateWallet = async () => {
    await createWallet()
    navigate("WalletCreated")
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

  if (!wallet) {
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
          <Text
            style={{
              ...FONTS.xl,
              fontWeight: FONTWEIGHTS.medium,
              marginTop: SIZES.spacing.lg,
              textAlign: "center",
            }}
          >
            Aurora Pass
          </Text>
        </View>
        <Button onPress={handleCreateWallet}>Create wallet</Button>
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
