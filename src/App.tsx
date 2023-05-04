import "react-native-url-polyfill/auto"
import "@walletconnect/react-native-compat"
import "react-native-get-random-values"
import "@ethersproject/shims"
import { NavigationContainer } from "@react-navigation/native"
import { UseWalletConnectProvider } from "./hooks/useWalletConnect"
import { navigationRef } from "./utils/RootNavigation"
import Screens from "./components/Screens"
import { SafeAreaProvider } from "react-native-safe-area-context"
import { UseWalletProvider } from "./hooks/useWallet"
import { UseBalancesProvider } from "./hooks/useBalances"
import * as Linking from 'expo-linking';
import * as Notifications from "expo-notifications"
import * as LocalAuthentication from "expo-local-authentication"
import {
  QueryClient,
  QueryClientProvider,
  onlineManager,
  focusManager,
} from "react-query"
import NetInfo from "@react-native-community/netinfo"
import { Platform, AppState, AppStateStatus, Alert } from "react-native"
import { useEffect, useRef } from "react"
import useStateRef from "./hooks/useStateRef"
import { StatusBar } from "expo-status-bar"
import { SessionProvider } from "./providers/Session/SessionProvider"
import { supabase } from "./supabase"
import { SplashScreen } from "./components/splash/SplashScreen"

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

const handleAuthCallback = async () => {
  async (event: Linking.EventType) => {
    const hashParams = new URLSearchParams(event.url.split('#')[1]);
    const accessToken = hashParams.get('access_token');
    const refreshToken = hashParams.get('refresh_token');
    const authType = hashParams.get('type');
    const error = hashParams.get('error');
    const errorDescription = hashParams.get('error_description');

    if (error && errorDescription) {
      Alert.alert(errorDescription);
    }

    // Only magic links are handled in this way. Social Oauth goes through a
    // different flow.
    if (authType !== 'magiclink') {
      return;
    }

    if (accessToken && refreshToken) {
      await supabase.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken,
      })
    }
  }
}

const App = () => {
  const appState = useRef(AppState.currentState)
  const [unlocked, setUnlocked, unlockedRef] = useStateRef(false)

  const unlock = async () => {
    if (unlockedRef.current) return

    let success;
    setUnlocked(true)
    try {
      ({ success } = await LocalAuthentication.authenticateAsync())
    } catch (err) {
      console.error(err);

      // Local authentication doesn't seem to work on the Android simulator, so
      // for now carry on anyway if in dev mode.
      if (__DEV__) {
        setUnlocked(true);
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
    Linking.addEventListener('url', handleAuthCallback);
  }, []);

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
          <NavigationContainer ref={navigationRef}>
            <UseWalletProvider>
              <UseBalancesProvider>
                <UseWalletConnectProvider unlocked={unlocked}>
                  <SplashScreen hide={unlocked}>
                    <StatusBar hidden={!unlocked} style="dark" />
                    <NavigationContainer ref={navigationRef}>
                      <Screens />
                    </NavigationContainer>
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
