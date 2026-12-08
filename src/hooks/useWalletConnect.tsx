import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react"
import { getSdkError } from "@walletconnect/utils"
import {
  PairingTypes,
  SessionTypes,
  SignClientTypes,
} from "@walletconnect/types"
import { Core } from "@walletconnect/core"
import Client from "@walletconnect/web3wallet"
import * as Notifications from "expo-notifications"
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
} from "../utils/borealisSessionAuthTokens"
import { logger } from "../logger"
import { useBottomSheet } from "../providers/BottomSheetProvider"

type ClientState = Client | undefined

type UseWalletConnectContextType = {
  pairings: PairingTypes.Struct[]
  client: ClientState
  deletePairing: (topic: string) => Promise<void>
  deleteAllPairings: () => Promise<void>
  updatePairings: () => void
  disconnectDApp: (url?: string) => Promise<void>
  disconnectAllDApps: () => Promise<void>
  getSessions: () => SessionTypes.Struct[]
}

const sendNotification = async () => {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: "New request",
      body: "Tap to open.",
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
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
  const { hideBottomSheet } = useBottomSheet()
  const [client, setClient] = useState<ClientState>()
  // NOTE: use pairings instead of sessions to display user's apps this way if
  // the dApp disconnects, the user's app is not forgotten.
  // When the user disconnects from the wallet, disconnect the session so that
  // the dApp is also disconnected.
  const [pairings, setPairings] = useState<PairingTypes.Struct[]>([])
  const [pendingNavigate, setPendingNavigate] = useState<(() => void) | null>(
    null
  )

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
          url: "https://auroracloud.dev",
          icons: ["https://auroracloud.dev/static/aurora-pass-icon.png"],
        },
      })

      setClient(client)
    })()
  }, [])

  const updatePairings = useCallback(async () => {
    setPairings(client?.core.pairing.getPairings() ?? [])
  }, [client?.core.pairing])

  const disconnectDAppPairings = useCallback(
    async ({
      filter,
    }: {
      filter?: (session: PairingTypes.Struct) => boolean
    } = {}) => {
      const dAppPairings = filter ? pairings.filter(filter) : pairings
      await Promise.all(
        dAppPairings.map(async ({ topic }) => {
          try {
            await client?.core.pairing.disconnect({
              topic,
            })
          } catch (error) {
            logger.error(error)
          }
        })
      )
      updatePairings()
    },
    [client?.core.pairing, pairings, updatePairings]
  )

  const disconnectDAppSessions = useCallback(
    async ({
      filter,
    }: {
      filter?: (session: SessionTypes.Struct) => boolean
    } = {}) => {
      const sessions = Object.values(client?.getActiveSessions() ?? {})
      const dAppSessions = filter ? sessions.filter(filter) : sessions
      await Promise.all(
        dAppSessions.map(async ({ topic }) => {
          try {
            await client?.disconnectSession({
              topic,
              reason: getSdkError("USER_DISCONNECTED"),
            })
            await deleteBorealisAuthToken(topic)
          } catch (error) {
            logger.error(error)
          }
        })
      )
    },
    [client]
  )

  const getSessions = useCallback((): SessionTypes.Struct[] => {
    const actives = client?.getActiveSessions() || {}
    const sessions: SessionTypes.Struct[] = []

    Object.keys(actives).forEach(async (sessionKey) => {
      const session = actives[sessionKey]
      sessions.push(session)
    })

    return sessions
  }, [client])

  const disconnectDApp = useCallback(
    async (url?: string) => {
      // NOTE: Pairings should always have a url, if it doesn't have url
      // and cannot be deleted, delete all dApps to avoid being stuck.
      await disconnectDAppSessions({
        filter: (s) => !url || s.peer.metadata.url === url,
      })
      await disconnectDAppPairings({
        filter: (p) => !url || (!!p.peerMetadata && p.peerMetadata.url === url),
      })
    },
    [disconnectDAppPairings, disconnectDAppSessions]
  )

  const disconnectAllDApps = useCallback(async () => {
    await disconnectDAppSessions()
    await disconnectDAppPairings()
    await deleteAllBorealisAuthTokens()
  }, [disconnectDAppPairings, disconnectDAppSessions])

  const deleteAllPairings = useCallback(async () => {
    if (!pairings) {
      return
    }
    await disconnectDAppPairings()
  }, [disconnectDAppPairings, pairings])

  const deletePairing = async (topic: string) => {
    try {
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
      await deleteBorealisAuthToken(e.topic)
    })
  }, [client, onSessionRequest])

  // Navigate to request screen
  useEffect(() => {
    if (!pendingNavigate) {
      return
    }

    hideBottomSheet()
    pendingNavigate()
    setPendingNavigate(null)
  }, [pendingNavigate, hideBottomSheet])

  // Filter to deduplicate the app list for the case
  // someone pairs with the same app more than once.
  const uniquePairings = useMemo(
    () =>
      pairings.filter(
        (pairing, index, arr) =>
          arr.findIndex(
            ({ peerMetadata }) =>
              pairing.peerMetadata?.url &&
              peerMetadata?.url &&
              pairing.peerMetadata.url === peerMetadata.url
          ) === index
      ),
    [pairings]
  )

  return (
    <UseWalletConnectContext.Provider
      value={{
        pairings: uniquePairings,
        client,
        deletePairing,
        deleteAllPairings,
        updatePairings,
        disconnectDApp,
        disconnectAllDApps,
        getSessions,
      }}
    >
      {children}
    </UseWalletConnectContext.Provider>
  )
}

export default useWalletConnect
