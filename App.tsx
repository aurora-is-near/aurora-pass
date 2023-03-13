import "@walletconnect/react-native-compat"
import "react-native-get-random-values"
import "@ethersproject/shims"
import { NavigationContainer } from "@react-navigation/native"
import { UseWalletConnectProvider } from "./hooks/useWalletConnect"
import { navigationRef } from "./utils/RootNavigation"
import Screens from "./components/Screens"
import { UseAuthProvider } from "./hooks/useAuth"
import { SafeAreaProvider } from "react-native-safe-area-context"
import { UseWalletProvider } from "./hooks/useWallet"
import { UseBalancesProvider } from "./hooks/useBalances"
import * as Notifications from "expo-notifications"
import {
  QueryClient,
  QueryClientProvider,
  onlineManager,
  focusManager,
} from "react-query"
import NetInfo from "@react-native-community/netinfo"
import { Platform, AppState, AppStateStatus } from "react-native"
import { useEffect } from "react"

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
  useEffect(() => {
    const subscription = AppState.addEventListener("change", onAppStateChange)
    return () => subscription.remove()
  }, [])

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <NavigationContainer ref={navigationRef}>
          <UseAuthProvider>
            <UseWalletProvider>
              <UseBalancesProvider>
                <UseWalletConnectProvider>
                  <Screens />
                </UseWalletConnectProvider>
              </UseBalancesProvider>
            </UseWalletProvider>
          </UseAuthProvider>
        </NavigationContainer>
      </QueryClientProvider>
    </SafeAreaProvider>
  )
}

export default App
