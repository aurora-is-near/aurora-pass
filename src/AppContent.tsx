import { useCallback, useEffect, useState } from "react"
import { StatusBar } from "expo-status-bar"
import { NavigationState, useNavigationState } from "@react-navigation/native"
import Screens, { RootStackParamList } from "./components/Screens"
import { SplashScreen } from "./components/splash/SplashScreen"
import { Toast } from "./components/Toast"
import { navigate } from "./utils/RootNavigation"
import { useOnboardingRouteName } from "./hooks/useOnboardingRouteName"
import { useDeepLinkConnection } from "./hooks/useDeepLinkConnection"

const getActiveRouteName = (state: NavigationState): string | null => {
  if (!state?.routes || state.routes.length === 0) {
    return null
  }

  const route = state.routes[state.index]

  if (route.state) {
    return getActiveRouteName(route.state as NavigationState)
  }

  return route.name
}

/**
 * AppContent component.
 *
 * Responsible for establishing the initial route name and hiding the splash
 * screen once we are ready to present the app.
 */
const AppContent = () => {
  const [routeName, setRouteName] = useState<keyof RootStackParamList>()
  const { getOnboardingRouteName } = useOnboardingRouteName()
  const { deepLinkAppId } = useDeepLinkConnection()

  const activeScreen = useNavigationState((state) => getActiveRouteName(state))

  const getRouteName = useCallback(async (): Promise<
    keyof RootStackParamList | undefined
  > => {
    if (deepLinkAppId) {
      return
    }

    const onboardingRouteName = await getOnboardingRouteName()

    if (onboardingRouteName) {
      return onboardingRouteName
    }

    // Not ready yet
    if (onboardingRouteName === null) {
      return undefined
    }

    if (onboardingRouteName === undefined && !routeName) {
      return "HomeTabs"
    }
  }, [getOnboardingRouteName, routeName, deepLinkAppId])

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
      <StatusBar
        style={
          !!routeName ||
          (activeScreen && ["HomeTabs", "Wallet"].includes(activeScreen)) // Wallet screen requires a light status bar. On initialization, the name is `HomeTabs`, after navigation `Wallet`
            ? "light"
            : "dark"
        }
        translucent
      />
      <SplashScreen hide={!!routeName}>
        <Screens initialRouteName={routeName} />
        <Toast />
      </SplashScreen>
    </>
  )
}

export default AppContent
