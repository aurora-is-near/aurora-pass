import AsyncStorage from "@react-native-async-storage/async-storage"
import { useCallback } from "react"
import { NavigatorScreenParams } from "@react-navigation/native"
import { SEND_ASSETS_INTRO_SHOWN } from "../utils/constants"
import { navigate } from "../utils/RootNavigation"
import { SendStackParamList } from "../components/Screens"

type Options = {
  screen?: Exclude<keyof SendStackParamList, "SendIntro">
  params?: SendStackParamList[Exclude<keyof SendStackParamList, "SendIntro">]
}

const useOpenSendModal = () => {
  const openSendModal = useCallback(async (options?: Options) => {
    const { screen = "ChooseToken", params } = options || {}
    const introShown = await AsyncStorage.getItem(SEND_ASSETS_INTRO_SHOWN)

    if (introShown !== "true") {
      navigate("SendModal", {
        screen: "SendIntro",
        params: {
          onComplete: () => {
            navigate("SendModal", {
              screen,
              params,
            } as NavigatorScreenParams<SendStackParamList>)
          },
        },
      })
    } else {
      navigate("SendModal", {
        screen,
        params,
      } as NavigatorScreenParams<SendStackParamList>)
    }
  }, [])

  return openSendModal
}

export default useOpenSendModal
