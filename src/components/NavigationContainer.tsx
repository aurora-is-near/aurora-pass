import {
  LinkingOptions,
  NavigationContainer as RnNavigationContainer,
} from "@react-navigation/native"
import { ReactNode, useCallback, useRef } from "react"
import analytics from "@react-native-firebase/analytics"
import { navigationRef } from "../utils/RootNavigation"
import { useAppsFlyer } from "../hooks/useAppsFlyer"
import { useInternalLink } from "../hooks/useInternalLink"
import { RootStackParamList } from "../types/navigation"

type NavigationContainerProps = {
  children: ReactNode
  linking: LinkingOptions<RootStackParamList>
}

export const NavigationContainer = ({
  children,
  linking,
}: NavigationContainerProps) => {
  const routeNameRef = useRef<string>()
  const { pendingDeepLinkData } = useAppsFlyer(navigationRef)
  const { navigateToInternalLink } = useInternalLink()

  const onStateChange = useCallback(async () => {
    const previousRouteName = routeNameRef.current
    const currentRouteName = navigationRef.getCurrentRoute()?.name

    if (previousRouteName !== currentRouteName) {
      // Save the current route name for later comparison
      routeNameRef.current = currentRouteName

      // Log the screen view
      await analytics().logScreenView({ screen_name: currentRouteName })
    }
  }, [])

  const onReady = useCallback(() => {
    routeNameRef.current = navigationRef.getCurrentRoute()?.name

    if (pendingDeepLinkData) {
      void navigateToInternalLink(pendingDeepLinkData.data.deep_link_value)

      return
    }
  }, [navigateToInternalLink, pendingDeepLinkData])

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
