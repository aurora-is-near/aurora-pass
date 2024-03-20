import { View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { useState } from "react"
import Animated from "react-native-reanimated"
import { navigate } from "../utils/RootNavigation"
import useWallet from "../hooks/useWallet"
import Logo from "../components/Logo"
import { logger } from "../logger"
import { useAnalytics } from "../hooks/useAnalytics"
import { useAlertModal } from "../providers/AlertModalProvider"
import { useFadeInStyle } from "../hooks/useFadeInStyle"
import Container from "../components/Container"
import ButtonNew from "../components/ButtonNew"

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
      await new Promise((r) => {
        setTimeout(r, 100)
      })
      await createWallet()
      setLoading(false)
      navigate("WalletCreated")
    } catch (err) {
      setLoading(false)
      logger.error(err)
      showAlertModal("Something went wrong.", "Wallet could not be created.", [
        { text: "Try again", onPress: handleCreateWallet },
        { text: "Cancel", style: "cancel" },
      ])
    }
  }

  const handleImportWallet = () => {
    navigate("ImportWallet")
    analytics.logEvent("button_click", { click_text: IMPORT_WALLET_TEXT })
  }

  const fadeInTextStyle = useFadeInStyle(loading)

  return (
    <SafeAreaView className="flex-1 bg-white">
      <Container className="items-center justify-between flex-1 py-4">
        <View />
        <View className="items-center">
          <Logo size={80} />
          <Animated.Text
            className="mt-4 text-base text-center opacity-0 font-sans-medium text-slate-500"
            style={fadeInTextStyle}
          >
            Setting up your new wallet.{"\n"}
            It should be ready shortly.
          </Animated.Text>
        </View>
        <ButtonNew onPress={() => navigate("HomeTabs")}>clikc</ButtonNew>
        <View className="w-full">
          <ButtonNew
            onPress={handleCreateWallet}
            loading={loading}
            disabled={loading}
          >
            {CREATE_WALLET_TEXT}
          </ButtonNew>
          <ButtonNew
            type="secondary"
            disabled={loading}
            onPress={handleImportWallet}
            className="mt-3"
          >
            {IMPORT_WALLET_TEXT}
          </ButtonNew>
        </View>
      </Container>
    </SafeAreaView>
  )
}

export default CreateWallet
