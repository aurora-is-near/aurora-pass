import { Wallet, utils } from "ethers"
import { AURORA_CHAINS, TEIP155Chain } from "./EIP155Data"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { SavedTransaction, WalletTransaction } from "../types/custom"
import * as Linking from "expo-linking"
import { NONCES_BY_CHAIN_ID, TRANSACTIONS } from "./constants"

/**
 * Converts hex to utf8 string if it is valid bytes
 */
export const convertHexToUtf8 = (value: string) => {
  if (utils.isHexString(value)) {
    return utils.toUtf8String(value)
  }

  return value
}

/**
 * Gets message from various signing request methods by filtering out
 * a value that is not an address (thus is a message).
 * If it is a hex string, it gets converted to utf8 string
 */
export const getSignParamsMessage = (params: string[]) => {
  const message = params.filter((p) => !utils.isAddress(p))[0]

  return convertHexToUtf8(message)
}

/**
 * Gets data from various signTypedData request methods by filtering out
 * a value that is not an address (thus is data).
 * If data is a string convert it to object
 */
export function getSignTypedDataParamsData(params: string[]) {
  const data = params.filter((p) => !utils.isAddress(p))[0]

  if (typeof data === "string") {
    return JSON.parse(data)
  }

  return data
}

export const capitalizeFirstLetter = (string: string) => {
  return string.charAt(0).toUpperCase() + string.slice(1)
}

export const getRefreshTokenFromUrl = (url: string) => {
  const { queryParams } = Linking.parse(url.replace("#", "?"))
  const refreshToken = queryParams?.refresh_token

  if (!refreshToken || typeof refreshToken !== "string") return ""

  return refreshToken
}

export const midTruncate = (string = "", maxLength = 16) => {
  if (!string) return string
  if (string.length <= maxLength) return string

  var charsToShow = maxLength - 3,
    frontChars = Math.ceil(charsToShow / 2),
    backChars = Math.floor(charsToShow / 2)

  return `${string.slice(0, frontChars)}…${string.slice(-backChars)}`
}

export const isAllowedChain = (chainId: string): boolean => {
  return true // Temporarily allow other chains for testing on https://react-app.walletconnect.com/
  return AURORA_CHAINS.includes(chainId as any)
}

export const getLatestNonce = async (
  address: string,
  chainId: TEIP155Chain
): Promise<number> => {
  const nonces = JSON.parse(
    (await AsyncStorage.getItem(NONCES_BY_CHAIN_ID)) ?? "{}"
  )
  const nonce = nonces[address]?.[chainId] ?? 0
  return nonce
}

export const saveLatestNonce = async (
  address: string,
  chainId: TEIP155Chain,
  nonce: number
) => {
  const nonces = JSON.parse(
    (await AsyncStorage.getItem(NONCES_BY_CHAIN_ID)) ?? "{}"
  )
  if (!nonces[address]) nonces[address] = {}
  nonces[address][chainId] = nonce
  await AsyncStorage.setItem(NONCES_BY_CHAIN_ID, JSON.stringify(nonces))
}

export const deleteNonces = async () => {
  await AsyncStorage.removeItem(NONCES_BY_CHAIN_ID)
}

export const saveTransaction = async (transaction: SavedTransaction) => {
  const transactions = JSON.parse(
    (await AsyncStorage.getItem(TRANSACTIONS)) ?? "[]"
  )
  const allTransactions = [...transactions, transaction]
  await AsyncStorage.setItem(TRANSACTIONS, JSON.stringify(allTransactions))
}

export const deleteTransactions = async () => {
  await AsyncStorage.removeItem(TRANSACTIONS)
}

export const getTransactions = async (): Promise<SavedTransaction[]> => {
  const transactions = JSON.parse(
    (await AsyncStorage.getItem(TRANSACTIONS)) ?? "[]"
  )
  const exampleTransactions: SavedTransaction[] = [
    {
      hash: "0x1",
      type: "swap",
      fromToken: {
        symbol: "AURORA",
        address: "",
        name: "",
        decimals: 18,
        logoURI: "",
      },
      fromAmount: "",
      toToken: {
        symbol: "ETH",
        address: "",
        name: "",
        decimals: 18,
        logoURI: "",
      },
      toAmount: "543200000000000000",
      status: "failed",
      date: new Date().toISOString(),
      tx: {} as WalletTransaction,
    },
    {
      hash: "0x2",
      type: "send",
      token: {
        symbol: "AURORA",
        address: "",
        name: "",
        decimals: 18,
        logoURI: "",
      },
      amount: "1000000000000000000000",
      status: "succeded",
      date: new Date().toISOString(),
      tx: {} as WalletTransaction,
    },
    {
      hash: "0x3",
      type: "swap",
      fromAmount: "",
      fromToken: {
        symbol: "ETH",
        address: "",
        name: "",
        decimals: 18,
        logoURI: "",
      },
      toToken: {
        symbol: "AURORA",
        address: "",
        name: "",
        decimals: 18,
        logoURI: "",
      },
      toAmount: "100432000000000000000",
      status: "succeded",
      date: new Date().toISOString(),
      tx: {} as WalletTransaction,
    },
    {
      hash: "0x4",
      type: "receive",
      token: {
        symbol: "AURORA",
        address: "",
        name: "",
        decimals: 18,
        logoURI: "",
      },
      amount: "500000000000000000000",
      status: "succeded",
      date: new Date().toISOString(),
      tx: {} as WalletTransaction,
    },
    {
      hash: "0x5",
      type: "dapp",
      status: "succeded",
      date: new Date().toISOString(),
      tx: {} as WalletTransaction,
      dappName: "Web2 app name",
      dappUrl: "https://web2.com",
      dappIcon:
        "https://rainbow-bridge-next-testnet-git-pa-wc-v2-auroraisnear.vercel.app/static/apple-icon-180x180.png",
    },
  ]
  return [...exampleTransactions, ...transactions]
}
