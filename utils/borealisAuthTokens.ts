import { deleteItemAsync, getItemAsync, setItemAsync } from "expo-secure-store"

export const BOREALIS_AUTH_TOKEN_PREFIX = "BOREALIS_AUTH_TOKEN="
const SIGN_MESSAGE_PATTERN = new RegExp(
  `^${BOREALIS_AUTH_TOKEN_PREFIX}([0-9a-zA-Z]{44})`
)
const borealisAuthTokenKey = "@borealisAuthTokens"

export const extractBorealisAuthToken = (message: string): string | null => {
  const match = message.match(SIGN_MESSAGE_PATTERN)
  return match ? match[1] : null
}

export const saveBorealisAuthToken = async (
  topic: string,
  borealisAuthToken: string
) => {
  const authTokens = JSON.parse(
    (await getItemAsync(borealisAuthTokenKey)) ?? "{}"
  )
  authTokens[topic] = borealisAuthToken
  await setItemAsync(borealisAuthTokenKey, JSON.stringify(authTokens))
}

export const getBorealisAuthToken = async (
  topic: string
): Promise<string | null> => {
  const authTokens = JSON.parse(
    (await getItemAsync(borealisAuthTokenKey)) ?? "{}"
  )
  return authTokens[topic] ?? null
}

export const deleteBorealisAuthToken = async (topic: string) => {
  const authTokens = JSON.parse(
    (await getItemAsync(borealisAuthTokenKey)) ?? "{}"
  )
  delete authTokens[topic]
  await setItemAsync(borealisAuthTokenKey, JSON.stringify(authTokens))
}

export const deleteAllBorealisAuthTokens = async () => {
  await deleteItemAsync(borealisAuthTokenKey)
}
