import AsyncStorage from "@react-native-async-storage/async-storage"
import { useCallback } from "react"
import { NavigatorScreenParams, useNavigation } from "@react-navigation/native"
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
  const navigation = useNavigation()

  const openReceiveModal = useCallback(
    async (options?: Options) => {
      const { screen = "ReceiveAssets", params } = options || {}
      const introShown = await AsyncStorage.getItem(RECEIVE_ASSETS_INTRO_SHOWN)

      if (introShown !== "true") {
        navigate("ReceiveModal", {
          screen: "ReceiveIntro",
          params: {
            onComplete: () => {
              navigation?.goBack()
              navigate("ReceiveModal", {
                screen,
                params,
              } as NavigatorScreenParams<ReceiveStackParamList>)
            },
          },
        })
      } else {
        navigate("ReceiveModal", {
          screen,
          params,
        } as NavigatorScreenParams<ReceiveStackParamList>)
      }
    },
    [navigation]
  )

  return openReceiveModal
}

export default useOpenReceiveModal
