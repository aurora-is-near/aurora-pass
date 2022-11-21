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
import { PairingTypes } from "@walletconnect/types"
import { useClient } from "./useClient"

type Wallet = {
  address: string
  privateKey: string
  mnemonic: string
}

type WalletState = Wallet | null | undefined

type UseWalletConnectContextType = {
  createWallet: () => void
  deleteWallet: () => void
  pairings: PairingTypes.Struct[]
  deletePairing: (topic: string) => void
  updatePairings: () => void
  wallet: WalletState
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
  const { client } = useClient()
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
    <UseWalletConnectContext.Provider
      value={{
        createWallet,
        deleteWallet,
        wallet,
        pairings,
        updatePairings,
        deletePairing,
      }}
    >
      {children}
    </UseWalletConnectContext.Provider>
  )
}

export default useWalletConnect
