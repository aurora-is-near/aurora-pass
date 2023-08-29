import Constants from "expo-constants"
import branch from "react-native-branch"
import type { LinkingOptions } from "@react-navigation/native"
import * as Linking from "expo-linking"
import { RootStackParamList } from "./components/Screens"
import { logger } from "./logger"
import {
  getBranchIoDeepLinkPath,
  getBranchIoDeepLinkPathFromParams,
} from "./branch"

const SCHEME_PREFIX = `${Constants.manifest?.scheme}://`

const parseUrl = (url: string) => {
  let parsedUrl = url

  if (url.includes("#")) {
    parsedUrl = url.replace("#", "?")
  }

  return parsedUrl
}

export const linking: LinkingOptions<RootStackParamList> = {
  prefixes: [SCHEME_PREFIX],
  async getInitialURL() {
    const deepLinkPath = await getBranchIoDeepLinkPath()

    if (deepLinkPath) {
      return `${SCHEME_PREFIX}${deepLinkPath}`
    }

    // Fall back to default deep link handling.
    const url = await Linking.getInitialURL()

    if (url) {
      return parseUrl(url)
    }

    return url
  },

  subscribe(listener: (url: string) => void) {
    const linkingSubscription = Linking.addEventListener("url", (event) => {
      listener(parseUrl(event.url))
    })

    // Integrate with Branch.io
    // https://help.branch.io/developers-hub/docs/react-native#read-deep-link
    // https://reactnavigation.org/docs/deep-linking/#third-party-integrations
    const branchUnsubscribe = branch.subscribe(({ error, params, uri }) => {
      if (error) {
        logger[__DEV__ ? "debug" : "error"](`Error from Branch.io: ${error}`)

        return
      }

      // App was opened from a non Branch link.
      if (!params || params["+non_branch_link"]) {
        return
      }

      // The user did not click a Branch link to trigger this session.
      if (!params["+clicked_branch_link"]) {
        return
      }

      const deepLinkPath = getBranchIoDeepLinkPathFromParams(params)

      if (deepLinkPath) {
        listener(`${SCHEME_PREFIX}${deepLinkPath}`)

        return
      }

      if (uri) {
        listener(uri)
      }
    })

    return () => {
      linkingSubscription.remove()
      branchUnsubscribe()
    }
  },
  config: {
    screens: {
      Wallet: "*",
      AuthCallback: "auth-callback",
      DeeplinkConnection: "connect/:appId",
    },
  },
}
