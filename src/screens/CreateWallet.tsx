import { StyleSheet, View, Alert } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { navigate } from "../utils/RootNavigation"
import Button from "../components/Button"
import useWallet from "../hooks/useWallet"
import { COLORS, SIZES } from "../constants/theme"
import Logo from "../components/Logo"
import { logger } from "../logger"
import { useAnalytics } from "../hooks/useAnalytics"

const IMPORT_WALLET_TEXT = "Recover existing wallet"
const CREATE_WALLET_TEXT = "Create wallet"

const CreateWallet = () => {
  const { createWallet, creatingWallet } = useWallet()
  const analytics = useAnalytics()

  const handleCreateWallet = async () => {
    analytics.logEvent("button_click", { click_text: CREATE_WALLET_TEXT })
    try {
      await createWallet()
      navigate("WalletCreated")
    } catch (err) {
      logger.error(err)
      Alert.alert("Something went wrong.", "Wallet could not be created.")
    }
  }

  const handleImportWallet = () => {
    navigate("ImportWallet")
    analytics.logEvent("button_click", { click_text: IMPORT_WALLET_TEXT })
  }

  return (
    <SafeAreaView style={styles.container}>
      <View />
      <Logo />
      <View
        style={{
          width: "100%",
        }}
      >
        <Button
          disabled={creatingWallet}
          loading={creatingWallet}
          onPress={handleCreateWallet}
        >
          {CREATE_WALLET_TEXT}
        </Button>
        <Button
          type="transparent"
          onPress={handleImportWallet}
          style={{
            marginTop: SIZES.md,
          }}
        >
          {IMPORT_WALLET_TEXT}
        </Button>
      </View>
    </SafeAreaView>
  )
}

export default CreateWallet

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.gray[100],
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SIZES.xl,
    paddingVertical: SIZES["4xl"],
  },
})
