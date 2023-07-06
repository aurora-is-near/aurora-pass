import {
  formatJsonRpcError,
  formatJsonRpcResult,
  JsonRpcResult,
} from "@json-rpc-tools/utils"
import { SignClientTypes } from "@walletconnect/types"
import { getSdkError } from "@walletconnect/utils"
import { providers, Wallet } from "ethers"
import {
  getSignParamsMessage,
  getSignTypedDataParamsData,
  isAllowedChain,
} from "./helpers"
import { AURORA_CHAINS, EIP155_SIGNING_METHODS } from "./EIP155Data"
import {
  extractBorealisAuthToken,
  saveBorealisAuthToken,
} from "./borealisSessionAuthTokens"
import { WalletTransaction } from "../types/custom"
import sendAuroraTransaction from "./sendAuroraTransaction"

export type RequestResult = {
  response: JsonRpcResult<string>
  result: { signature: string; tx?: WalletTransaction }
  error?: any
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
  options?: {
    wallet: Wallet
    provider?: providers.JsonRpcProvider
    tx?: WalletTransaction
  }
): Promise<RequestResult> {
  const { params, id, topic } = requestEvent
  const { chainId, request } = params
  const { wallet } = options ?? {}

  if (!wallet) {
    throw new Error("Must provide wallet.")
  }

  if (!isAllowedChain(params.chainId)) {
    throw new Error("Invalid chain for signing.")
  }

  switch (request.method) {
    case EIP155_SIGNING_METHODS.ETH_SIGN:
    case EIP155_SIGNING_METHODS.PERSONAL_SIGN:
      const message = getSignParamsMessage(request.params)
      const authToken = extractBorealisAuthToken(message)

      if (authToken) {
        await saveBorealisAuthToken(topic, authToken)
      }

      const signedMessage = await wallet.signMessage(message)

      return {
        response: formatJsonRpcResult(id, signedMessage),
        result: { signature: signedMessage },
      }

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

      return {
        response: formatJsonRpcResult(id, signedData),
        result: { signature: signedData },
      }

    case EIP155_SIGNING_METHODS.ETH_SEND_TRANSACTION: {
      if (!options?.tx) {
        throw new Error("Wallet must parse tx request.")
      }

      if (!options?.provider) {
        throw new Error("Wallet must provide a borealis provider.")
      }

      if (!AURORA_CHAINS.includes(chainId as any)) {
        throw new Error("Only Aurora networks are compatible with Aurora Pass.")
      }

      const { hash, signedTx, error } = await sendAuroraTransaction({
        tx: options.tx,
        provider: options.provider,
        wallet,
      })

      return {
        response: formatJsonRpcResult(id, hash),
        result: { tx: { ...options.tx, hash }, signature: signedTx },
        error,
      }
    }

    /*
    case EIP155_SIGNING_METHODS.ETH_SIGN_TRANSACTION: {
      const tx = request.params[0]
      const signedTx = await wallet.signTransaction(tx)
      const hash = utils.keccak256(signedTx)
      return {
        response: formatJsonRpcResult(id, signedTx),
        result: { tx: { ...tx, hash }, signature: signedTx },
      }
    }
    */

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

export function unsupportedAccounts(
  request: SignClientTypes.EventArguments["session_request"]
) {
  const { id } = request

  return formatJsonRpcError(id, getSdkError("UNSUPPORTED_ACCOUNTS").message)
}
