import { useCallback } from "react"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { useUserProfile } from "./useUserProfile"
import useWallet from "./useWallet"
import { WELCOME_SHOWN } from "../utils/constants"
import { RootStackParamList } from "../components/Screens"

export const useOnboardingRouteName = () => {
  const { isLoadingUserProfile, userProfile } = useUserProfile()
  const { hasValidWallet } = useWallet()

  const getOnboardingRouteName = useCallback(async (): Promise<
    keyof RootStackParamList | undefined
  > => {
    const welcomeShown = JSON.parse(
      (await AsyncStorage.getItem(WELCOME_SHOWN)) ?? "false"
    )

    // Not ready yet
    if (isLoadingUserProfile) {
      return
    }

    if (!welcomeShown) {
      return "Welcome"
    }

    if (!userProfile) {
      return "Login"
    }

    if (!(await hasValidWallet())) {
      return "CreateWallet"
    }
  }, [isLoadingUserProfile, userProfile, hasValidWallet])

  return { getOnboardingRouteName }
}
