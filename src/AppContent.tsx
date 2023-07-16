import { Alert, AppState } from "react-native"
import { useCallback, useEffect, useRef, useState } from "react"
import { StatusBar } from "expo-status-bar"
import { LocalAuthenticationResult } from "expo-local-authentication"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { useRoute } from "@react-navigation/native"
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
import { navigate } from "./utils/RootNavigation"

const LOGIN_ROUTES: (keyof RootStackParamList)[] = ["Login", "EmailSent"]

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
  const route = useRoute()
  const { hasValidWallet } = useWallet()
  const { authenticate } = useLocalAuthentication()
  const [routeName, setRouteName] = useState<keyof RootStackParamList>()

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

  const getRouteName = useCallback(async (): Promise<
    keyof RootStackParamList | undefined
  > => {
    const welcomeShown = JSON.parse(
      (await AsyncStorage.getItem(WELCOME_SHOWN)) ?? "false"
    )

    // Not ready yet
    if (!unlocked || isInitialSessionLoading || isLoadingUserProfile) {
      return
    }

    if (!welcomeShown) {
      return "Welcome"
    }

    // Navigate to the login screen, unless we are already on it or the email
    // sent screen.
    if (!userProfile) {
      return LOGIN_ROUTES.includes(route.name as keyof RootStackParamList)
        ? undefined
        : "Login"
    }

    if (!(await hasValidWallet())) {
      return "CreateWallet"
    }

    if (!routeName) {
      return "Wallet"
    }
  }, [
    unlocked,
    isInitialSessionLoading,
    isLoadingUserProfile,
    userProfile,
    hasValidWallet,
    routeName,
    route.name,
  ])

  const updateRoute = useCallback(async () => {
    const newRouteName = await getRouteName()

    if (!newRouteName) {
      return
    }

    if (!routeName) {
      setRouteName(newRouteName)

      return
    }

    navigate(newRouteName)
  }, [getRouteName, routeName])

  useEffect(() => {
    unlock()
  }, [unlock])

  useEffect(() => {
    void updateRoute()
  }, [updateRoute])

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
    <>
      <StatusBar style={routeName ? "dark" : "light"} translucent />
      <SplashScreen hide={!!routeName}>
        <Screens initialRouteName={routeName} />
        <Toast />
      </SplashScreen>
    </>
  )
}

export default AppContent
