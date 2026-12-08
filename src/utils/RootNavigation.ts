import {
  createNavigationContainerRef,
  NavigationContainerRefWithCurrent,
} from "@react-navigation/native"
import { RootStackParamList } from "../types/navigation"

export type ParamList = RootStackParamList

export type RootNavigationRef = NavigationContainerRefWithCurrent<ParamList>

export const navigationRef = createNavigationContainerRef<ParamList>()

export const navigate = <RouteName extends keyof ParamList>(
  name: RouteName,
  params?: ParamList[RouteName]
) => {
  if (!navigationRef.isReady()) {
    return
  }

  // As of React Navigation 7 `navigate` always pushes a new screen, unless
  // `pop` is set, in which case we go back to the screen if it already exists.
  // @ts-expect-error React Navigation's conditional argument types can't be
  // resolved for a generic route name.
  navigationRef.navigate(name, params, { pop: true })
}
