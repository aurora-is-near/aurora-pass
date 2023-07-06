import { deleteItemAsync, getItemAsync, setItemAsync } from "expo-secure-store"
import { BOREALIS_AUTH_TOKENS } from "./constants"

// NOTE: dApps can share session auth tokens with AP via eth_sign as part of
// a login message. Transactions sent with this authToken are sponsored by the
// dApp.

export const BOREALIS_AUTH_TOKEN_PREFIX = "BOREALIS_AUTH_TOKEN="
const SIGN_MESSAGE_PATTERN = new RegExp(
  `^${BOREALIS_AUTH_TOKEN_PREFIX}([0-9a-zA-Z]{44})`
)

export const extractBorealisAuthToken = (message: string): string | null => {
  const match = message.match(SIGN_MESSAGE_PATTERN)

  return match ? match[1] : null
}

export const saveBorealisAuthToken = async (
  topic: string,
  borealisAuthToken: string
) => {
  const authTokens = JSON.parse(
    (await getItemAsync(BOREALIS_AUTH_TOKENS)) ?? "{}"
  )

  authTokens[topic] = borealisAuthToken
  await setItemAsync(BOREALIS_AUTH_TOKENS, JSON.stringify(authTokens))
}

export const getBorealisAuthToken = async (
  topic: string
): Promise<string | null> => {
  const authTokens = JSON.parse(
    (await getItemAsync(BOREALIS_AUTH_TOKENS)) ?? "{}"
  )

  return authTokens[topic] ?? null
}

export const deleteBorealisAuthToken = async (topic: string) => {
  const authTokens = JSON.parse(
    (await getItemAsync(BOREALIS_AUTH_TOKENS)) ?? "{}"
  )

  delete authTokens[topic]
  await setItemAsync(BOREALIS_AUTH_TOKENS, JSON.stringify(authTokens))
}

export const deleteAllBorealisAuthTokens = async () => {
  await deleteItemAsync(BOREALIS_AUTH_TOKENS)
}
