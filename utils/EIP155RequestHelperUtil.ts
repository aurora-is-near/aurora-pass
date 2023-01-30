import {
  getSignParamsMessage,
  getSignTypedDataParamsData,
  isAllowedChain,
} from "./helpers"
import { formatJsonRpcError, formatJsonRpcResult } from "@json-rpc-tools/utils"
import { SignClientTypes } from "@walletconnect/types"
import { getSdkError } from "@walletconnect/utils"
import { providers, ethers } from "ethers"
import { getItemAsync } from "expo-secure-store"
import {
  EIP155_CHAINS,
  EIP155_SIGNING_METHODS,
  TEIP155Chain,
} from "./EIP155Data"

const getWallet = async () => {
  const walletData = await getItemAsync("wallet")

  if (!walletData) return undefined

  const { privateKey } = JSON.parse(walletData)

  return new ethers.Wallet(privateKey)
}

/**
 * Execute request methods.
 * eth_sendTransaction method must provide the parsed options.walletTransaction
 * containing nonce and gas settings approved by the user.
 * @param requestEvent Raw WalletConnect request.
 * @param options { walletTransaction }
 * @returns JsonRpcResult<string>
 */
export async function approveEIP155Request(
  requestEvent: SignClientTypes.EventArguments["session_request"],
  options?: { walletTransaction: any }
) {
  const { params, id } = requestEvent
  const { chainId, request } = params

  const wallet = await getWallet()

  if (!wallet) throw new Error("No wallet found")
  if (!isAllowedChain(params.chainId))
    throw new Error("Invalid chain for signing.")

  switch (request.method) {
    case EIP155_SIGNING_METHODS.ETH_SIGN:
    case EIP155_SIGNING_METHODS.PERSONAL_SIGN:
      const message = getSignParamsMessage(request.params)
      const signedMessage = await wallet.signMessage(message)
      return formatJsonRpcResult(id, signedMessage)

    case EIP155_SIGNING_METHODS.ETH_SIGN_TYPED_DATA:
    case EIP155_SIGNING_METHODS.ETH_SIGN_TYPED_DATA_V3:
    case EIP155_SIGNING_METHODS.ETH_SIGN_TYPED_DATA_V4:
      const {
        domain,
        types,
        message: data,
      } = getSignTypedDataParamsData(request.params)
      // https://github.com/ethers-io/ethers.js/issues/687#issuecomment-714069471
      delete types.EIP712Domain
      const signedData = await wallet._signTypedData(domain, types, data)
      return formatJsonRpcResult(id, signedData)

    case EIP155_SIGNING_METHODS.ETH_SEND_TRANSACTION:
      if (!options?.walletTransaction)
        throw new Error("Wallet must parse tx request.")

      const provider = new providers.JsonRpcProvider(
        EIP155_CHAINS[chainId as TEIP155Chain].rpc
      )
      const connectedWallet = wallet.connect(provider)

      const { hash } = await connectedWallet.sendTransaction(
        options.walletTransaction
      )
      return formatJsonRpcResult(id, hash)

    case EIP155_SIGNING_METHODS.ETH_SIGN_TRANSACTION:
      const signTransaction = request.params[0]
      const signature = await wallet.signTransaction(signTransaction)
      return formatJsonRpcResult(id, signature)

    default:
      throw new Error(getSdkError("INVALID_METHOD").message)
  }
}

export function rejectEIP155Request(
  request: SignClientTypes.EventArguments["session_request"]
) {
  const { id } = request

  return formatJsonRpcError(id, getSdkError("USER_REJECTED").message)
}

export function unsupportedChains(
  request: SignClientTypes.EventArguments["session_request"]
) {
  const { id } = request

  return formatJsonRpcError(id, getSdkError("UNSUPPORTED_CHAINS").message)
}

export function unsupportedMethods(
  request: SignClientTypes.EventArguments["session_request"]
) {
  const { id } = request

  return formatJsonRpcError(id, getSdkError("UNSUPPORTED_METHODS").message)
}
