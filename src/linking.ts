import Constants from "expo-constants"
import { getStateFromPath, type LinkingOptions } from "@react-navigation/native"
import * as Linking from "expo-linking"
import { RootStackParamList } from "./components/Screens"
import { logger } from "./logger"

const SCHEME_PREFIX = `${Constants.expoConfig?.scheme}://`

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

    const parsedPath = parseUrl(path)

    logger.debug(`Parsed path: ${parsedPath}`)

    return getStateFromPath<RootStackParamList>(parsedPath, options)
  },
  config: {
    screens: {
      HomeTabs: "*",
      AuthCallback: "auth-callback",
      DeeplinkConnection: "connect/:appId",
    },
  },
}
