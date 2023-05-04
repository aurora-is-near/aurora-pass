import {
  useEffect,
  useState,
  createContext,
  useContext,
  ReactNode,
  useCallback,
} from "react"
import { utils, Wallet } from "ethers"
import * as LocalAuthentication from "expo-local-authentication"
import {
  BACKUP_DISMISSED,
  BACKUP_DONE,
  MNEMONIC,
  PRIVATE_KEYS,
  SIGNERS,
} from "../utils/constants"
import { deleteNonces } from "../utils/localNonces"
import { deleteTransactions } from "../utils/localTransactions"
import { useSession } from "../providers/Session/SessionProvider"
import { useSecureUserStorage } from "./useSecureUserStorage"

type UseWalletContextType = {
  walletAddress: string | null | undefined
  createWallet: () => Promise<void>
  importWallet: (mnemonic: string) => Promise<void>
  deleteWallet: () => Promise<void>
  creatingWallet: boolean
  getSignerWallet: (opts: {
    address: string;
    skipAuth?: boolean;
  }) => Promise<Wallet | undefined>;
  getMnemonic: (opts: { skipAuth?: boolean}) => Promise<string>
}

type SavedSigner = {
  address: string
  type: "eoa" | "ledger"
  path: string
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
  const [creatingWallet, setCreatingWallet] = useState(false)
  const [walletAddress, setWalletAddress] =
    useState<UseWalletContextType["walletAddress"]>()
  const { user } = useSession()
  const { getItem, setItem, deleteItem } = useSecureUserStorage();

  const loadWallet = useCallback(async () => {
    const signers = await getItem(SIGNERS)

    if (signers) {
      const selectedSigner: SavedSigner = JSON.parse(signers)[0]
      setWalletAddress(selectedSigner.address)
    } else {
      setWalletAddress(null)
    }
  }, [getItem])

  useEffect(() => {
    void loadWallet();
  }, [user])

  const saveWallet = async (
    mnemonic: string,
    path?: string
  ): Promise<void> => {
    setCreatingWallet(true)
    const wallet = Wallet.fromMnemonic(mnemonic, path ?? DEFAULT_PATH)

    const walletAddress = utils.getAddress(wallet.address)
    await setItem(MNEMONIC, mnemonic)
    await setItem(
      SIGNERS,
      JSON.stringify([
        {
          address: walletAddress,
          type: "eoa",
          path: path ?? DEFAULT_PATH,
        },
      ])
    )
    await setItem(
      PRIVATE_KEYS,
      JSON.stringify({ [walletAddress]: wallet.privateKey })
    )

    if (!user) {
      setWalletAddress(walletAddress)
    }

    setWalletAddress(walletAddress)
    setCreatingWallet(false)
  }

  const importWallet = async (mnemonic: string): Promise<void> => {
    await saveWallet(mnemonic)
    await setItem(BACKUP_DONE, "true")
  }

  const createWallet = async () => {
    const wallet = Wallet.createRandom()
    return await saveWallet(wallet.mnemonic.phrase)
  }

  const deleteWallet = async () => {
    await deleteItem(MNEMONIC)
    await deleteItem(SIGNERS)
    await deleteItem(PRIVATE_KEYS)
    await deleteNonces()
    await deleteTransactions()
    await deleteItem(BACKUP_DONE)
    await deleteItem(BACKUP_DISMISSED)
    setWalletAddress(null)
  }

  /**
   * Must only be used by EIP155RequestHelperUtil, RefreshSession, Swap and Send screens
   * for signing transactions and auth messages.
   * @param address Signer address
   * @param skipAuth Skip faceID: already required to unlock the app.
   * @returns A wallet to sign transactions.
   */
  const getSignerWallet = async ({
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
    const walletData = await getItem(PRIVATE_KEYS)
    if (!walletData) return undefined
    const privateKey = JSON.parse(walletData)[utils.getAddress(address)]
    return new Wallet(privateKey)
  }

  /**
   * Must only be used by Backup screens (Phrase & Test).
   * @param skipAuth for Test screen.
   * @returns mnemonic
   */
  const getMnemonic = async ({
    skipAuth = false,
  }: {
    skipAuth?: boolean
  }) => {
    if (!skipAuth) {
      const { success } = await LocalAuthentication.authenticateAsync()
      if (!success) throw new Error("Authentication needed")
    }
    const mnemonic = await getItem(MNEMONIC)

    if (!mnemonic) throw new Error("Mnemonic not found")
    return mnemonic
  }

  return (
    <UseWalletContext.Provider
      value={{
        walletAddress,
        createWallet,
        importWallet,
        deleteWallet,
        creatingWallet,
        getSignerWallet,
        getMnemonic,
      }}
    >
      {children}
    </UseWalletContext.Provider>
  )
}

export default useWallet
