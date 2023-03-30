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
import {
  BACKUP_DISMISSED,
  BACKUP_DONE,
  MNEMONIC,
  PRIVATE_KEYS,
  SIGNERS,
} from "../utils/constants"
import { AURORA_PLUS_API_URL } from "@env"
import { useAuth } from "../hooks/useAuth"
import { useQueryClient } from "react-query"
import { deleteNonces } from "../utils/localNonces"
import { deleteTransactions } from "../utils/localTransactions"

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
 * Must only be used by EIP155RequestHelperUtil, RefreshSession, Swap and Send screens
 * for signing transactions and auth messages.
 * @param address Signer address
 * @param skipAuth Skip faceID: already required to unlock the app.
 * @returns A wallet to sign transactions.
 */
export const getSignerWallet = async ({
  address,
  skipAuth = false,
}: {
  address: string
  skipAuth?: boolean
}) => {
  if (!skipAuth) {
    const { success } = await LocalAuthentication.authenticateAsync()
    if (!success) throw new Error("Authentication needed")
  }
  const walletData = await getItemAsync(PRIVATE_KEYS)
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
  const mnemonic = await getItemAsync(MNEMONIC)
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
  const { user } = useAuth()
  const queryClient = useQueryClient()

  useEffect(() => {
    ;(async () => {
      const signers = await getItemAsync(SIGNERS)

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
    await setItemAsync(MNEMONIC, mnemonic)
    await setItemAsync(
      SIGNERS,
      JSON.stringify([
        {
          address: walletAddress,
          type: "eoa",
          path: path ?? DEFAULT_PATH,
        },
      ])
    )
    await setItemAsync(
      PRIVATE_KEYS,
      JSON.stringify({ [walletAddress]: wallet.privateKey })
    )

    if (!user) return setWalletAddress(walletAddress)

    // Save wallet address to DB
    const signedMessage = await wallet.signMessage(
      `Add address to Aurora Pass. \n\nSecurity code: ${user.nonce}.`
    )

    await fetch(`${AURORA_PLUS_API_URL}/ap/add-address`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        signedMessage,
        account: walletAddress,
        userId: user.id,
      }),
    })

    // Revalidate to get new nonce
    await queryClient.invalidateQueries("user")

    setWalletAddress(walletAddress)
  }

  const importWallet = async (mnemonic: string) => {
    await saveWallet(mnemonic)
    await setItemAsync(BACKUP_DONE, "true")
  }

  const createWallet = async () => {
    const wallet = Wallet.createRandom()
    await saveWallet(wallet.mnemonic.phrase)
  }

  const deleteWallet = async () => {
    await deleteItemAsync(MNEMONIC)
    await deleteItemAsync(SIGNERS)
    await deleteItemAsync(PRIVATE_KEYS)
    await deleteNonces()
    await deleteTransactions()
    await deleteItemAsync(BACKUP_DONE)
    await deleteItemAsync(BACKUP_DISMISSED)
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
