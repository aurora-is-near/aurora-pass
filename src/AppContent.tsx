import { Alert, AppState } from "react-native"
import { useCallback, useEffect, useRef, useState } from "react"
import { StatusBar } from "expo-status-bar"
import { LocalAuthenticationResult } from "expo-local-authentication"
import AsyncStorage from "@react-native-async-storage/async-storage"
import Screens, { RootStackParamList } from "./components/Screens"
import useStateRef from "./hooks/useStateRef"
import { SplashScreen } from "./components/splash/SplashScreen"
import { logger } from "./logger"
import { Toast } from "./components/Toast"
import { useLocalAuthentication } from "./hooks/useLocalAuthentication"
import { WELCOME_SHOWN } from "./utils/constants"
import { useUserProfile } from "./hooks/useUserProfile"
import useWallet from "./hooks/useWallet"
import { useSession } from "./providers/SessionProvider"

/**
 * AppContent component.
 *
 * Responsible for establishing the initial route name and hiding the splash
 * screen once we are ready to present the app.
 */
const AppContent = () => {
  const appState = useRef(AppState.currentState)
  const [unlocked, setUnlocked, unlockedRef] = useStateRef(false)
  const { isLoadingUserProfile, userProfile } = useUserProfile()
  const { isInitialSessionLoading } = useSession()
  const { walletAddress } = useWallet()
  const { authenticate } = useLocalAuthentication()
  const [initialRouteName, setInitialRouteName] =
    useState<keyof RootStackParamList>()

  const unlock = useCallback(async () => {
    if (unlockedRef.current) {
      return
    }

    let res: LocalAuthenticationResult | null = null

    try {
      res = await authenticate({
        promptMessage: "Please authenticate in order to use Aurora Pass",
      })
    } catch (err) {
      logger.error(err)
    }

    // Local authentication doesn't seem to work on the Android simulator, so
    // for now carry on anyway if in dev mode.
    if (res?.success || __DEV__) {
      setUnlocked(true)

      return
    }

    Alert.alert(
      "Authentication Required",
      "For security purposes this app requires you to enter your device's password or use biometric authentication",
      [
        {
          text: "Unlock",
          onPress: unlock,
        },
      ]
    )
  }, [authenticate, setUnlocked, unlockedRef])

  const setRouteName = useCallback(async () => {
    const welcomeShown = JSON.parse(
      (await AsyncStorage.getItem(WELCOME_SHOWN)) ?? "false"
    )

    // Initial route name alrady set and splash screen hidden
    if (initialRouteName) {
      return
    }

    // Not ready yet
    if (!unlocked || isInitialSessionLoading || isLoadingUserProfile) {
      return
    }

    if (!welcomeShown) {
      setInitialRouteName("Welcome")

      return
    }

    if (!userProfile) {
      setInitialRouteName("Login")

      return
    }

    if (!walletAddress) {
      setInitialRouteName("CreateWallet")

      return
    }

    setInitialRouteName("Wallet")
  }, [
    initialRouteName,
    isLoadingUserProfile,
    unlocked,
    userProfile,
    walletAddress,
    isInitialSessionLoading,
  ])

  useEffect(() => {
    unlock()
  }, [unlock])

  useEffect(() => {
    void setRouteName()
  }, [setRouteName])

  useEffect(() => {
    const subscription = AppState.addEventListener(
      "change",
      async (nextAppState) => {
        if (nextAppState === "background") {
          // Lock the app when it goes to the background
          setUnlocked(false)
        }

        if (
          appState.current.match(/inactive|background/) &&
          nextAppState === "active" &&
          !unlockedRef.current
        ) {
          await unlock()
        }

        appState.current = nextAppState
      }
    )

    return () => subscription.remove()
  }, [setUnlocked, unlock, unlockedRef])

  return (
    <SplashScreen hide={!!initialRouteName}>
      {/* eslint-disable-next-line react/style-prop-object */}
      <StatusBar hidden={!!initialRouteName} style="dark" />
      <Screens initialRouteName={initialRouteName} />
      <Toast />
    </SplashScreen>
  )
}

export default AppContent
