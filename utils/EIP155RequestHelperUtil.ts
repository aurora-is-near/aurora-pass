import { AURORA_PLUS_API_KEY } from "@env"
import {
  JsonRpcResult,
  formatJsonRpcError,
  formatJsonRpcResult,
} from "@json-rpc-tools/utils"
import { SignClientTypes } from "@walletconnect/types"
import { getSdkError } from "@walletconnect/utils"
import { providers, Wallet, utils } from "ethers"
import { getItemAsync } from "expo-secure-store"
import {
  getSignParamsMessage,
  getSignTypedDataParamsData,
  isAllowedChain,
} from "./helpers"
import {
  AURORA_CHAINS,
  EIP155_SIGNING_METHODS,
  TEIP155Chain,
} from "./EIP155Data"
import {
  extractBorealisAuthToken,
  saveBorealisAuthToken,
} from "./borealisAuthTokens"
import { getBorealisProvider } from "./provider"
import { WalletTransaction } from "../types/custom"
import { getSignerWallet } from "../hooks/useWallet"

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
  options?: { tx?: WalletTransaction; walletAddress: string }
): Promise<RequestResult> {
  const { params, id, topic } = requestEvent
  const { chainId, request } = params

  if (!options?.walletAddress)
    throw new Error("Wallet must provide walletAddress.")
  const wallet = await getSignerWallet(options.walletAddress)

  if (!wallet) throw new Error("No wallet found")
  if (!isAllowedChain(params.chainId))
    throw new Error("Invalid chain for signing.")

  switch (request.method) {
    case EIP155_SIGNING_METHODS.ETH_SIGN:
    case EIP155_SIGNING_METHODS.PERSONAL_SIGN:
      const message = getSignParamsMessage(request.params)
      const authToken = extractBorealisAuthToken(message)
      if (authToken) await saveBorealisAuthToken(topic, authToken)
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
      if (!options?.tx) throw new Error("Wallet must parse tx request.")
      if (!AURORA_CHAINS.includes(chainId))
        throw new Error("Only Aurora networks are compatible with Aurora Pass.")

      // NOTE: use api key for testing until account based free tx available in infra.
      if (!AURORA_PLUS_API_KEY)
        throw new Error("Set AURORA_PLUS_API_KEY in .env")
      await saveBorealisAuthToken(topic, AURORA_PLUS_API_KEY) // TODO delete

      // NOTE: If available, use the auth token of the connected dApp sponsoring tx fees.
      const provider = await getBorealisProvider(chainId as TEIP155Chain, topic)
      const connectedWallet = wallet.connect(provider)
      const signedTx = await connectedWallet.signTransaction(options.tx)
      const hash = utils.keccak256(signedTx)
      try {
        await provider.sendTransaction(signedTx)
        return {
          response: formatJsonRpcResult(id, hash),
          result: { tx: { ...options.tx, hash }, signature: signedTx },
        }
      } catch (error: any) {
        console.error(error)
        // NOTE: throw when tx not sent, return error and tx hash when sent.
        if (
          !error?.body ||
          [
            "Gas price too low",
            "intrinsic gas too low",
            "Internal Error",
            "ERR_INCORRECT_NONCE",
            "Out Of Fund",
          ].some((err) => error.body.includes(err))
        ) {
          // TODO: check error message of new infra.
          throw error
        }
        return {
          response: formatJsonRpcResult(id, hash),
          result: { tx: { ...options.tx, hash }, signature: signedTx },
          error,
        }
      }
    }

    case EIP155_SIGNING_METHODS.ETH_SIGN_TRANSACTION: {
      const tx = request.params[0]
      const signedTx = await wallet.signTransaction(tx)
      const hash = utils.keccak256(signedTx)
      return {
        response: formatJsonRpcResult(id, signedTx),
        result: { tx: { ...tx, hash }, signature: signedTx },
      }
    }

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
