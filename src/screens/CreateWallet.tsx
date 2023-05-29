import { StyleSheet, View, Alert } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { navigate } from "../utils/RootNavigation"
import Button from "../components/Button"
import useWallet from "../hooks/useWallet"
import { COLORS, SIZES } from "../constants/theme"
import Logo from "../components/Logo"
import { logger } from "../logger"
import { useAnalytics } from "../hooks/useAnalytics"
import { useState } from "react"
import { useAlertModal } from "../providers/AlertModalProvider"

const IMPORT_WALLET_TEXT = "Recover existing wallet"
const CREATE_WALLET_TEXT = "Create wallet"

const CreateWallet = () => {
  const [loading, setLoading] = useState(false)
  const { createWallet } = useWallet()
  const analytics = useAnalytics()
  const { showAlertModal } = useAlertModal()

  const handleCreateWallet = async () => {
    analytics.logEvent("button_click", { click_text: CREATE_WALLET_TEXT })
    try {
      setLoading(true)
      await new Promise((r) => setTimeout(r, 100))
      await createWallet()
      setLoading(false)
      navigate("WalletCreated")
    } catch (err) {
      setLoading(false)
      logger.error(err)
      showAlertModal(
        "Something went wrong.",
        "Wallet could not be created.",
        [
          { text: 'Try again', onPress: handleCreateWallet },
          { text: 'Cancel', style: 'cancel' },
        ]
      )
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
          disabled={loading}
          loading={loading}
          onPress={handleCreateWallet}
        >
          {CREATE_WALLET_TEXT}
        </Button>
        <Button
          type="transparent"
          disabled={loading}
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
