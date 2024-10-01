import { useCallback } from "react"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { StackActions } from "@react-navigation/native"
import { navigationRef } from "../../utils/RootNavigation"
import { RECEIVE_ASSETS_INTRO_SHOWN } from "../../utils/constants"
import ModalScreen from "../../components/ModalScreen"
import { Carousel } from "../../components/Carousel"

const ReceiveIntro = () => {
  const onContinueButtonPress = useCallback(async () => {
    await AsyncStorage.setItem(RECEIVE_ASSETS_INTRO_SHOWN, "true")
    navigationRef.dispatch(StackActions.replace("ReceiveAssets"))
  }, [])

  return (
    <ModalScreen className="flex-grow" dark>
      <Carousel
        continueButtonText="Continue"
        onContinueButtonPress={onContinueButtonPress}
        items={[
          {
            heading: "Receive assets",
            paragraph:
              "To receive digital assets either share your public address or your QR code.",
          },
          {
            heading: "Wallet restrictions",
            paragraph:
              "Remember that your wallet can only interact with the Aurora networks. If you need to receive assets, ensure that the other party selects the Aurora network when proceeding.",
          },
        ]}
      />
    </ModalScreen>
  )
}

export default ReceiveIntro
