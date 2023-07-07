import "react-native-url-polyfill/auto"
import "@walletconnect/react-native-compat"
import "react-native-get-random-values"
import "@ethersproject/shims"
import { SafeAreaProvider } from "react-native-safe-area-context"
import * as Notifications from "expo-notifications"
import {
  focusManager,
  onlineManager,
  QueryClient,
  QueryClientProvider,
} from "react-query"
import NetInfo from "@react-native-community/netinfo"
import { Alert, AppState, AppStateStatus, Platform } from "react-native"
import { useCallback, useEffect, useRef, useState } from "react"
import { StatusBar } from "expo-status-bar"
import { LocalAuthenticationResult } from "expo-local-authentication"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { UseWalletConnectProvider } from "./hooks/useWalletConnect"
import Screens, { RootStackParamList } from "./components/Screens"
import { UseWalletProvider } from "./hooks/useWallet"
import { UseBalancesProvider } from "./hooks/useBalances"
import useStateRef from "./hooks/useStateRef"
import { SessionProvider } from "./providers/SessionProvider"
import { SplashScreen } from "./components/splash/SplashScreen"
import { logger } from "./logger"
import { Toast } from "./components/Toast"
import { NavigationContainer } from "./components/NavigationContainer"
import { IapProvider } from "./providers/IapProvider"
import { featureFlags } from "./feature-flags"
import { useLocalAuthentication } from "./hooks/useLocalAuthentication"
import { AlertModalProvider } from "./providers/AlertModalProvider"
import { WELCOME_SHOWN } from "./utils/constants"

const queryClient = new QueryClient()

onlineManager.setEventListener((setOnline) => {
  return NetInfo.addEventListener((state) => {
    setOnline(state.isConnected ?? false)
  })
})

const onAppStateChange = (status: AppStateStatus) => {
  if (Platform.OS !== "web") {
    focusManager.setFocused(status === "active")
  }
}

Notifications.setNotificationHandler({
  handleNotification: async () => {
    return {
      shouldShowAlert: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }
  },
  handleSuccess: () => logger.log("success"),
  handleError: () => logger.log("error"),
})

const App = () => {
  const appState = useRef(AppState.currentState)
  const [unlocked, setUnlocked, unlockedRef] = useStateRef(false)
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

  useEffect(() => {
    const subscription = AppState.addEventListener("change", onAppStateChange)

    return () => subscription.remove()
  }, [])

  useEffect(() => {
    void featureFlags.init()
  }, [])

  useEffect(() => {
    unlock()
  }, [unlock])

  useEffect(() => {
    ;(async () => {
      const welcomeShown = JSON.parse(
        (await AsyncStorage.getItem(WELCOME_SHOWN)) ?? "false"
      )

      if (!welcomeShown) {
        setInitialRouteName("Welcome")
      }
    })()
  }, [])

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

  // By keeping the `SplashScreen` at the top of the tree nothing within it
  // will be rendered until unlocked.
  return (
    <SplashScreen hide={unlocked}>
      {/* eslint-disable-next-line react/style-prop-object */}
      <StatusBar hidden={!unlocked} style="dark" />
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <SessionProvider>
            <AlertModalProvider>
              <NavigationContainer>
                <IapProvider>
                  <UseWalletProvider>
                    <UseBalancesProvider>
                      <UseWalletConnectProvider>
                        <Screens initialRouteName={initialRouteName} />
                        <Toast />
                      </UseWalletConnectProvider>
                    </UseBalancesProvider>
                  </UseWalletProvider>
                </IapProvider>
              </NavigationContainer>
            </AlertModalProvider>
          </SessionProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </SplashScreen>
  )
}

export default App
