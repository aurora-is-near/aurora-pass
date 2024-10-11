import { utils } from "ethers"
import { AURORA_CHAINS, AuroraChain, EIP155_CHAINS } from "./EIP155Data"
import { SavedTransaction } from "../types/custom"
import { AURORA_PROTOCOL, ETHEREUM_PROTOCOL } from "./constants"
import { QrCodeParsingError } from "../errors"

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

// Remove https:// or http:// and a trailing slash from the URL
export const getDisplayUrl = (url: string) =>
  url.replace(/(^\w+:|^)\/\//, "").replace(/\/$/, "")

export const midTruncate = (
  string: string | null | undefined,
  maxLength = 12
) => {
  if (!string) {
    return string
  }

  if (string.length <= maxLength) {
    return string
  }

  const charsToShow = maxLength - 3,
    frontChars = Math.ceil(charsToShow / 2) + 1,
    backChars = Math.floor(charsToShow / 2)

  return `${string.slice(0, frontChars)}…${string.slice(-backChars)}`
}

export const isAllowedChain = (chainId: string): boolean => {
  return AURORA_CHAINS.includes(chainId as any)
}

const isEip155Chain = (
  chainId: string
): chainId is keyof typeof EIP155_CHAINS => chainId in EIP155_CHAINS

export const findChainDetails = (chainId: string | number) => {
  const chainIdStr = chainId.toString()
  const prefixedChainId = chainIdStr.startsWith("eip155:")
    ? chainIdStr
    : `eip155:${chainId}`

  return isEip155Chain(prefixedChainId)
    ? EIP155_CHAINS[prefixedChainId]
    : undefined
}

export const getTransactionSymbol = (transaction: SavedTransaction) => {
  if (transaction.type === "swap") {
    return transaction.toToken?.symbol
  }

  return transaction.token?.symbol
}

export const extractEOAAddress = (str: string) => {
  const addressRegex = /0x([0-9a-fA-F]{40})/i
  const matches = str.match(addressRegex)

  if (matches && matches.length >= 1) {
    const address = matches[0]

    if (utils.isAddress(address.toLowerCase())) {
      return address
    }
  }

  return null
}

export const hasEthereumProtocol = (str: string) =>
  str.startsWith(ETHEREUM_PROTOCOL)

const isAuroraChain = (chainId?: string): chainId is AuroraChain =>
  typeof chainId === "string" &&
  AURORA_CHAINS.some((auroraChain) => auroraChain.split(":")[1] === chainId)

/**
 * Parses the Ethereum address from a QR code string.
 *
 * We require the chain ID as if it is not there it means Ethereum Mainnet by
 * default, which AP doesn't support. Without this we had some issues with users
 * losing their funds.
 * @see https://github.com/ethereum/ercs/blob/master/ERCS/erc-681.md
 */
export const extractEOAAddressFromQrCode = (str: string): string => {
  if (!/^.+:/.test(str)) {
    throw new QrCodeParsingError("No protocol was specified.")
  }

  if (
    ![AURORA_PROTOCOL, ETHEREUM_PROTOCOL].some((protocol) =>
      str.startsWith(protocol)
    )
  ) {
    throw new QrCodeParsingError("That is not a known protocol.")
  }

  const { protocol, pathname, searchParams } = new URL(str)
  const [address, ...restParts] = pathname.split(/@|\//g)
  const chainId = pathname.includes("@") ? restParts[0] : undefined
  const isAuroraProtocol = protocol === AURORA_PROTOCOL

  if (!chainId && !isAuroraProtocol) {
    throw new QrCodeParsingError(
      "No chain ID was provided and the default of Ethereum Mainnet is not supported.",
      "You can only send assets on the Aurora networks and the NEAR Protocol."
    )
  }

  if (!isAuroraChain(chainId) && !isAuroraProtocol) {
    throw new QrCodeParsingError(
      `The provided chain ID ${chainId ?? "1"} is not supported.`,
      "You can only send assets on the Aurora networks and the NEAR Protocol."
    )
  }

  const toAddress = searchParams.get("address") ?? address
  const eoaAddress = extractEOAAddress(toAddress)

  if (!eoaAddress) {
    throw new QrCodeParsingError(
      "That is not a valid Ethereum address.",
      "You can only send assets to Ethereum addresses on the Aurora networks and the NEAR Protocol."
    )
  }

  return eoaAddress
}
