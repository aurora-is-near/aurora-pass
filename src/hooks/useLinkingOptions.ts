import Constants from "expo-constants"
import {
  getStateFromPath,
  type LinkingOptions,
  PathConfigMap,
} from "@react-navigation/native"
import * as Linking from "expo-linking"
import { useSession } from "../providers/SessionProvider"
import { RootStackParamList } from "../types/navigation"
import { logger } from "../logger"

const SCHEME_PREFIX = `${Constants.expoConfig?.scheme}://`

const parseUrl = (url: string) => {
  let parsedUrl = url

  if (url.includes("#")) {
    parsedUrl = url.replace("#", "?")
  }

  return parsedUrl
}

const baseLinkingOptions: Omit<LinkingOptions<RootStackParamList>, "config"> = {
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
}

export const useLinkingOptions = (): LinkingOptions<RootStackParamList> => {
  const session = useSession()

  const screens: PathConfigMap<RootStackParamList> = {
    HomeTabs: "*",
    DeeplinkConnection: "connect/:appId",
  }

  // Only add the auth callback path if the user is not logged in. This is to
  // catch the case where a user clicks an old login link in a magic link
  // email. Clicking the link again will have resulted in an error but that's
  // fine, we can just ignore it, as the user is already logged in anyway.
  if (!session) {
    screens.AuthCallback = "auth-callback"
  }

  return {
    ...baseLinkingOptions,
    config: {
      screens,
    },
  }
}
