import {
  createNavigationContainerRef,
  NavigationContainerRefWithCurrent,
} from "@react-navigation/native"
import {
  ConnectionStackParamList,
  MnemonicStackParamList,
  RootStackParamList,
} from "../components/Screens"

export type ParamList = RootStackParamList &
  MnemonicStackParamList &
  ConnectionStackParamList

export type RootNavigationRef = NavigationContainerRefWithCurrent<ParamList>

export const navigationRef = createNavigationContainerRef<ParamList>()

export const navigate = <RouteName extends keyof ParamList>(
  name: RouteName,
  params?: ParamList[RouteName]
) => {
  if (!navigationRef.isReady()) {
    return
  }

  // Getting the types working here is proving a little tricky. We should
  // probably be using the `useNavigation` hook anyway, then the whole `isReady`
  // thing is redundant.
  // @ts-ignore
  navigationRef.navigate(name, params)
}
