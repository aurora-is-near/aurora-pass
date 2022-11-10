import {
  useEffect,
  useState,
  createContext,
  useContext,
  ReactNode,
} from "react"
import { ethers } from "ethers"
import { getItemAsync, setItemAsync } from "expo-secure-store"
import SignClient from "@walletconnect/sign-client"
import { getSdkError } from "@walletconnect/utils"
import { WALLETCONNECT_PROJECT_ID } from "@env"
import { PairingTypes } from "@walletconnect/types"

type Wallet = {
  address: string
  privateKey: string
  mnemonic: string
}

type WalletState = Wallet | null | undefined
type ClientState = SignClient | undefined

type UseClientContextType = {
  createWallet: () => void
  deleteWallet: () => void
  pairings: PairingTypes.Struct[]
  deletePairing: (topic: string) => void
  updatePairings: () => void
  wallet: WalletState
  client: ClientState
}

const UseClientContext = createContext({} as UseClientContextType)

const useClient = () => {
  const context = useContext(UseClientContext)
  if (!context) {
    throw new Error("useClient must be used within UseClientContext")
  }
  return context
}

export const UseClientProvider = ({ children }: { children: ReactNode }) => {
  const [client, setClient] = useState<ClientState>()
  const [wallet, setWallet] = useState<WalletState>()
  const [pairings, setPairings] = useState(client?.pairing?.values || [])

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

  return (
    <UseClientContext.Provider
      value={{
        createWallet,
        deleteWallet,
        wallet,
        client,
        pairings,
        updatePairings,
        deletePairing,
      }}
    >
      {children}
    </UseClientContext.Provider>
  )
}

export default useClient
