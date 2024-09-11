import AsyncStorage from "@react-native-async-storage/async-storage"
import { useCallback } from "react"
import { RECEIVE_ASSETS_INTRO_SHOWN } from "../utils/constants"
import { navigate } from "../utils/RootNavigation"
import { ReceiveStackParamList } from "../components/Screens"

type Options = {
  screen?: Exclude<keyof ReceiveStackParamList, "ReceiveIntro">
  params?: ReceiveStackParamList[Exclude<
    keyof ReceiveStackParamList,
    "ReceiveIntro"
  >]
}

const useOpenReceiveModal = () => {
  const openReceiveModal = useCallback(async (options?: Options) => {
    const { screen = "ReceiveAssets", params } = options || {}
    const introShown = await AsyncStorage.getItem(RECEIVE_ASSETS_INTRO_SHOWN)

    if (introShown !== "true") {
      navigate("ReceiveModal", {
        screen: "ReceiveIntro",
        params: {
          onComplete: () => {
            navigate("ReceiveModal", {
              screen,
              params: params as any,
            })
          },
        },
      })
    } else {
      navigate("ReceiveModal", {
        screen,
        params: params as any,
      })
    }
  }, [])

  return openReceiveModal
}

export default useOpenReceiveModal
