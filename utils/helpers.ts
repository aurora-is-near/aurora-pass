import { utils } from "ethers"
import { AURORA_CHAINS } from "./EIP155Data"
import AsyncStorage from "@react-native-async-storage/async-storage"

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
  return AURORA_CHAINS.includes(chainId)
}

export const getLatestNonce = async (address: string): Promise<number> => {
  const nonces = JSON.parse((await AsyncStorage.getItem("@nonces")) ?? "{}")
  const nonce = nonces[address] ?? 0
  return nonce
}

export const saveLatestNonce = async (address: string, nonce: number) => {
  const nonces = JSON.parse((await AsyncStorage.getItem("@nonces")) ?? "{}")
  nonces[address] = nonce
  await AsyncStorage.setItem("@nonces", JSON.stringify(nonces))
}
