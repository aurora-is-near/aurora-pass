import Constants from "expo-constants"
import {
  getActionFromState,
  getStateFromPath,
  type LinkingOptions,
} from "@react-navigation/native"
import * as Linking from "expo-linking"
import { RootStackParamList } from "./types/navigation"
import { logger } from "./logger"

const SCHEME_PREFIX = `${Constants.expoConfig?.scheme}://`

// e.g. `wc?requestId=123&sessionTopic=abc` or `wc?uri=wc%3Aabc%402...`
const WALLET_CONNECT_PATH = /^\/?wc(?:[/?#]|$)/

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
    const url = await Linking.getInitialURL()

    logger.debug(`Getting initial URL: ${url}`)

    if (url) {
      return parseUrl(url)
    }

    return url
  },

  subscribe(listener: (url: string) => void) {
    const linkingSubscription = Linking.addEventListener("url", (event) => {
      logger.debug(`Received deep link: ${event.url}`)
      listener(parseUrl(event.url))
    })

    return () => {
      linkingSubscription.remove()
    }
  },
  getStateFromPath: (path, options) => {
    logger.debug(`Getting state from path: ${path}`)

    // WalletConnect links (pairing, or returning to the wallet to approve a
    // request) are handled by `useWalletConnectUri`. They should only bring the
    // app to the foreground, not navigate, otherwise the catch-all route below
    // would open the home screen over the top of any pending request.
    if (WALLET_CONNECT_PATH.test(path)) {
      return undefined
    }

    const parsedPath = parseUrl(path)

    logger.debug(`Parsed path: ${parsedPath}`)

    return getStateFromPath<RootStackParamList>(parsedPath, options)
  },
  getActionFromState: (state, options) => {
    const action = getActionFromState(state, options)

    // As of React Navigation 7 `navigate` pushes a new screen rather than going
    // back to an existing one. Go back instead, so a deep link never stacks a
    // second copy of a screen that is already open (e.g. `HomeTabs`).
    if (action?.type === "NAVIGATE") {
      return { ...action, payload: { ...action.payload, pop: true } }
    }

    return action
  },
  config: {
    screens: {
      HomeTabs: "*",
      DeeplinkConnection: "connect/:appId",
      AuthCallback: "auth-callback",
    },
  },
}
