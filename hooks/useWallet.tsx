import {
  useEffect,
  useState,
  createContext,
  useContext,
  ReactNode,
} from "react"
import { getItemAsync, setItemAsync } from "expo-secure-store"
import { ethers } from "ethers"

type Wallet = {
  address: string
  privateKey: string
  mnemonic: string
}

type WalletState = Wallet | null | undefined

type UseWalletContextType = {
  wallet: WalletState
  createWallet: () => Promise<void>
  deleteWallet: () => Promise<void>
}

const UseWalletContext = createContext({} as UseWalletContextType)

const useWallet = () => {
  const context = useContext(UseWalletContext)
  if (!context) {
    throw new Error("useWallet must be used within useWalletContext")
  }
  return context
}

export const UseWalletProvider = ({ children }: { children: ReactNode }) => {
  const [wallet, setWallet] = useState<WalletState>()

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
    <UseWalletContext.Provider
      value={{
        wallet,
        createWallet,
        deleteWallet,
      }}
    >
      {children}
    </UseWalletContext.Provider>
  )
}

export default useWallet
