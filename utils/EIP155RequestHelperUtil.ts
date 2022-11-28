import { getSignParamsMessage } from "./helpers"
import { formatJsonRpcError, formatJsonRpcResult } from "@json-rpc-tools/utils"
import { SignClientTypes } from "@walletconnect/types"
import { getSdkError } from "@walletconnect/utils"
import { getWallet } from "./walletUtil"

export async function approveEIP155Request(
  requestEvent: SignClientTypes.EventArguments["session_request"]
) {
  const { params, id } = requestEvent
  const { request } = params

  const wallet = await getWallet()

  if (!wallet) throw new Error("No wallet found")

  switch (request.method) {
    case "eth_sign":
    case "personal_sign":
      const message = getSignParamsMessage(request.params)
      const signedMessage = await wallet.signMessage(message)
      return formatJsonRpcResult(id, signedMessage)

    default:
      throw new Error(getSdkError("INVALID_METHOD").message)
  }
}

export function rejectEIP155Request(
  request: SignClientTypes.EventArguments["session_request"]
) {
  const { id } = request

  return formatJsonRpcError(id, getSdkError("USER_REJECTED_METHODS").message)
}
