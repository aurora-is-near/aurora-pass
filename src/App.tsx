import "react-native-url-polyfill/auto"
import "@walletconnect/react-native-compat"
import "react-native-get-random-values"
import "@ethersproject/shims"
import { UseWalletConnectProvider } from "./hooks/useWalletConnect"
import Screens from "./components/Screens"
import { SafeAreaProvider } from "react-native-safe-area-context"
import { UseWalletProvider } from "./hooks/useWallet"
import { UseBalancesProvider } from "./hooks/useBalances"
import * as Notifications from "expo-notifications"
import * as LocalAuthentication from "expo-local-authentication"
import {
  QueryClient,
  QueryClientProvider,
  onlineManager,
  focusManager,
} from "react-query"
import NetInfo from "@react-native-community/netinfo"
import { Platform, AppState, AppStateStatus } from "react-native"
import { useEffect, useRef, useState } from "react"
import useStateRef from "./hooks/useStateRef"
import { StatusBar } from "expo-status-bar"
import { SessionProvider } from "./providers/Session/SessionProvider"
import { SplashScreen } from "./components/splash/SplashScreen"
import { logger } from "./logger"
import { Toast } from "./components/Toast"
import { NavigationContainer } from "./components/NavigationContainer"
import { useIapProducts } from "./hooks/useIapProducts"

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
  handleSuccess: () => console.log("success"),
  handleError: () => console.log("error"),
})

const App = () => {
  const appState = useRef(AppState.currentState)
  const [unlocked, setUnlocked, unlockedRef] = useStateRef(false)
  const [isAppReady, setAppReady] = useState(false);
  const { products, isLoading: isLoadingIapProducts } = useIapProducts();

  const unlock = async () => {
    if (unlockedRef.current) return

    let success
    try {
      ;({ success } = await LocalAuthentication.authenticateAsync())
    } catch (err) {
      logger.error(err)

      // Local authentication doesn't seem to work on the Android simulator, so
      // for now carry on anyway if in dev mode.
      if (__DEV__) {
        setUnlocked(true)
      }
    }

    if (success) setUnlocked(true)
  }

  useEffect(() => {
    const subscription = AppState.addEventListener("change", onAppStateChange)
    return () => subscription.remove()
  }, [])

  useEffect(() => {
    if (unlockedRef.current) return

    unlock()
  }, [])

  useEffect(() => {
    if (!unlocked || isLoadingIapProducts) {
      return;
    }

    setAppReady(true);
  }, [isLoadingIapProducts]);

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
  }, [])

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <SessionProvider>
          <NavigationContainer>
            <UseWalletProvider>
              <UseBalancesProvider>
                <UseWalletConnectProvider unlocked={unlocked}>
                  <SplashScreen hide={unlocked}>
                    <StatusBar hidden={!unlocked} style="dark" />
                    <Screens />
                    <Toast />
                  </SplashScreen>
                </UseWalletConnectProvider>
              </UseBalancesProvider>
            </UseWalletProvider>
          </NavigationContainer>
        </SessionProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  )
}

export default App
