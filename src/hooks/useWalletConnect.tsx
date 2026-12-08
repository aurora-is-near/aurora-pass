import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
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
import { navigate, navigationRef } from "../utils/RootNavigation"
import { EIP155_SIGNING_METHODS } from "../utils/EIP155Data"
import {
  rejectEIP155Request,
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
  respondToRequest: (args: RespondSessionRequestArgs) => Promise<void>
  completeRequest: (requestEvent: SessionRequestEvent) => void
}

type SessionRequestEvent = SignClientTypes.EventArguments["session_request"]

type RespondSessionRequestArgs = Parameters<Client["respondSessionRequest"]>[0]

type QueuedRequest = {
  screen: "SignModal" | "SendTransaction"
  requestEvent: SignClientTypes.EventArguments["session_request"]
  requestSession?: SessionTypes.Struct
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

  // Requests are shown one at a time, in the order they were received. A new
  // request must never replace one the user is currently looking at, otherwise
  // the first request would never be answered.
  const [requestQueue, setRequestQueue] = useState<QueuedRequest[]>([])
  const [isNavigationReady, setIsNavigationReady] = useState(() =>
    navigationRef.isReady()
  )
  const presentedRequestId = useRef<number | null>(null)

  const enqueueRequest = useCallback((queuedRequest: QueuedRequest) => {
    setRequestQueue((queue) =>
      // Pending requests may be delivered again, e.g. when the client restarts.
      queue.some(
        ({ requestEvent }) => requestEvent.id === queuedRequest.requestEvent.id
      )
        ? queue
        : [...queue, queuedRequest]
    )
  }, [])

  // Requests that have been responded to, or have expired, so must not be
  // responded to again.
  const settledRequestIds = useRef(new Set<number>())

  // Kept in a ref so `completeRequest` is stable for the screens' unmount
  // effects, which would otherwise run (and complete the request) early.
  const clientRef = useRef<ClientState>(undefined)

  clientRef.current = client

  /**
   * Respond to a request, recording that it has been answered.
   */
  const respondToRequest = useCallback(
    async (args: RespondSessionRequestArgs) => {
      settledRequestIds.current.add(args.response.id)

      await clientRef.current?.respondSessionRequest(args)
    },
    []
  )

  /**
   * Mark a request as finished with, so that the next one can be shown.
   *
   * Called by the request screens when they are removed, whether the request
   * was approved, rejected or the screen was swiped away. A request that was
   * closed without an answer is rejected, so the dApp isn't left waiting.
   */
  const completeRequest = useCallback(
    (requestEvent: SessionRequestEvent) => {
      const { id, topic } = requestEvent

      if (!settledRequestIds.current.has(id)) {
        respondToRequest({
          topic,
          response: rejectEIP155Request(requestEvent),
        }).catch(logger.error)
      }

      settledRequestIds.current.delete(id)

      if (presentedRequestId.current === id) {
        presentedRequestId.current = null
      }

      setRequestQueue((queue) =>
        queue.filter((queued) => queued.requestEvent.id !== id)
      )
    },
    [respondToRequest]
  )

  /**
   * Stop showing a request that the dApp no longer wants a response to.
   */
  const onSessionRequestExpire = useCallback(({ id }: { id: number }) => {
    logger.debug(`WalletConnect request expired: ${id}`)

    settledRequestIds.current.add(id)

    // If it is on screen then close it, its removal completes the request.
    if (presentedRequestId.current === id) {
      navigate("HomeTabs")

      return
    }

    settledRequestIds.current.delete(id)
    setRequestQueue((queue) =>
      queue.filter((queued) => queued.requestEvent.id !== id)
    )
  }, [])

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
          enqueueRequest({ screen: "SignModal", requestEvent, requestSession })

          return
        }

        case EIP155_SIGNING_METHODS.ETH_SEND_TRANSACTION: {
          await sendNotification()
          enqueueRequest({
            screen: "SendTransaction",
            requestEvent,
            requestSession,
          })

          return
        }
      }

      const response = unsupportedMethods(requestEvent)

      await client?.respondSessionRequest({
        topic,
        response,
      })
    },
    [client, enqueueRequest]
  )

  useEffect(() => {
    if (!client) {
      return
    }

    client.on("session_proposal", onSessionProposal)
    client.on("session_request", onSessionRequest)
    client.on("session_request_expire", onSessionRequestExpire)
    client.on("session_delete", async (e) => {
      await deleteBorealisAuthToken(e.topic)
    })
  }, [client, onSessionRequest, onSessionRequestExpire])

  // Navigate to request screen
  useEffect(() => {
    if (!pendingNavigate) {
      return
    }

    hideBottomSheet()
    pendingNavigate()
    setPendingNavigate(null)
  }, [pendingNavigate, hideBottomSheet])

  // `navigate` is a no-op until the navigation container is ready, so wait for
  // it before showing a request that arrived early (e.g. on a cold start).
  useEffect(() => {
    if (isNavigationReady) {
      return
    }

    if (navigationRef.isReady()) {
      setIsNavigationReady(true)

      return
    }

    return navigationRef.addListener("ready", () => setIsNavigationReady(true))
  }, [isNavigationReady])

  // Show the oldest outstanding request, once the previous one is finished.
  useEffect(() => {
    const [nextRequest] = requestQueue

    if (
      !nextRequest ||
      !isNavigationReady ||
      presentedRequestId.current !== null
    ) {
      return
    }

    const { screen, requestEvent, requestSession } = nextRequest

    presentedRequestId.current = requestEvent.id
    hideBottomSheet()
    navigate(screen, { requestEvent, requestSession })
  }, [requestQueue, isNavigationReady, hideBottomSheet])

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
        respondToRequest,
        completeRequest,
      }}
    >
      {children}
    </UseWalletConnectContext.Provider>
  )
}

export default useWalletConnect
