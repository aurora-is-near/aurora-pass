import {
  useEffect,
  useState,
  createContext,
  useContext,
  ReactNode,
} from "react"
import * as Linking from "expo-linking"
import { getSdkError } from "@walletconnect/utils"
import { SessionTypes, SignClientTypes } from "@walletconnect/types"
import { Core } from "@walletconnect/core"
import Client from "@walletconnect/web3wallet"
import { utils } from "ethers"
import * as Notifications from "expo-notifications"
import { WALLETCONNECT_PROJECT_ID } from "@env"
import { navigate } from "../utils/RootNavigation"
import { EIP155_SIGNING_METHODS } from "../utils/EIP155Data"
import useWallet from "./useWallet"
import {
  unsupportedAccounts,
  unsupportedChains,
  unsupportedMethods,
} from "../utils/EIP155RequestHelperUtil"
import { isAllowedChain } from "../utils/helpers"
import {
  deleteAllBorealisAuthTokens,
  deleteBorealisAuthToken,
} from "../utils/borealisAuthTokens"
import { isValidUri } from "../utils/validation"

type ClientState = Client | undefined

type UseWalletConnectContextType = {
  pairings: SessionTypes.Struct[]
  deletePairing: (topic: string) => void
  deleteAllPairings: () => void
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
  const { walletAddress } = useWallet()
  const [client, setClient] = useState<ClientState>()
  const [pairings, setPairings] = useState<SessionTypes.Struct[]>([])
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
        projectId: WALLETCONNECT_PROJECT_ID,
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

  const updatePairings = () =>
    setPairings(Object.values(client?.getActiveSessions() || {}))

  const deleteAllPairings = async () => {
    await Promise.all(
      Object.keys(client?.getActiveSessions() || {}).map(async (topic) => {
        try {
          await client?.disconnectSession({
            topic,
            reason: getSdkError("USER_DISCONNECTED"),
          })
        } catch (error) {
          console.error(error)
        }
      })
    )
    await deleteAllBorealisAuthTokens()
    updatePairings()
  }

  const deletePairing = async (topic: string) => {
    try {
      await deleteBorealisAuthToken(topic)
      await client?.disconnectSession({
        topic,
        reason: getSdkError("USER_DISCONNECTED"),
      })
    } catch (error) {
      console.error(error)
    }
    updatePairings()
  }

  useEffect(() => {
    updatePairings()
  }, [client])

  const onSessionProposal = (
    proposal: SignClientTypes.EventArguments["session_proposal"]
  ) =>
    setPendingNavigate(
      () => () =>
        navigate("Connection", { screen: "Proposal", params: { proposal } })
    )

  const onSessionRequest = async (
    requestEvent: SignClientTypes.EventArguments["session_request"]
  ) => {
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
      case EIP155_SIGNING_METHODS.PERSONAL_SIGN: {
        const requestWallet = request.params[1]
        if (utils.getAddress(requestWallet) !== walletAddress) {
          const response = unsupportedAccounts(requestEvent)
          await client?.respondSessionRequest({
            topic,
            response,
          })
          return
        }
        await sendNotification()
        setPendingNavigate(
          () => () => navigate("SignModal", { requestEvent, requestSession })
        )
        return
      }

      case EIP155_SIGNING_METHODS.ETH_SIGN:
      case EIP155_SIGNING_METHODS.ETH_SIGN_TYPED_DATA:
      case EIP155_SIGNING_METHODS.ETH_SIGN_TYPED_DATA_V3:
      case EIP155_SIGNING_METHODS.ETH_SIGN_TYPED_DATA_V4: {
        const requestWallet = request.params[0]
        if (utils.getAddress(requestWallet) !== walletAddress) {
          const response = unsupportedAccounts(requestEvent)
          await client?.respondSessionRequest({
            topic,
            response,
          })
          return
        }
        await sendNotification()
        setPendingNavigate(
          () => () => navigate("SignModal", { requestEvent, requestSession })
        )
        return
      }

      case EIP155_SIGNING_METHODS.ETH_SEND_TRANSACTION:
      case EIP155_SIGNING_METHODS.ETH_SIGN_TRANSACTION: {
        const requestWallet = request.params[0].from
        if (utils.getAddress(requestWallet) !== walletAddress) {
          const response = unsupportedAccounts(requestEvent)
          await client?.respondSessionRequest({
            topic,
            response,
          })
          return
        }
        await sendNotification()
        setPendingNavigate(
          () => () =>
            navigate("SendTransactionModal", {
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
  }

  useEffect(() => {
    if (!client) return
    client.on("session_proposal", onSessionProposal)
    client.on("session_request", onSessionRequest)
    client.on("session_delete", async (e) => {
      setPairings((pairings) => pairings.filter((p) => p.topic !== e.topic))
      await deleteBorealisAuthToken(e.topic)
    })
  }, [client])

  // Connect wallet using Deep Linking.
  useEffect(() => {
    if (!url || !client) return
    const { queryParams, path } = Linking.parse(url)
    if (!queryParams || path !== "wc") return
    const { symKey, uri } = queryParams as { symKey: string; uri: string }
    if (!symKey || !uri) return
    if (!isValidUri(uri)) return alert("Invalid URI.")
    // Process WalletConnect DeepLink only once.
    if (url === processedDeepLink) return
    setProcessedDeepLink(url)
    // Start pairing, prompt Proposal after app is unlocked.
    client.core.pairing.pair({ uri: `${uri}&symKey=${symKey}` })
  }, [url, client])

  // Navigate to request screen once app is unlocked.
  useEffect(() => {
    if (!unlocked || !pendingNavigate) return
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
