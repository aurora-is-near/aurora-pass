import { providers } from "ethers"
import { AURORA_CHAINS, EIP155_CHAINS, TEIP155Chain } from "./EIP155Data"
import { getBorealisAuthToken } from "./borealisAuthTokens"

/**
 * Returns a provider with the dApp auth token of the WalletConnect session topic (if available).
 * @param chainId
 * @param topic
 * @returns JsonRpcProvider
 */
export const getBorealisProvider = async (
  chainId: TEIP155Chain,
  topic: string
): Promise<providers.JsonRpcProvider> => {
  if (!AURORA_CHAINS.includes(chainId as any)) {
    return new providers.JsonRpcProvider(
      EIP155_CHAINS[chainId as TEIP155Chain].rpc
    )
  }
  const authToken = await getBorealisAuthToken(topic)
  const provider = new providers.JsonRpcProvider(
    `${EIP155_CHAINS[chainId as TEIP155Chain].rpc}${
      authToken ? `/${authToken}` : ""
    }`
  )
  return provider
}
