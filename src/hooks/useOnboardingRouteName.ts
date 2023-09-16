import { useCallback } from "react"
import * as LocalAuthentication from "expo-local-authentication"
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
    const [welcomeShownJson, securityLevel] = await Promise.all([
      AsyncStorage.getItem(WELCOME_SHOWN),
      LocalAuthentication.getEnrolledLevelAsync(),
    ])

    const welcomeShown = JSON.parse(welcomeShownJson ?? "false")
    const isUnsecureDevice =
      securityLevel === LocalAuthentication.SecurityLevel.NONE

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

    if (await hasValidWallet()) {
      return
    }

    if (isUnsecureDevice) {
      return "UnsecuredDevice"
    }

    return "CreateWallet"
  }, [isLoadingUserProfile, userProfile, hasValidWallet])

  return { getOnboardingRouteName }
}
