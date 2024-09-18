import Constants from "expo-constants"
import type { LinkingOptions } from "@react-navigation/native"
import * as Linking from "expo-linking"
import { RootStackParamList } from "./components/Screens"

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

    if (url) {
      return parseUrl(url)
    }

    return url
  },

  subscribe(listener: (url: string) => void) {
    const linkingSubscription = Linking.addEventListener("url", (event) => {
      listener(parseUrl(event.url))
    })

    return () => {
      linkingSubscription.remove()
    }
  },
  config: {
    screens: {
      HomeTabs: "*",
      AuthCallback: "auth-callback",
      DeeplinkConnection: "connect/:appId",
    },
  },
}
