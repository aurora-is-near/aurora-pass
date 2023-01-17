import { utils } from "ethers"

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
