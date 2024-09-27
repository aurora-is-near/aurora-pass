import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react"
import { utils, Wallet } from "ethers"
import AsyncStorage from "@react-native-async-storage/async-storage"
import {
  BACKUP_DISMISSED,
  BACKUP_DONE,
  MNEMONIC,
  PRIVATE_KEYS,
  SIGNERS,
} from "../utils/constants"
import { deleteNonces } from "../utils/localNonces"
import { deleteTransactions } from "../utils/localTransactions"
import { useSecureUserStorage } from "./useSecureUserStorage"
import { useUserProfile } from "./useUserProfile"
import { useLocalAuthentication } from "./useLocalAuthentication"
import { useSession } from "../providers/SessionProvider"
import { logger } from "../logger"

type GetMnemonicOptions = {
  alwaysAuthenticate?: boolean
}

export type UseWalletContextType = {
  walletAddress: string | null | undefined
  createWallet: () => Promise<void>
  importWallet: (mnemonic: string) => Promise<void>
  deleteWallet: () => Promise<void>
  getSignerWallet: (opts: { address: string }) => Promise<Wallet | undefined>
  getMnemonic: (opts?: GetMnemonicOptions) => Promise<string>
}

const DEFAULT_PATH = "m/44'/60'/0'/0/0"

export const UseWalletContext = createContext({} as UseWalletContextType)

const useWallet = () => {
  const context = useContext(UseWalletContext)

  if (!context) {
    throw new Error("useWallet must be used within useWalletContext")
  }

  return context
}

export const UseWalletProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useSession()
  const { getItem, setItem, deleteItem } = useSecureUserStorage()
  const { updateUserProfile, userProfile } = useUserProfile()

  const { authenticate } = useLocalAuthentication()
  const [walletAddress, setWalletAddress] = useState<string>()

  useEffect(() => {
    // If there is no user yet we can't access the secure user storage. Also
    // clear the address in case we sign out and in again as a different user.
    if (!user) {
      setWalletAddress(undefined)

      return
    }

    ;(async () => {
      const signers = await getItem(SIGNERS)

      if (!signers) {
        setWalletAddress(undefined)
        return
      }

      const walletAddress = JSON.parse(signers)[0].address

      setWalletAddress(walletAddress)
    })()
  }, [getItem, userProfile, user])

  const updateWalletAddress = useCallback(
    (walletAddress: string | null) => {
      updateUserProfile({ wallet_address: walletAddress })
    },
    [updateUserProfile]
  )

  const saveWallet = useCallback(
    async (mnemonic: string, path?: string): Promise<void> => {
      const wallet = Wallet.fromMnemonic(mnemonic, path ?? DEFAULT_PATH)

      const walletAddress = utils.getAddress(wallet.address)
      setWalletAddress(walletAddress)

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

      updateWalletAddress(walletAddress)
    },
    [setItem, updateWalletAddress]
  )

  const importWallet = useCallback(
    async (mnemonic: string): Promise<void> => {
      await saveWallet(mnemonic)
      await AsyncStorage.setItem(BACKUP_DONE, "true")
    },
    [saveWallet]
  )

  const createWallet = useCallback(async () => {
    const wallet = Wallet.createRandom()

    await saveWallet(wallet.mnemonic.phrase)
  }, [saveWallet])

  const deleteWallet = useCallback(async () => {
    await Promise.all([
      deleteItem(MNEMONIC),
      deleteItem(SIGNERS),
      deleteItem(PRIVATE_KEYS),
      deleteNonces(),
      deleteTransactions(),
      AsyncStorage.removeItem(BACKUP_DONE),
      AsyncStorage.removeItem(BACKUP_DISMISSED),
    ])
    updateWalletAddress(null)
  }, [deleteItem, updateWalletAddress])

  /**
   * Must only be used by EIP155RequestHelperUtil, RefreshSession, Swap and Send screens
   * for signing transactions and auth messages.
   * @param address Signer address
   * @returns A wallet to sign transactions.
   */
  const getSignerWallet = useCallback(
    async ({ address }: { address: string }) => {
      await authenticate()

      const walletData = await getItem(PRIVATE_KEYS)

      if (!walletData) {
        return undefined
      }

      const privateKey = JSON.parse(walletData)[utils.getAddress(address)]

      return new Wallet(privateKey)
    },
    [authenticate, getItem]
  )

  /**
   * Must only be used by Backup screens (Phrase & Test).
   * @returns mnemonic
   */
  const getMnemonic = useCallback(
    async ({ alwaysAuthenticate }: GetMnemonicOptions = {}) => {
      await authenticate({ alwaysAuthenticate })

      const mnemonic = await getItem(MNEMONIC)

      if (!mnemonic) {
        throw new Error("Mnemonic not found")
      }

      return mnemonic
    },
    [authenticate, getItem]
  )

  const validateWallet = useCallback(async () => {
    if (!userProfile) {
      return
    }

    let localData: (string | null)[] = []

    try {
      localData = await Promise.all([
        getItem(MNEMONIC),
        getItem(SIGNERS),
        getItem(PRIVATE_KEYS),
      ])
    } catch (error) {
      logger.error(error)

      return
    }

    // Any data stored locally, such as the mnemonic, may have been deleted if
    // the user uninstalled and re-installed the app, or cleared local storage.
    const hasLocalData = localData.every((item) => !!item)

    // If the wallet is not valid, delete it. This will kick the user back to
    // the wallet creation stack.
    if (!hasLocalData) {
      deleteWallet()
    }
  }, [getItem, userProfile, deleteWallet])

  useEffect(() => {
    void validateWallet()
  }, [userProfile, validateWallet])

  return (
    <UseWalletContext.Provider
      value={{
        walletAddress,
        createWallet,
        importWallet,
        deleteWallet,
        getSignerWallet,
        getMnemonic,
      }}
    >
      {children}
    </UseWalletContext.Provider>
  )
}

export default useWallet
