import {
  useEffect,
  useState,
  createContext,
  useContext,
  ReactNode,
} from "react"
import { ethers } from "ethers"
import { getItemAsync, setItemAsync } from "expo-secure-store"
import { getSdkError } from "@walletconnect/utils"
import {
  PairingTypes,
  SessionTypes,
  SignClientTypes,
} from "@walletconnect/types"
import SignClient from "@walletconnect/sign-client"
import { navigate } from "../utils/RootNavigation"
import { WALLETCONNECT_PROJECT_ID } from "@env"

type Wallet = {
  address: string
  privateKey: string
  mnemonic: string
}

type WalletState = Wallet | null | undefined
type ClientState = SignClient | undefined

type UseWalletConnectContextType = {
  createWallet: () => void
  deleteWallet: () => void
  pairings: PairingTypes.Struct[]
  sessions: SessionTypes.Struct[]
  deletePairing: (topic: string) => void
  updatePairings: () => void
  wallet: WalletState
  client: ClientState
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
  const [wallet, setWallet] = useState<WalletState>()
  const [pairings, setPairings] = useState(client?.pairing?.values || [])
  const [sessions, setSessions] = useState(client?.session?.values || [])

  useEffect(() => {
    ;(async () => {
      const client = await SignClient.init({
        // logger: "debug",
        projectId: WALLETCONNECT_PROJECT_ID,
        relayUrl: "wss://relay.walletconnect.com",
        metadata: {
          name: "Test Wallet",
          description: "Test Wallet",
          url: "#",
          icons: ["https://walletconnect.com/walletconnect-logo.png"],
        },
      })

      setClient(client)
    })()
  }, [])

  const updatePairings = () => setPairings(client?.pairing?.values || [])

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

  useEffect(() => {
    ;(async () => {
      const wallet = await getItemAsync("wallet")

      if (wallet) {
        setWallet(JSON.parse(wallet))
      } else {
        setWallet(null)
      }
    })()
  }, [])

  const createWallet = async () => {
    const wallet = ethers.Wallet.createRandom()

    const walletInfo = {
      address: wallet.address,
      privateKey: wallet.privateKey,
      mnemonic: wallet.mnemonic.phrase,
    }

    await setItemAsync("wallet", JSON.stringify(walletInfo))

    setWallet(walletInfo)
  }

  const deleteWallet = async () => {
    await setItemAsync("wallet", "")
    setWallet(null)
  }

  const onSessionProposal = (
    proposal: SignClientTypes.EventArguments["session_proposal"]
  ) => navigate("Proposal", { proposal })

  const onSessionRequest = (
    requestEvent: SignClientTypes.EventArguments["session_request"]
  ) => {
    const { topic, params } = requestEvent
    const { request } = params
    const requestSession = client?.session.get(topic)

    switch (request.method) {
      case "eth_sign":
      case "personal_sign":
        navigate("Request", { requestEvent, requestSession })
    }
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
        createWallet,
        deleteWallet,
        wallet,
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
