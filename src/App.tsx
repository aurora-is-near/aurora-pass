import "react-native-url-polyfill/auto"
import "@walletconnect/react-native-compat"
import "react-native-get-random-values"
import "@ethersproject/shims"
import "../global.css"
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
import { Alert } from "react-native"
import { useEffect } from "react"
import { GestureHandlerRootView } from "react-native-gesture-handler"
import { KeyboardProvider } from "react-native-keyboard-controller"
import { UseWalletConnectProvider } from "./hooks/useWalletConnect"
import { UseBalancesProvider } from "./hooks/useBalances"
import { SessionProvider } from "./providers/SessionProvider"
import { logger } from "./logger"
import { NavigationContainer } from "./components/NavigationContainer"
import { IapProvider } from "./providers/IapProvider"
import { featureFlags } from "./feature-flags"
import { AlertModalProvider } from "./providers/AlertModalProvider"
import AppContent from "./AppContent"
import { DeepLinkConnectionProvider } from "./providers/DeepLinkConnectionProvider"
import { useAppVisibilityListener } from "./hooks/useAppVisibilityListener"
import { PairingProviderProvider } from "./providers/PairingProvider"
import { useInAppUpdates } from "./hooks/useInAppUpdates"
import { LocalAuthProvider } from "./providers/LocalAuthProvider"
import { BottomSheetProvider } from "./providers/BottomSheetProvider"
import MixpanelProvider from "./providers/MixpanelProvider"
import { WalletProvider } from "./providers/WalletProvider"

const queryClient = new QueryClient()

onlineManager.setEventListener((setOnline) => {
  return NetInfo.addEventListener((state) => {
    setOnline(state.isConnected ?? false)
  })
})

Notifications.setNotificationHandler({
  handleNotification: async () => {
    return {
      shouldShowBanner: true,
      shouldShowList: true,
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
  const { promptToUpdate } = useInAppUpdates()

  useAppVisibilityListener((isVisible) => {
    focusManager.setFocused(isVisible)
  })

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

  useEffect(() => {
    void promptToUpdate()
  }, [promptToUpdate])

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <SessionProvider>
          <AlertModalProvider>
            <LocalAuthProvider>
              <DeepLinkConnectionProvider>
                <PairingProviderProvider>
                  <NavigationContainer>
                    <MixpanelProvider>
                      <IapProvider>
                        <WalletProvider>
                          <UseBalancesProvider>
                            <GestureHandlerRootView style={{ flex: 1 }}>
                              <BottomSheetProvider>
                                <UseWalletConnectProvider>
                                  <KeyboardProvider>
                                    <AppContent />
                                  </KeyboardProvider>
                                </UseWalletConnectProvider>
                              </BottomSheetProvider>
                            </GestureHandlerRootView>
                          </UseBalancesProvider>
                        </WalletProvider>
                      </IapProvider>
                    </MixpanelProvider>
                  </NavigationContainer>
                </PairingProviderProvider>
              </DeepLinkConnectionProvider>
            </LocalAuthProvider>
          </AlertModalProvider>
        </SessionProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  )
}

export default App
