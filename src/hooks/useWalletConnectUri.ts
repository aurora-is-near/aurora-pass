import { getInitialURL, useURL } from "expo-linking"
import Constants from "expo-constants"
import * as Linking from "expo-linking"
import { useCallback, useEffect, useState } from "react"

export const useWalletConnectUri = (): string | null | undefined => {
  const url = useURL()
  const [wcUri, setWcUri] = useState<string | null | undefined>(undefined)

  const updateWcUri = useCallback((maybeWcUrl?: string | null) => {
    if (!maybeWcUrl) {
      setWcUri(null)

      return
    }

    let url: URL

    try {
      url = new URL(maybeWcUrl)
    } catch (error) {
      setWcUri(null)

      return
    }

    // On Android the WalletConnect deep links come through like this:
    // wc:abc@2?relay-protocol=irn&symKey=def
    if (url.protocol === "wc:") {
      setWcUri(maybeWcUrl)

      return
    }

    // On iOS the WalletConnect deep links come through like this:
    // aurora-pass://wc?uri=wc%3Aabc%402%3Frelay-protocol%3Dirn%26symKey%3Ddef
    if (
      url.protocol === `${Constants.expoConfig?.scheme}:` &&
      url.hostname === "wc"
    ) {
      const { queryParams } = Linking.parse(maybeWcUrl)

      if (typeof queryParams?.uri === "string") {
        setWcUri(queryParams?.uri)
      }

      return
    }

    setWcUri(null)
  }, [])

  useEffect(() => {
    async function updateURL() {
      if (url === undefined) {
        // It seems like url is always null from the useURL (possibly because of
        // the async nature of getInitialURL) until we explicitly call
        // getInitialUrl. So therefore, first time the URL gets a value from
        // useURL, we call getInitialURL ourselves to get the first value.
        // See https://github.com/expo/expo/issues/23333
        const initialUrl = await getInitialURL()
        updateWcUri(initialUrl)
        return
      }

      if (url === wcUri) {
        return
      }

      updateWcUri(url)
    }

    void updateURL()
  }, [updateWcUri, url, wcUri])

  return wcUri
}
