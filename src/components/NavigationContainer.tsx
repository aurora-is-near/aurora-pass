import { NavigationContainer as RnNavigationContainer } from "@react-navigation/native"
import { ReactNode, useCallback, useRef } from "react"
import { navigationRef } from "../utils/RootNavigation"
import analytics from '@react-native-firebase/analytics';

type NavigationContainerProps = {
  children: ReactNode
}

export const NavigationContainer = ({ children }: NavigationContainerProps) => {
  const routeNameRef = useRef<string>();

  const onStateChange = useCallback(async () => {
    const previousRouteName = routeNameRef.current;
    const currentRouteName = navigationRef.getCurrentRoute()?.name;

    if (previousRouteName !== currentRouteName) {
      // Save the current route name for later comparison
      routeNameRef.current = currentRouteName;

      // Log the screen view
      await analytics().logScreenView({ screen_name: currentRouteName });
    }
  }, []);

  const onReady = useCallback(() => {
    routeNameRef.current = navigationRef.getCurrentRoute()?.name;
  }, []);

  return (
    <RnNavigationContainer
      onReady={onReady}
      onStateChange={onStateChange}
      ref={navigationRef}>
      {children}
    </RnNavigationContainer>
  )
}
