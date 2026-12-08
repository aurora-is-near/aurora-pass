import {
  CommonActions,
  getActionFromState,
  getStateFromPath,
} from "@react-navigation/core"
import { NavigationContext } from "@react-navigation/native"
import { useCallback, useContext } from "react"
import { RootNavigationRef } from "../utils/RootNavigation"
import { linking } from "../linking"

const isDeepLink = (href: string, deepLinkPrefixes?: string[]): boolean =>
  !!deepLinkPrefixes?.some((prefix) => href.startsWith(prefix))

const getPath = (href: string, deepLinkPrefixes?: string[]) => {
  if (isDeepLink(href, deepLinkPrefixes)) {
    return href.split("://")[1]
  }

  const { pathname, search } = new URL(href, "http://temp.com")

  return `${pathname}${search ?? ""}`
}

export const useInternalLink = (navigationRef?: RootNavigationRef) => {
  const defaultNavigation = useContext(NavigationContext)
  const navigation = navigationRef ?? defaultNavigation

  const navigateToInternalLink = useCallback(
    async (href: string) => {
      if (!navigation) {
        throw new Error(
          "Couldn't find a navigation object. Is your component inside NavigationContainer?"
        )
      }

      const path = getPath(href, linking.prefixes)

      const state = linking.getStateFromPath
        ? linking.getStateFromPath(path, linking.config)
        : getStateFromPath(path, linking.config)

      if (!state) {
        throw new Error("Failed to parse the path to a navigation state.")
      }

      // Use the same action builder as incoming deep links, so internal links
      // also go back to an existing screen rather than stacking a duplicate.
      const action = linking.getActionFromState
        ? linking.getActionFromState(state, linking.config)
        : getActionFromState(state, linking.config)

      if (action) {
        navigation.dispatch(action)

        return
      }

      navigation.dispatch(CommonActions.reset(state))
    },
    [navigation]
  )

  return { navigateToInternalLink }
}
