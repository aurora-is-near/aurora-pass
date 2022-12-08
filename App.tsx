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
import { useEffect } from "react"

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

const allowsNotifications = async () => {
  const settings = await Notifications.getPermissionsAsync()
  return (
    settings.granted ||
    settings.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL
  )
}

const requestNotificationsPermission = async () => {
  await Notifications.requestPermissionsAsync({
    ios: {
      allowAlert: true,
      allowBadge: true,
      allowSound: true,
      allowAnnouncements: true,
    },
  })
}

const App = () => {
  useEffect(() => {
    ;(async () => {
      const notificationsGranted = await allowsNotifications()

      if (!notificationsGranted) requestNotificationsPermission()
    })()
  }, [])

  return (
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
}

export default App
