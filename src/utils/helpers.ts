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

export const midTruncate = (string = "", maxLength = 12) => {
  if (!string) return string
  if (string.length <= maxLength) return string

  var charsToShow = maxLength - 3,
    frontChars = Math.ceil(charsToShow / 2) + 1,
    backChars = Math.floor(charsToShow / 2)

  return `${string.slice(0, frontChars)}…${string.slice(-backChars)}`
}

export const isAllowedChain = (chainId: string): boolean => {
  return true // Temporarily allow other chains for testing on https://react-app.walletconnect.com/
  return AURORA_CHAINS.includes(chainId as any)
}

export const getTransactionSymbol = (transaction: SavedTransaction) => {
  if (transaction.type === "swap") {
    return transaction.toToken?.symbol
  }

  return transaction.token?.symbol
}
