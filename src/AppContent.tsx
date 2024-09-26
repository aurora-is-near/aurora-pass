import { useEffect, useMemo } from "react"
import { StatusBar } from "expo-status-bar"
import { NavigationState, useNavigationState } from "@react-navigation/native"
import { Navigator } from "./navigation/Navigator"
import { SplashScreen } from "./components/splash/SplashScreen"
import { Toast } from "./components/Toast"
import { navigationRef } from "./utils/RootNavigation"
import { useInitialRouteName } from "./hooks/useInitialRouteName"

const getActiveRouteName = (state?: NavigationState): string | null => {
  if (!state?.routes || state.routes.length === 0) {
    return null
  }

  const route = state.routes[state.index]

  if (route.state) {
    return getActiveRouteName(route.state as NavigationState)
  }

  return route.name
}

const getActiveStackName = (state?: NavigationState): string | null => {
  const stacks = state?.routes.filter((route) => route.state?.type === "stack")
  const mostRecentStack = stacks?.[stacks.length - 1]

  if (!mostRecentStack) {
    return null
  }

  return mostRecentStack.name
}

/**
 * AppContent component.
 *
 * Responsible for establishing the initial route name and hiding the splash
 * screen once we are ready to present the app.
 */
const AppContent = () => {
  const [activeRouteName, activeStackName] = useNavigationState((state) => [
    getActiveRouteName(state),
    getActiveStackName(state),
  ])
  const { initialRouteName, isLoading: isLoadingInitialRouteName } =
    useInitialRouteName()

  const statusBarStyle = useMemo(() => {
    if (
      activeRouteName &&
      ["Welcome", "HomeTabs", "Wallet", "Onboarding"].includes(activeRouteName)
    ) {
      return "light"
    }

    return "dark"
  }, [activeRouteName])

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

    // Navigation to the home tabs from the wallet creation stack is handled
    // within the stack itself.
    if (
      activeStackName === "WalletCreation" &&
      initialRouteName === "HomeTabs"
    ) {
      return
    }

    navigationRef.navigate(initialRouteName)
  }, [initialRouteName, activeStackName])

  return (
    <>
      <StatusBar style={statusBarStyle} translucent />
      <SplashScreen hide={!isLoadingInitialRouteName}>
        <Navigator initialRouteName={initialRouteName} />
        <Toast />
      </SplashScreen>
    </>
  )
}

export default AppContent
