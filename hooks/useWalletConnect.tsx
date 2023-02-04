import {
  useEffect,
  useState,
  createContext,
  useContext,
  ReactNode,
} from "react"
import { getSdkError } from "@walletconnect/utils"
import { SessionTypes, SignClientTypes } from "@walletconnect/types"
import { Core } from "@walletconnect/core"
import Client from "@walletconnect/web3wallet"
import { navigate } from "../utils/RootNavigation"
import { WALLETCONNECT_PROJECT_ID } from "@env"
import { EIP155_SIGNING_METHODS } from "../utils/EIP155Data"
import * as Notifications from "expo-notifications"
import {
  unsupportedChains,
  unsupportedMethods,
} from "../utils/EIP155RequestHelperUtil"
import { isAllowedChain } from "../utils/helpers"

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
  children,
}: {
  children: ReactNode
}) => {
  const [client, setClient] = useState<ClientState>()
  const [pairings, setPairings] = useState<SessionTypes.Struct[]>([])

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
    updatePairings()
  }

  const deletePairing = async (topic: string) => {
    try {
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
  ) => navigate("Connection", { screen: "Proposal", params: { proposal } })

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
    await client?.respondSessionRequest({
      topic,
      response,
    })
  }

  useEffect(() => {
    if (!client) return

    client.on("session_proposal", onSessionProposal)
    client.on("session_request", onSessionRequest)
    /*
    client.on("session_ping", (data) => console.log("ping", data))
    client.on("session_event", (data) => console.log("event", data))
    client.on("session_update", (data) => console.log("update", data))
    client.on("session_delete", (data) => console.log("delete", data))
    */
  }, [client])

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
