import AsyncStorage from "@react-native-async-storage/async-storage"
import { useCallback } from "react"
import { RECEIVE_ASSETS_INTRO_SHOWN } from "../utils/constants"
import { navigate } from "../utils/RootNavigation"

const useOpenReceiveModal = () => {
  const openReceiveModal = useCallback(async () => {
    const introShown = await AsyncStorage.getItem(RECEIVE_ASSETS_INTRO_SHOWN)
    const screen = introShown !== "true" ? "ReceiveIntro" : "ReceiveAssets"

    navigate("ReceiveModal", { screen })
  }, [])

  return openReceiveModal
}

export default useOpenReceiveModal
