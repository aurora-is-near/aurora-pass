import { BigNumber } from "ethers"
import { Token } from "../src/types/custom"
import { mockTokenInfo } from "./mock-token-info"

export const mockToken: Token = {
  ...mockTokenInfo,
  balance: BigNumber.from(42),
  chain: "eip155:1313161554",
}
