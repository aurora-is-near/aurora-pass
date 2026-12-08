import { NavigationContainer as RnNavigationContainer } from "@react-navigation/native"
import { ReactNode, useCallback, useRef } from "react"
import { getAnalytics, logScreenView } from "@react-native-firebase/analytics"
import { navigationRef } from "../utils/RootNavigation"
import { useAppsFlyer } from "../hooks/useAppsFlyer"
import { useInternalLink } from "../hooks/useInternalLink"
import { linking } from "../linking"

type NavigationContainerProps = {
  children: ReactNode
}

export const NavigationContainer = ({ children }: NavigationContainerProps) => {
  const routeNameRef = useRef<string | undefined>(undefined)
  const { pendingDeepLinkValue } = useAppsFlyer(navigationRef)
  const { navigateToInternalLink } = useInternalLink()

  const onStateChange = useCallback(async () => {
    const previousRouteName = routeNameRef.current
    const currentRouteName = navigationRef.getCurrentRoute()?.name

    if (previousRouteName !== currentRouteName) {
      // Save the current route name for later comparison
      routeNameRef.current = currentRouteName

      // Log the screen view
      await logScreenView(getAnalytics(), { screen_name: currentRouteName })
    }
  }, [])

  const onReady = useCallback(() => {
    routeNameRef.current = navigationRef.getCurrentRoute()?.name

    if (pendingDeepLinkValue) {
      void navigateToInternalLink(pendingDeepLinkValue)

      return
    }
  }, [navigateToInternalLink, pendingDeepLinkValue])

  return (
    <RnNavigationContainer
      onReady={onReady}
      onStateChange={onStateChange}
      ref={navigationRef}
      linking={linking}
    >
      {children}
    </RnNavigationContainer>
  )
}
