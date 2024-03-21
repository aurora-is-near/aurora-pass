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

  // Returns `null` for loading, a route name if any part of onboarding is not done, and `undefined` if onboarding is complete
  const getOnboardingRouteName = useCallback(async (): Promise<
    keyof RootStackParamList | undefined | null
  > => {
    if (isLoadingUserProfile) {
      return null
    }

    const [welcomeShownJson, securityLevel, validWallet] = await Promise.all([
      AsyncStorage.getItem(WELCOME_SHOWN),
      LocalAuthentication.getEnrolledLevelAsync(),
      hasValidWallet(),
    ])

    const welcomeShown = JSON.parse(welcomeShownJson ?? "false")
    const isUnsecureDevice =
      securityLevel === LocalAuthentication.SecurityLevel.NONE

    if (!welcomeShown) {
      return "Welcome"
    }

    if (!userProfile) {
      return "Login"
    }

    if (isUnsecureDevice) {
      return "UnsecuredDevice"
    }

    if (!validWallet) {
      return "CreateWallet"
    }
  }, [isLoadingUserProfile, userProfile, hasValidWallet])

  return { getOnboardingRouteName }
}
