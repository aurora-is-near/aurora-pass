import AsyncStorage from "@react-native-async-storage/async-storage"
import { useCallback } from "react"
import { View } from "react-native"
import { RECEIVE_ASSETS_INTRO_SHOWN } from "../utils/constants"
import { navigate } from "../utils/RootNavigation"
import {
  BottomSheetHeading,
  BottomSheetText,
  useBottomSheet,
} from "../providers/BottomSheetProvider"
import Button from "../components/Button"

const useOpenReceiveModal = () => {
  const { showBottomSheet, hideBottomSheet } = useBottomSheet()

  const showSecondIntro = useCallback(async () => {
    showBottomSheet({
      content: (
        <>
          <BottomSheetHeading>Wallet restrictions</BottomSheetHeading>
          <BottomSheetText className="mt-2">
            Please note that your wallet can only interact with the Aurora
            networks and the NEAR Protocol. If you need to receive assets, make
            sure the other party selects a compatible network when proceeding.
          </BottomSheetText>
          <View className="flex-row mt-6 mb-1 max-w-32 gap-x-2">
            <View className="flex-1 h-1 rounded-full bg-slate-300" />
            <View className="flex-1 h-1 rounded-full opacity-50 bg-slate-900" />
          </View>
        </>
      ),
      buttons: [
        <Button
          onPress={async () => {
            await AsyncStorage.setItem(RECEIVE_ASSETS_INTRO_SHOWN, "true")
            hideBottomSheet()
            navigate("ReceiveAssets")
          }}
        >
          Continue
        </Button>,
      ],
    })
  }, [showBottomSheet, hideBottomSheet])

  const showFirstIntro = useCallback(async () => {
    showBottomSheet({
      content: (
        <>
          <BottomSheetHeading>Receive tokens</BottomSheetHeading>
          <BottomSheetText className="mt-2">
            To receive digital assets either share your public address or your
            QR code.
          </BottomSheetText>
          <View className="flex-row mt-6 mb-1 max-w-32 gap-x-2">
            <View className="flex-1 h-1 rounded-full opacity-50 bg-slate-900" />
            <View className="flex-1 h-1 rounded-full bg-slate-300" />
          </View>
        </>
      ),
      buttons: [<Button onPress={showSecondIntro}>Continue</Button>],
    })
  }, [showBottomSheet, showSecondIntro])

  const openReceiveModal = useCallback(async () => {
    const introShown = await AsyncStorage.getItem(RECEIVE_ASSETS_INTRO_SHOWN)

    if (introShown === "true") {
      navigate("ReceiveAssets")
    } else {
      showFirstIntro()
    }
  }, [showFirstIntro])

  return openReceiveModal
}

export default useOpenReceiveModal
