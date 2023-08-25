import Constants from "expo-constants"
import branch, { BranchParams } from "react-native-branch"
import type { LinkingOptions } from "@react-navigation/native"
import * as Linking from "expo-linking"
import { Platform } from "react-native"
import { RootStackParamList } from "./components/Screens"
import { logger } from "./logger"

const SCHEME_PREFIX = `${Constants.manifest?.scheme}://`

const parseUrl = (url: string) => {
  let parsedUrl = url

  if (url.includes("#")) {
    parsedUrl = url.replace("#", "?")
  }

  return parsedUrl
}

// https://help.branch.io/using-branch/docs/creating-a-deep-link#deep-linking
const getBranchIoDeepLinkPath = (params: BranchParams) => {
  if (Platform.OS === "android" && params.$android_deeplink_path) {
    return params.$android_deeplink_path
  }

  if (Platform.OS === "ios" && params.$ios_deeplink_path) {
    return params.$ios_deeplink_path
  }

  return params.$ios_deeplink_path
}

export const linking: LinkingOptions<RootStackParamList> = {
  prefixes: [SCHEME_PREFIX],
  async getInitialURL() {
    // Get Branch.io params from initial install.
    const [firstParams, latestParams] = await Promise.all([
      branch.getFirstReferringParams(),
      branch.getLatestReferringParams(),
    ])

    logger.setAttributes({
      firstParams: firstParams ? JSON.stringify(firstParams) : "",
      latestParams: latestParams ? JSON.stringify(latestParams) : "",
    })

    logger.error(`DEBUG: getInitialURL`)

    if (typeof firstParams.$canonical_url === "string") {
      return firstParams.$canonical_url
    }

    if (typeof latestParams.$canonical_url === "string") {
      return latestParams.$canonical_url
    }

    const deepLinkPath =
      getBranchIoDeepLinkPath(firstParams) ??
      getBranchIoDeepLinkPath(latestParams)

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
      logger.setAttributes({
        firstParams: params ? JSON.stringify(params) : "",
        latestParams: uri ?? "",
      })

      logger.error(`DEBUG: branch.subscribe`)

      if (error) {
        logger.error(`Error from Branch.io: ${error}`)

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

      const deepLinkPath = getBranchIoDeepLinkPath(params)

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
