export const isValidUri = (uri?: string): boolean => {
  if (!uri) {
    return false
  }

  let url: URL

  try {
    url = new URL(uri)
  } catch {
    return false
  }

  return url.pathname.endsWith("@2") && url.searchParams.has("relay-protocol")
}
