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
    keyof RootStackParamList | undefined | null
  > => {
    const [welcomeShownJson, securityLevel, validWallet] = await Promise.all([
      AsyncStorage.getItem(WELCOME_SHOWN),
      LocalAuthentication.getEnrolledLevelAsync(),
      hasValidWallet(),
    ])

    const welcomeShown = JSON.parse(welcomeShownJson ?? "false")
    const isUnsecureDevice =
      securityLevel === LocalAuthentication.SecurityLevel.NONE

    // Not ready yet
    if (isLoadingUserProfile) {
      return null
    }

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
