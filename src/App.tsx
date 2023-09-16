import "react-native-url-polyfill/auto"
import "@walletconnect/react-native-compat"
import "react-native-get-random-values"
import "@ethersproject/shims"
import { SafeAreaProvider } from "react-native-safe-area-context"
import * as Notifications from "expo-notifications"
import * as Device from "expo-device"
import {
  focusManager,
  onlineManager,
  QueryClient,
  QueryClientProvider,
} from "react-query"
import NetInfo from "@react-native-community/netinfo"
import {
  Alert,
  AppState,
  AppStateStatus,
  NativeEventSubscription,
  Platform,
} from "react-native"
import { useEffect } from "react"
import { linking } from "./linking"
import { UseWalletConnectProvider } from "./hooks/useWalletConnect"
import { UseWalletProvider } from "./hooks/useWallet"
import { UseBalancesProvider } from "./hooks/useBalances"
import { SessionProvider } from "./providers/SessionProvider"
import { logger } from "./logger"
import { NavigationContainer } from "./components/NavigationContainer"
import { IapProvider } from "./providers/IapProvider"
import { featureFlags } from "./feature-flags"
import { AlertModalProvider } from "./providers/AlertModalProvider"
import AppContent from "./AppContent"
import { DeepLinkConnectionProvider } from "./providers/DeepLinkConnectionProvider"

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

const onAppBlur = () => {
  focusManager.setFocused(false)
}

const onAppFocus = () => {
  focusManager.setFocused(true)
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

/**
 * App component.
 *
 * Includes global context providers and initial, static setup. This component
 * should not include anything that sets internal state and causes a re-render.
 * If you need such functionality it should probably be moved to the `AppContent`
 * component.
 */
const App = () => {
  useEffect(() => {
    const changeSubscription = AppState.addEventListener(
      "change",
      onAppStateChange
    )

    // On Android the `change` event is not fired.
    // Instead the `blur` and `focus` are.
    let blurSubscription: NativeEventSubscription
    let focusSubscription: NativeEventSubscription

    if (Platform.OS === "android") {
      blurSubscription = AppState.addEventListener("blur", onAppBlur)
      focusSubscription = AppState.addEventListener("focus", onAppFocus)
    }

    return () => {
      changeSubscription.remove()

      if (Platform.OS === "android") {
        blurSubscription.remove()
        focusSubscription.remove()
      }
    }
  }, [])

  useEffect(() => {
    void featureFlags.init()
  }, [])

  useEffect(() => {
    ;(async () => {
      if (await Device.isRootedExperimentalAsync()) {
        Alert.alert(
          "Jailbroken device",
          "This device appears to be jailbroken. There are implicit security implications " +
            "associated with running the app in such an environment. Proceed at your own risk."
        )
      }
    })()
  })

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <SessionProvider>
          <AlertModalProvider>
            <DeepLinkConnectionProvider>
              <NavigationContainer linking={linking}>
                <IapProvider>
                  <UseWalletProvider>
                    <UseBalancesProvider>
                      <UseWalletConnectProvider>
                        <AppContent />
                      </UseWalletConnectProvider>
                    </UseBalancesProvider>
                  </UseWalletProvider>
                </IapProvider>
              </NavigationContainer>
            </DeepLinkConnectionProvider>
          </AlertModalProvider>
        </SessionProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  )
}

export default App
