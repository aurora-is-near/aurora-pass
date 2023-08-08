import { useCallback, useEffect, useState } from "react"
import { StatusBar } from "expo-status-bar"
import AsyncStorage from "@react-native-async-storage/async-storage"
import Screens, { RootStackParamList } from "./components/Screens"
import { SplashScreen } from "./components/splash/SplashScreen"
import { Toast } from "./components/Toast"
import { WELCOME_SHOWN } from "./utils/constants"
import { useUserProfile } from "./hooks/useUserProfile"
import useWallet from "./hooks/useWallet"
import { useSession } from "./providers/SessionProvider"
import { navigate } from "./utils/RootNavigation"

/**
 * AppContent component.
 *
 * Responsible for establishing the initial route name and hiding the splash
 * screen once we are ready to present the app.
 */
const AppContent = () => {
  const { isLoadingUserProfile, userProfile } = useUserProfile()
  const { isInitialSessionLoading } = useSession()
  const { hasValidWallet } = useWallet()
  const [routeName, setRouteName] = useState<keyof RootStackParamList>()

  const getRouteName = useCallback(async (): Promise<
    keyof RootStackParamList | undefined
  > => {
    const welcomeShown = JSON.parse(
      (await AsyncStorage.getItem(WELCOME_SHOWN)) ?? "false"
    )

    // Not ready yet
    if (isInitialSessionLoading || isLoadingUserProfile) {
      return
    }

    if (!welcomeShown) {
      return "Welcome"
    }

    if (!userProfile) {
      return "Login"
    }

    if (!(await hasValidWallet())) {
      return "CreateWallet"
    }

    if (!routeName) {
      return "Wallet"
    }
  }, [
    isInitialSessionLoading,
    isLoadingUserProfile,
    userProfile,
    hasValidWallet,
    routeName,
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
    void updateRoute()
  }, [updateRoute])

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
