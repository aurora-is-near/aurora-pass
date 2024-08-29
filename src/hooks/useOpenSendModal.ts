import AsyncStorage from "@react-native-async-storage/async-storage"
import { useCallback } from "react"
import { SEND_ASSETS_INTRO_SHOWN } from "../utils/constants"
import { navigate } from "../utils/RootNavigation"
import { SendStackParamList } from "../components/Screens"

type Type = {
  screen?: Exclude<keyof SendStackParamList, "SendIntro">
  params?: SendStackParamList[Exclude<keyof SendStackParamList, "SendIntro">]
}

const useOpenSendModal = () => {
  const openSendModal = useCallback(
    async ({ screen = "ChooseToken", params }: Type) => {
      const introShown = await AsyncStorage.getItem(SEND_ASSETS_INTRO_SHOWN)

      if (introShown !== "true") {
        navigate("SendModal", {
          screen: "SendIntro",
          params: {
            onComplete: () => {
              navigate("SendModal", {
                screen,
                params: params as any,
              })
            },
          },
        })
      } else {
        navigate("SendModal", {
          screen,
          params: params as any,
        })
      }
    },
    []
  )

  return openSendModal
}

export default useOpenSendModal
