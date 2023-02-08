import {
  useEffect,
  useState,
  createContext,
  useContext,
  ReactNode,
} from "react"
import { deleteItemAsync, getItemAsync, setItemAsync } from "expo-secure-store"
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
  importWallet: (mnemonic: string) => Promise<void>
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
    deleteItemAsync("wallet")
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

  const saveWallet = async (wallet: ethers.Wallet) => {
    const walletInfo = {
      address: wallet.address,
      privateKey: wallet.privateKey,
      mnemonic: wallet.mnemonic.phrase,
    }

    await setItemAsync("wallet", JSON.stringify(walletInfo))

    setWallet(walletInfo)
  }

  const importWallet = async (mnemonic: string) => {
    const wallet = ethers.Wallet.fromMnemonic(mnemonic)
    await saveWallet(wallet)
  }

  const createWallet = async () => {
    const wallet = ethers.Wallet.createRandom()
    await saveWallet(wallet)
  }

  const deleteWallet = async () => {
    await deleteItemAsync("wallet")
    setWallet(null)
  }

  return (
    <UseWalletContext.Provider
      value={{
        wallet,
        createWallet,
        importWallet,
        deleteWallet,
      }}
    >
      {children}
    </UseWalletContext.Provider>
  )
}

export default useWallet
