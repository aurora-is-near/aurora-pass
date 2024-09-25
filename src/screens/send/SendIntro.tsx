import { Text } from "react-native"
import { useCallback } from "react"
import * as Linking from "expo-linking"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { StackActions } from "@react-navigation/native"
import { NativeStackScreenProps } from "@react-navigation/native-stack"
import { SEND_ASSETS_INTRO_SHOWN } from "../../utils/constants"
import { navigationRef } from "../../utils/RootNavigation"
import ModalScreen from "../../components/ModalScreen"
import { Carousel } from "../../components/Carousel"
import { SendStackParamList } from "../../components/Screens"

type Props = NativeStackScreenProps<SendStackParamList, "SendIntro">

const SendIntro = ({ route }: Props) => {
  const onContinueButtonPress = useCallback(async () => {
    await AsyncStorage.setItem(SEND_ASSETS_INTRO_SHOWN, "true")

    if (route.params?.onComplete) {
      route.params.onComplete()

      return
    }

    navigationRef.dispatch(
      StackActions.replace("SendModal", { screen: "ChooseToken" })
    )
  }, [route.params])

  return (
    <ModalScreen className="flex-grow" dark>
      <Carousel
        continueButtonText="Continue"
        onContinueButtonPress={onContinueButtonPress}
        items={[
          {
            heading: "Send assets",
            paragraph:
              "To send assets to a wallet, scan the destination wallet QR code with your app.",
          },
          {
            heading: "Wallet restrictions",
            paragraph: (
              <Text>
                If you need to send assets from another chain, you can use the{" "}
                <Text
                  className="text-white underline"
                  onPress={() => Linking.openURL("https://rainbowbridge.app/")}
                >
                  Rainbow Bridge
                </Text>
                .
              </Text>
            ),
          },
        ]}
      />
    </ModalScreen>
  )
}

export default SendIntro
