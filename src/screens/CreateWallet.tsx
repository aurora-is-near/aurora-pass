import { StyleSheet, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { navigate } from "../utils/RootNavigation"
import Button from "../components/Button"
import useWallet from "../hooks/useWallet"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import Logo from "../components/Logo"
import { logger } from "../logger"
import { useAnalytics } from "../hooks/useAnalytics"
import {  useState } from "react"
import { useAlertModal } from "../providers/AlertModalProvider"
import Animated from "react-native-reanimated"
import { useFadeInStyle } from "../hooks/useFadeInStyle"

const IMPORT_WALLET_TEXT = "Recover existing wallet"
const CREATE_WALLET_TEXT = "Create wallet"

const CreateWallet = () => {
  const [loading, setLoading] = useState(false)
  const { createWallet } = useWallet()
  const analytics = useAnalytics()
  const { showAlertModal } = useAlertModal()

  const handleCreateWallet = async () => {
    analytics.logEvent("button_click", { click_text: CREATE_WALLET_TEXT })
    setLoading(true)
    try {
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

  const fadeInTextStyle = useFadeInStyle(loading);

  return (
    <SafeAreaView style={styles.container}>
      <View />
      <View style={styles.logoContainer}>
        <Logo />
        <Animated.Text style={[styles.loadingText, fadeInTextStyle]}>
          We are creating your wallet.{'\n'}
          This shouldn't take long...
        </Animated.Text>
      </View>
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
  logoContainer: {
    alignItems: 'center',
  },
  loadingText: {
    ...FONTS.lg,
    textAlign: 'center',
    fontWeight: FONTWEIGHTS.normal,
    marginTop: SIZES.lg,
    lineHeight: SIZES['2xl'],
  }
})
