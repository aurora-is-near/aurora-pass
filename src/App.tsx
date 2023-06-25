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
import { AppState, AppStateStatus, Platform } from "react-native"
import { useCallback, useEffect, useRef, useState } from "react"
import { StatusBar } from "expo-status-bar"
import { LocalAuthenticationResult } from "expo-local-authentication"
import { UseWalletConnectProvider } from "./hooks/useWalletConnect"
import Screens from "./components/Screens"
import { UseWalletProvider } from "./hooks/useWallet"
import { UseBalancesProvider } from "./hooks/useBalances"
import useStateRef from "./hooks/useStateRef"
import { SessionProvider } from "./providers/SessionProvider"
import { SplashScreen } from "./components/splash/SplashScreen"
import { logger } from "./logger"
import { Toast } from "./components/Toast"
import { NavigationContainer } from "./components/NavigationContainer"
import { useIapProducts } from "./hooks/useIapProducts"
import { IapProvider } from "./providers/IapProvider"
import { featureFlags } from "./feature-flags"
import { useLocalAuthentication } from "./hooks/useLocalAuthentication"
import {
  AlertModalProvider,
  useAlertModal,
} from "./providers/AlertModalProvider"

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
  const [shouldAuthenticate, setShouldAuthenticate] = useState(true)
  const [unlocked, setUnlocked, unlockedRef] = useStateRef(false)
  const { iapProducts } = useIapProducts()
  const { authenticate } = useLocalAuthentication()
  const { showAlertModal } = useAlertModal()

  const showUnlockAlertModal = useCallback(() => {
    showAlertModal(
      "Authentication Required",
      "For security purposes this app requires you to enter your device's password or use biometric authentication",
      [
        {
          text: "OK",
          onPress: () => {
            setShouldAuthenticate(true)
          },
        },
      ]
    )
  }, [showAlertModal])

  const unlock = useCallback(async () => {
    setShouldAuthenticate(false)

    if (unlockedRef.current) {
      return
    }

    let res: LocalAuthenticationResult

    try {
      res = await authenticate()
    } catch (err) {
      logger.error(err)

      // Local authentication doesn't seem to work on the Android simulator, so
      // for now carry on anyway if in dev mode.
      if (__DEV__) {
        setUnlocked(true)
      }

      return
    }

    // As above, don't lock ourselves out if the auth library does not throw but
    // returns an error in dev mode.
    if (res.success || (res.error && __DEV__)) {
      setUnlocked(true)
    } else {
      showUnlockAlertModal()
    }
  }, [authenticate, setUnlocked, unlockedRef, showUnlockAlertModal])

  useEffect(() => {
    const subscription = AppState.addEventListener("change", onAppStateChange)

    return () => subscription.remove()
  }, [])

  useEffect(() => {
    void featureFlags.init()
  }, [])

  useEffect(() => {
    if (shouldAuthenticate) {
      unlock()
    }
  }, [unlock, shouldAuthenticate])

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
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <SessionProvider>
          <AlertModalProvider>
            <NavigationContainer>
              <IapProvider enabled={unlocked} iapProducts={iapProducts}>
                <UseWalletProvider>
                  <UseBalancesProvider>
                    <UseWalletConnectProvider unlocked={unlocked}>
                      <SplashScreen hide={unlocked}>
                        {/* eslint-disable-next-line react/style-prop-object */}
                        <StatusBar hidden={!unlocked} style="dark" />
                        <Screens />
                        <Toast />
                      </SplashScreen>
                    </UseWalletConnectProvider>
                  </UseBalancesProvider>
                </UseWalletProvider>
              </IapProvider>
            </NavigationContainer>
          </AlertModalProvider>
        </SessionProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  )
}

export default App
