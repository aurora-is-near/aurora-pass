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
import * as Notifications from "expo-notifications"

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

const something = {
  canAskAgain: true,
  expires: "never",
  granted: false,
  ios: {
    alertStyle: 0,
    allowsAlert: null,
    allowsAnnouncements: null,
    allowsBadge: null,
    allowsCriticalAlerts: null,
    allowsDisplayInCarPlay: null,
    allowsDisplayInNotificationCenter: null,
    allowsDisplayOnLockScreen: null,
    allowsPreviews: 1,
    allowsSound: null,
    providesAppNotificationSettings: false,
    status: 0,
  },
  status: "undetermined",
}

const App = () => (
  <SafeAreaProvider>
    <NavigationContainer ref={navigationRef}>
      <UseAuthProvider>
        <UseWalletProvider>
          <UseWalletConnectProvider>
            <Screens />
          </UseWalletConnectProvider>
        </UseWalletProvider>
      </UseAuthProvider>
    </NavigationContainer>
  </SafeAreaProvider>
)

export default App
