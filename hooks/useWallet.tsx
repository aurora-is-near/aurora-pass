import {
  useEffect,
  useState,
  createContext,
  useContext,
  ReactNode,
} from "react"
import { deleteItemAsync, getItemAsync, setItemAsync } from "expo-secure-store"
import { utils, Wallet } from "ethers"
import * as LocalAuthentication from "expo-local-authentication"

type UseWalletContextType = {
  walletAddress: string | null | undefined
  createWallet: () => Promise<void>
  importWallet: (mnemonic: string) => Promise<void>
  deleteWallet: () => Promise<void>
}

type SavedSigner = {
  address: string
  type: "eoa" | "ledger"
  path: string
}

/**
 * Must only be used by EIP155RequestHelperUtil, Swap and Send screens for signing transactions.
 * @param address
 * @returns A wallet to sign transactions.
 */
export const getSignerWallet = async (address: string) => {
  const { success } = await LocalAuthentication.authenticateAsync()
  if (!success) throw new Error("Authentication needed")
  const walletData = await getItemAsync("privateKeys")
  if (!walletData) return undefined
  const privateKey = JSON.parse(walletData)[utils.getAddress(address)]
  return new Wallet(privateKey)
}

/**
 * Must only be used by Backup screens (Phrase & Test).
 * @param skipAuth for Test screen.
 * @returns mnemonic
 */
export const getMnemonic = async ({
  skipAuth = false,
}: {
  skipAuth?: boolean
}) => {
  if (!skipAuth) {
    const { success } = await LocalAuthentication.authenticateAsync()
    if (!success) throw new Error("Authentication needed")
  }
  const mnemonic = await getItemAsync("mnemonic")
  if (!mnemonic) throw new Error("Mnemonic not found")
  return mnemonic
}

const DEFAULT_PATH = "m/44'/60'/0'/0/0"

const UseWalletContext = createContext({} as UseWalletContextType)

const useWallet = () => {
  const context = useContext(UseWalletContext)
  if (!context) {
    throw new Error("useWallet must be used within useWalletContext")
  }
  return context
}

export const UseWalletProvider = ({ children }: { children: ReactNode }) => {
  const [walletAddress, setWalletAddress] =
    useState<UseWalletContextType["walletAddress"]>()

  useEffect(() => {
    ;(async () => {
      const signers = await getItemAsync("signers")

      if (signers) {
        const selectedSigner: SavedSigner = JSON.parse(signers)[0]
        setWalletAddress(selectedSigner.address)
      } else {
        setWalletAddress(null)
      }
    })()
  }, [])

  const saveWallet = async (mnemonic: string, path?: string) => {
    const wallet = Wallet.fromMnemonic(mnemonic, path ?? DEFAULT_PATH)

    const walletAddress = utils.getAddress(wallet.address)
    await setItemAsync("mnemonic", mnemonic)
    await setItemAsync(
      "signers",
      JSON.stringify([
        {
          address: walletAddress,
          type: "eoa",
          path: path ?? DEFAULT_PATH,
        },
      ])
    )
    await setItemAsync(
      "privateKeys",
      JSON.stringify({ [walletAddress]: wallet.privateKey })
    )

    setWalletAddress(walletAddress)
  }

  const importWallet = async (mnemonic: string) => {
    await saveWallet(mnemonic)
    await setItemAsync("backupDone", "true")
  }

  const createWallet = async () => {
    const wallet = Wallet.createRandom()
    await saveWallet(wallet.mnemonic.phrase)
  }

  const deleteWallet = async () => {
    await deleteItemAsync("mnemonic")
    await deleteItemAsync("signers")
    await deleteItemAsync("privateKeys")
    await deleteItemAsync("backupDone")
    await deleteItemAsync("backupDismissed")
    setWalletAddress(null)
  }

  return (
    <UseWalletContext.Provider
      value={{
        walletAddress,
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
