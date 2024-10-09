import { useEffect, useMemo } from "react"
import { StatusBar } from "expo-status-bar"
import { NavigationState, useNavigationState } from "@react-navigation/native"
import { SplashScreen } from "./components/splash/SplashScreen"
import { Toast } from "./components/Toast"
import { navigationRef } from "./utils/RootNavigation"
import { useInitialStackName } from "./hooks/useInitialStackName"
import { Navigator } from "./navigation/Navigator"

const getActiveRouteName = (state?: NavigationState): string | null => {
  if (!state?.routes || state.routes.length === 0) {
    return null
  }

  const route = state.routes[state.index]

  if (!route) {
    return null
  }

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
  const activeRouteName = useNavigationState(getActiveRouteName)
  const { initialStackName, isLoading: isLoadingInitialStackName } =
    useInitialStackName()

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

    const activeStackName = getActiveStackName(navigationRef.getState())

    // If there is no active stack name then the `initialRouteName` will be used.
    if (!activeStackName) {
      return
    }

    // Navigation to the home tabs from the wallet creation stack is handled
    // within the stack itself.
    if (
      activeStackName === "WalletCreation" &&
      initialStackName === "HomeTabs"
    ) {
      return
    }

    // If we're already on the initial stack there's no need to navigate.
    if (activeStackName === initialStackName) {
      return
    }

    // Reset the navigation state with the initial route as the first route.
    // This prevents the user from being able to navigate back to the previous
    // stack. Also, when the user logs out, the first screen of the relevant
    // stack will be displayed.
    navigationRef.reset({
      index: 0,
      routes: [{ name: initialStackName }],
    })
  }, [initialStackName])

  return (
    <>
      <StatusBar style={statusBarStyle} translucent />
      <SplashScreen hide={!isLoadingInitialStackName}>
        {!isLoadingInitialStackName && (
          <Navigator initialRouteName={initialStackName} />
        )}
        <Toast />
      </SplashScreen>
    </>
  )
}

export default AppContent
