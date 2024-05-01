import { isValidUri } from "./validation"

describe("isValidUri", () => {
  it.each([
    "wc:0123@2?relay-protocol=irn&symKey=abc",
    "wc:0123@2?symKey=abc&relay-protocol=irn",
    "wc:0123@2?expiryTimestamp=1712683132&relay-protocol=irn&symKey=abc",
  ])("parses %p as a valid URI", async (uri) => {
    expect(isValidUri(uri)).toBe(true)
  })

  it.each([
    "wc:123@1?bridge=https%3A%2F%2Fr.bridge.walletconnect.org&key=123",
    "wc:0123?relay-protocol=irn&symKey=abc",
    "wc:0123@42?relay-protocol=irn&symKey=abc",
  ])("parses %p as an invalid URI", async (uri) => {
    expect(isValidUri(uri)).toBe(false)
  })
})
