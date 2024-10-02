import AsyncStorage from "@react-native-async-storage/async-storage"
import { useCallback } from "react"
import { NavigatorScreenParams } from "@react-navigation/native"
import { Text, View } from "react-native"
import * as Linking from "expo-linking"
import { SEND_ASSETS_INTRO_SHOWN } from "../utils/constants"
import { navigate } from "../utils/RootNavigation"
import { SendStackParamList } from "../types/navigation"
import {
  BottomSheetHeading,
  BottomSheetText,
  useBottomSheet,
} from "../providers/BottomSheetProvider"
import Button from "../components/Button"

type Options = {
  screen?: keyof SendStackParamList
  params?: SendStackParamList[keyof SendStackParamList]
}

const useOpenSendModal = () => {
  const { showBottomSheet, hideBottomSheet } = useBottomSheet()

  const openSendModal = useCallback(
    async (options?: Options) => {
      const { screen = "ChooseToken", params } = options || {}
      const introShown = await AsyncStorage.getItem(SEND_ASSETS_INTRO_SHOWN)

      const showSecondIntro = async () => {
        showBottomSheet({
          content: (
            <>
              <BottomSheetHeading>Wallet restrictions</BottomSheetHeading>
              <BottomSheetText className="mt-2">
                If you need to send assets from another chain, you can use the{" "}
                <Text
                  className="text-green-700"
                  onPress={() => Linking.openURL("https://rainbowbridge.app/")}
                >
                  Rainbow Bridge
                </Text>
                .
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
                await AsyncStorage.setItem(SEND_ASSETS_INTRO_SHOWN, "true")
                hideBottomSheet()
                navigate("SendModal", {
                  screen,
                  params,
                } as NavigatorScreenParams<SendStackParamList>)
              }}
            >
              Continue
            </Button>,
          ],
        })
      }

      const showFirstIntro = async () => {
        showBottomSheet({
          content: (
            <>
              <BottomSheetHeading>Send assets</BottomSheetHeading>
              <BottomSheetText className="mt-2">
                To send assets to a wallet, either scan the destination wallet’s
                QR code or paste its address
              </BottomSheetText>
              <View className="flex-row mt-6 mb-1 max-w-32 gap-x-2">
                <View className="flex-1 h-1 rounded-full opacity-50 bg-slate-900" />
                <View className="flex-1 h-1 rounded-full bg-slate-300" />
              </View>
            </>
          ),
          buttons: [<Button onPress={showSecondIntro}>Continue</Button>],
        })
      }

      if (introShown === "true") {
        navigate("SendModal", {
          screen,
          params,
        } as NavigatorScreenParams<SendStackParamList>)
      } else {
        showFirstIntro()
      }
    },
    [showBottomSheet, hideBottomSheet]
  )

  return openSendModal
}

export default useOpenSendModal
