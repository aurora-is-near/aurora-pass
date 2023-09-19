import { useCallback, useEffect } from "react"
import { isValidUri } from "../utils/validation"
import { logger } from "../logger"
import { useWalletConnectUri } from "./useWalletConnectUri"
import { useAlertModal } from "../providers/AlertModalProvider"
import useWalletConnect from "./useWalletConnect"
import { usePairingProvider } from "./usePairingProvider"

const getTopic = (wcUri: string) => {
  const str = wcUri.startsWith("wc://") ? wcUri.replace("wc://", "wc:") : wcUri
  const pathStart: number = str.indexOf(":")
  const pathEnd: number | undefined =
    str.indexOf("?") !== -1 ? str.indexOf("?") : undefined
  const path: string = str.substring(pathStart + 1, pathEnd)
  const [topic] = path.split("@")

  return topic
}

export const useWalletConnectDeepLink = () => {
  const { client, getSessions } = useWalletConnect()
  const { setIsPairingViaDeepLink } = usePairingProvider()
  const { showAlertModal } = useAlertModal()
  const walletConnectUri = useWalletConnectUri()

  const pairWithDeepLink = useCallback(
    async (wcUri: string) => {
      if (!client) {
        logger.error(
          `Cannot pair with ${wcUri} because client is not initialized`
        )

        return
      }

      const topic = getTopic(wcUri)
      const activeSession = getSessions().find(
        (session) => session.topic === topic || session.pairingTopic === topic
      )

      // Only connect once
      if (activeSession) {
        return
      }

      const cleanUri = wcUri.startsWith("wc://")
        ? wcUri.replace("wc://", "wc:")
        : wcUri

      await client.core.pairing.pair({ uri: cleanUri })
      setIsPairingViaDeepLink(true)
    },
    [client, getSessions, setIsPairingViaDeepLink]
  )

  const logDeepLinkError = useCallback(
    (wcUri: string) => {
      logger.error(`Invalid Wallet Connect deep link: ${wcUri}`)
      showAlertModal("Invalid URI", wcUri)
    },
    [showAlertModal]
  )

  const handleDeepLink = useCallback(
    async (wcUri: string) => {
      if (!isValidUri(wcUri)) {
        logDeepLinkError(wcUri)

        return
      }

      pairWithDeepLink(wcUri)
    },
    [logDeepLinkError, pairWithDeepLink]
  )

  // Connect wallet using Deep Linking.
  useEffect(() => {
    if (walletConnectUri) {
      handleDeepLink(walletConnectUri)
    }
  }, [walletConnectUri, handleDeepLink])
}
