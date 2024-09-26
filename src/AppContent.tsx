import { useEffect, useMemo } from "react"
import { StatusBar } from "expo-status-bar"
import { NavigationState, useNavigationState } from "@react-navigation/native"
import Screens from "./components/Screens"
import { SplashScreen } from "./components/splash/SplashScreen"
import { Toast } from "./components/Toast"
import { navigationRef } from "./utils/RootNavigation"
import { useInitialRouteName } from "./hooks/useInitialRouteName"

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
  const activeScreen = useNavigationState((state) => getActiveRouteName(state))
  const { initialRouteName, isLoading: isLoadingInitialRouteName } =
    useInitialRouteName()

  const statusBarStyle = useMemo(() => {
    if (
      activeScreen &&
      ["Welcome", "HomeTabs", "Wallet", "Onboarding"].includes(activeScreen)
    ) {
      return "light"
    }
    return "dark"
  }, [activeScreen])

  // If the navigation stack has already been mounted and the initial route
  // changes (e.g. due to a user logging out), navigate to the new initial
  // route.
  useEffect(() => {
    if (!navigationRef.isReady()) {
      return
    }

    // If there is no current state then the `initialRouteName` will be used.
    if (!navigationRef.getRootState()) {
      return
    }

    const { name: rootRouteName } = navigationRef.getRootState().routes[0] ?? {}

    // If the initial route name changes we navigate to it, unless we are within
    // the wallet creation stack and navigating to the home tabs. That is
    // handled within the wallet creation stack itself.
    const shouldNavigate =
      initialRouteName !== "HomeTabs" || rootRouteName === "Onboarding"

    if (shouldNavigate) {
      navigationRef.navigate(initialRouteName)
    }
  }, [initialRouteName])

  return (
    <>
      <StatusBar style={statusBarStyle} translucent />
      <SplashScreen hide={!isLoadingInitialRouteName}>
        <Screens initialRouteName={initialRouteName} />
        <Toast />
      </SplashScreen>
    </>
  )
}

export default AppContent
