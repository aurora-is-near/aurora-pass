import { Text, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { useState } from "react"
import { Image } from "expo-image"
import * as Linking from "expo-linking"
import { navigate, navigationRef } from "../utils/RootNavigation"
import useWallet from "../hooks/useWallet"
import { logger } from "../logger"
import { useAnalytics } from "../hooks/useAnalytics"
import { useAlertModal } from "../providers/AlertModalProvider"
import Container from "../components/Container"
import Button from "../components/Button"
import PlusIcon from "../icons/PlusIcon"
import useTheme from "../hooks/useTheme"
import PlusIconSm from "../icons/PlusIconSm"
import ArrowDownTrayIcon from "../icons/ArrowDownTrayIcon"
import useMixpanel from "../hooks/useMixpanel"

const IMPORT_WALLET_TEXT = "Import wallet"
const CREATE_WALLET_TEXT = "Create wallet"

const CreateWallet = () => {
  const { colors } = useTheme()
  const [loading, setLoading] = useState(false)
  const { createWallet } = useWallet()
  const analytics = useAnalytics()
  const { showAlertModal } = useAlertModal()
  const { trackEvent } = useMixpanel()

  const handleCreateWallet = async () => {
    analytics.logEvent("button_click", { click_text: CREATE_WALLET_TEXT })
    setLoading(true)

    try {
      await new Promise((r) => {
        setTimeout(r, 100)
      })
      await createWallet()
      setLoading(false)
      trackEvent("Create wallet")

      // Reset the navigation state as, once a wallet has been successfully
      // created, we don't want to be able to use the hardware back buttons or
      // gestures to go back to the create wallet screen.
      navigationRef.reset({
        index: 0,
        routes: [
          {
            name: "WalletCreation",
            params: {
              screen: "WalletCreated",
            },
          },
        ],
      })
    } catch (err) {
      setLoading(false)
      logger.error(err)
      showAlertModal({
        title: "Something went wrong.",
        message: "Wallet could not be created.",
        buttons: [
          { text: "Try again", onPress: handleCreateWallet },
          { text: "Cancel", style: "cancel" },
        ],
      })
    }
  }

  const handleImportWallet = () => {
    navigate("WalletCreation", { screen: "ImportWallet" })
    analytics.logEvent("button_click", { click_text: IMPORT_WALLET_TEXT })
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <Container className="items-center justify-center flex-1">
        <View
          className="relative w-full px-4 pt-5 pb-10 bg-slate-700 max-w-72 rounded-[20] overflow-hidden"
          aria-hidden
        >
          <Text className="text-sm leading-none font-sans-medium text-slate-200">
            My Wallet
          </Text>
          <Image
            source={require("../images/AuroraTriangleBlur.png")}
            className="absolute -top-[37] -right-[98] w-[227] h-[227]"
          />
          <View className="h-[72] w-[72] mt-2 bg-slate-200 items-center justify-center rounded-full self-center">
            <PlusIconSm height={32} width={32} color={colors.slate[600]} />
          </View>
        </View>
        <Text className="mt-8 text-xl leading-6 tracking-tighter text-center text-slate-900 font-sans-bold">
          Which wallet would you like to use?
        </Text>
        <Text className="mt-2 font-sans text-sm text-center text-slate-500 max-w-80">
          You can create a new wallet or import an existing one using your
          recovery phrase.
        </Text>
      </Container>
      <Container className="gap-3 p-4 border-t border-slate-200">
        <Button
          onPress={handleCreateWallet}
          loading={loading}
          disabled={loading}
        >
          <PlusIcon height={24} width={24} color={colors.slate[900]} />
          {CREATE_WALLET_TEXT}
        </Button>
        <Button type="outline" disabled={loading} onPress={handleImportWallet}>
          <ArrowDownTrayIcon height={24} width={24} color={colors.slate[900]} />
          {IMPORT_WALLET_TEXT}
        </Button>
        <Text className="mx-auto font-sans text-xs text-center max-w-80 text-slate-500">
          By proceeding, you agree with the{" "}
          <Text
            onPress={() =>
              Linking.openURL("https://auroracloud.dev/pass/terms")
            }
            className="text-green-700 font-sans-medium "
          >
            Terms of Use
          </Text>
          {" and "}
          <Text
            onPress={() =>
              Linking.openURL("https://auroracloud.dev/pass/privacy")
            }
            className="text-green-700 font-sans-medium "
          >
            Privacy Policy
          </Text>
          .
        </Text>
      </Container>
    </SafeAreaView>
  )
}

export default CreateWallet
