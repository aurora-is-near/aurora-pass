import { providers } from "ethers"
import { AURORA_CHAINS, EIP155_CHAINS, TEIP155Chain } from "./EIP155Data"
import { getBorealisAuthToken } from "./borealisAuthTokens"

/**
 * Returns a provider with the dApp auth token of the WalletConnect session topic (if available).
 * @param chainId
 * @param topic
 * @returns JsonRpcProvider
 */
export const getBorealisProvider = async ({
  chainId,
  topic,
  walletAuthToken,
}: {
  chainId: TEIP155Chain
  topic: string
  walletAuthToken?: string | null
}): Promise<providers.JsonRpcProvider> => {
  if (!AURORA_CHAINS.includes(chainId as any)) {
    return new providers.JsonRpcProvider(
      EIP155_CHAINS[chainId as TEIP155Chain].rpc
    )
  }
  const dappAuthToken = await getBorealisAuthToken(topic)
  const provider = new providers.JsonRpcProvider(
    `${EIP155_CHAINS[chainId as TEIP155Chain].rpc}${
      walletAuthToken || dappAuthToken
        ? `/${dappAuthToken ?? walletAuthToken}`
        : ""
    }`
  )
  return provider
}
