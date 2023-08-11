import { getInitialURL, useURL } from "expo-linking"
import { useCallback, useEffect, useState } from "react"

export const useWalletConnectUri = (): string | null | undefined => {
  const url = useURL()
  const [wcUri, setWcUri] = useState<string | null | undefined>(undefined)

  const updateWcUri = useCallback((maybeWcUrl?: string | null) => {
    if (maybeWcUrl?.startsWith("wc:")) {
      setWcUri(maybeWcUrl)
    }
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
