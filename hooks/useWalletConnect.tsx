import {
  useEffect,
  useState,
  createContext,
  useContext,
  ReactNode,
} from "react"
import { getSdkError } from "@walletconnect/utils"
import {
  PairingTypes,
  SessionTypes,
  SignClientTypes,
} from "@walletconnect/types"
import SignClient from "@walletconnect/sign-client"
import { navigate } from "../utils/RootNavigation"
import { WALLETCONNECT_PROJECT_ID } from "@env"
import { EIP155_SIGNING_METHODS } from "../utils/EIP155Data"
import * as Notifications from "expo-notifications"
import {
  unsupportedChains,
  unsupportedMethods,
} from "../utils/EIP155RequestHelperUtil"
import { isAllowedChain } from "../utils/helpers"

type ClientState = SignClient | undefined

type UseWalletConnectContextType = {
  pairings: PairingTypes.Struct[]
  sessions: SessionTypes.Struct[]
  deletePairing: (topic: string) => void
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
  children,
}: {
  children: ReactNode
}) => {
  const [client, setClient] = useState<ClientState>()
  const [pairings, setPairings] = useState<PairingTypes.Struct[]>([])
  const [sessions, setSessions] = useState(client?.session?.values || [])

  useEffect(() => {
    ;(async () => {
      const client = await SignClient.init({
        // logger: "debug",
        projectId: WALLETCONNECT_PROJECT_ID,
        relayUrl: "wss://relay.walletconnect.com",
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
    setPairings(
      client?.pairing?.values?.filter((pairing) => !!pairing.peerMetadata) || []
    )

  const deletePairing = async (topic: string) => {
    try {
      await client?.disconnect({
        topic,
        reason: getSdkError("USER_DISCONNECTED"),
      })
      const newPairings = pairings.filter((pairing) => pairing.topic !== topic)
      setPairings(newPairings)
    } catch (error) {
      console.log(error)
    }
  }

  useEffect(() => {
    updatePairings()
  }, [client])

  const onSessionProposal = (
    proposal: SignClientTypes.EventArguments["session_proposal"]
  ) => navigate("Connection", { screen: "Proposal", params: { proposal } })

  const onSessionRequest = async (
    requestEvent: SignClientTypes.EventArguments["session_request"]
  ) => {
    const { topic, params } = requestEvent
    const { request } = params
    const requestSession = client?.session.get(topic)

    if (!isAllowedChain(params.chainId)) {
      const response = unsupportedChains(requestEvent)
      await client?.respond({
        topic,
        response,
      })
      return
    }
    switch (request.method) {
      case EIP155_SIGNING_METHODS.ETH_SIGN:
      case EIP155_SIGNING_METHODS.PERSONAL_SIGN:
      case EIP155_SIGNING_METHODS.ETH_SIGN_TYPED_DATA:
      case EIP155_SIGNING_METHODS.ETH_SIGN_TYPED_DATA_V3:
      case EIP155_SIGNING_METHODS.ETH_SIGN_TYPED_DATA_V4:
        await sendNotification()
        return navigate("SignModal", { requestEvent, requestSession })

      case EIP155_SIGNING_METHODS.ETH_SEND_TRANSACTION:
      case EIP155_SIGNING_METHODS.ETH_SIGN_TRANSACTION:
        await sendNotification()
        return navigate("SendTransactionModal", {
          requestEvent,
          requestSession,
        })
    }
    const response = unsupportedMethods(requestEvent)
    await client?.respond({
      topic,
      response,
    })
  }

  useEffect(() => {
    if (!client) return

    client.on("session_proposal", onSessionProposal)
    client.on("session_request", onSessionRequest)
    client.on("session_ping", (data) => console.log("ping", data))
    client.on("session_event", (data) => console.log("event", data))
    client.on("session_update", (data) => console.log("update", data))
    client.on("session_delete", (data) => console.log("delete", data))
  }, [client])

  return (
    <UseWalletConnectContext.Provider
      value={{
        pairings,
        sessions,
        updatePairings,
        deletePairing,
        client,
      }}
    >
      {children}
    </UseWalletConnectContext.Provider>
  )
}

export default useWalletConnect
