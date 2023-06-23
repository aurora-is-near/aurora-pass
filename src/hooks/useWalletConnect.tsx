import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react"
import * as Linking from "expo-linking"
import { PairingTypes, SignClientTypes } from "@walletconnect/types"
import { Core } from "@walletconnect/core"
import Client from "@walletconnect/web3wallet"
import * as Notifications from "expo-notifications"
import Toast from "react-native-toast-message"
import { env } from "../env"
import { navigate } from "../utils/RootNavigation"
import { EIP155_SIGNING_METHODS } from "../utils/EIP155Data"
import {
  unsupportedChains,
  unsupportedMethods,
} from "../utils/EIP155RequestHelperUtil"
import { isAllowedChain } from "../utils/helpers"
import {
  deleteAllBorealisAuthTokens,
  deleteBorealisAuthToken,
} from "../utils/borealisAuthTokens"
import { isValidUri } from "../utils/validation"
import { logger } from "../logger"

type ClientState = Client | undefined

type UseWalletConnectContextType = {
  pairings: PairingTypes.Struct[]
  deletePairing: (topic: string) => Promise<void>
  deleteAllPairings: () => Promise<void>
  updatePairings: () => void
  client: ClientState
}

const sendNotification = async () => {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: "New request",
      body: "Tap to open.",
    },
    trigger: {
      seconds: 5,
    },
  })
}

const UseWalletConnectContext = createContext({} as UseWalletConnectContextType)

const useWalletConnect = () => {
  const context = useContext(UseWalletConnectContext)

  if (!context) {
    throw new Error(
      "useWalletConnect must be used within useWalletConnectContext"
    )
  }

  return context
}

export const UseWalletConnectProvider = ({
  unlocked,
  children,
}: {
  unlocked: boolean
  children: ReactNode
}) => {
  const [client, setClient] = useState<ClientState>()
  const [pairings, setPairings] = useState<PairingTypes.Struct[]>([])
  const [pendingNavigate, setPendingNavigate] = useState<(() => void) | null>(
    null
  )

  const [processedDeepLink, setProcessedDeepLink] = useState<string | null>(
    null
  )

  const url = Linking.useURL()

  useEffect(() => {
    ;(async () => {
      const core = new Core({
        projectId: env.WALLETCONNECT_PROJECT_ID,
        // relayUrl: "wss://relay.walletconnect.com",
      })

      const client = await Client.init({
        core,
        metadata: {
          name: "Aurora Pass",
          description: "Aurora Pass",
          url: "#",
          icons: ["https://walletconnect.com/walletconnect-logo.png"],
        },
      })

      setClient(client)
    })()
  }, [])

  const updatePairings = useCallback(async () => {
    setPairings(client?.core.pairing.getPairings() ?? [])
  }, [client?.core.pairing])

  const deleteAllPairings = async () => {
    const pairings = client?.core.pairing.getPairings()

    if (!pairings) {
      return
    }

    await Promise.all(
      pairings.map(async ({ topic }) => {
        try {
          await client?.core.pairing.disconnect({
            topic,
          })
        } catch (error) {
          logger.error(error)
        }
      })
    )

    await deleteAllBorealisAuthTokens()
    updatePairings()
  }

  const deletePairing = async (topic: string) => {
    try {
      await deleteBorealisAuthToken(topic)
      await client?.core.pairing.disconnect({ topic })
    } catch (error) {
      logger.error(error)
    }

    updatePairings()
  }

  useEffect(() => {
    updatePairings()
  }, [client, updatePairings])

  const onSessionProposal = (
    proposal: SignClientTypes.EventArguments["session_proposal"]
  ) => {
    setPendingNavigate(
      () => () =>
        navigate("Connection", { screen: "Proposal", params: { proposal } })
    )
  }

  const onSessionRequest = useCallback(
    async (requestEvent: SignClientTypes.EventArguments["session_request"]) => {
      const { topic, params } = requestEvent
      const { request } = params
      const requestSession = Object.values(
        client?.getActiveSessions() || {}
      ).find((s) => s.topic === topic)

      if (!isAllowedChain(params.chainId)) {
        const response = unsupportedChains(requestEvent)

        await client?.respondSessionRequest({
          topic,
          response,
        })

        return
      }

      switch (request.method) {
        case EIP155_SIGNING_METHODS.PERSONAL_SIGN:
        case EIP155_SIGNING_METHODS.ETH_SIGN:
        case EIP155_SIGNING_METHODS.ETH_SIGN_TYPED_DATA:
        case EIP155_SIGNING_METHODS.ETH_SIGN_TYPED_DATA_V3:
        case EIP155_SIGNING_METHODS.ETH_SIGN_TYPED_DATA_V4: {
          await sendNotification()
          setPendingNavigate(
            () => () => navigate("SignModal", { requestEvent, requestSession })
          )

          return
        }

        case EIP155_SIGNING_METHODS.ETH_SEND_TRANSACTION: {
          await sendNotification()
          setPendingNavigate(
            () => () =>
              navigate("SendTransaction", {
                requestEvent,
                requestSession,
              })
          )

          return
        }
      }

      const response = unsupportedMethods(requestEvent)

      await client?.respondSessionRequest({
        topic,
        response,
      })
    },
    [client]
  )

  useEffect(() => {
    if (!client) {
      return
    }

    client.on("session_proposal", onSessionProposal)
    client.on("session_request", onSessionRequest)
    client.on("session_delete", async (e) => {
      setPairings((pairings) => pairings.filter((p) => p.topic !== e.topic))
      await deleteBorealisAuthToken(e.topic)
    })
  }, [client, onSessionRequest])

  // Connect wallet using Deep Linking.
  useEffect(() => {
    if (!url || !client) {
      return
    }

    const { queryParams } = Linking.parse(decodeURIComponent(url))

    if (!queryParams) {
      return
    }

    const { symKey, uri } = queryParams as { symKey: string; uri: string }

    if (!symKey || !uri) {
      return
    }

    if (!isValidUri(uri)) {
      Toast.show({
        type: "error",
        text1: "Invalid URI",
        text2: "Please check and try again",
      })
    }

    // Process WalletConnect DeepLink only once.
    if (url === processedDeepLink) {
      return
    }

    setProcessedDeepLink(url)
    // Start pairing, prompt Proposal after app is unlocked.

    client.core.pairing.pair({ uri: `${uri}&symKey=${symKey}` })
  }, [url, client, processedDeepLink])

  // Navigate to request screen once app is unlocked.
  useEffect(() => {
    if (!unlocked || !pendingNavigate) {
      return
    }

    pendingNavigate()
    setPendingNavigate(null)
  }, [unlocked, pendingNavigate])

  return (
    <UseWalletConnectContext.Provider
      value={{
        pairings,
        updatePairings,
        deletePairing,
        deleteAllPairings,
        client,
      }}
    >
      {children}
    </UseWalletConnectContext.Provider>
  )
}

export default useWalletConnect
