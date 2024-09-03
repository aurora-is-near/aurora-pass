/**
 * @desc Refference list of eip155 chains
 * @url https://chainlist.org
 */

import { featureFlags } from "../feature-flags"

/**
 * Types
 */
export type TEIP155Chain = keyof typeof EIP155_CHAINS
export type AuroraChain =
  | "eip155:1313161554"
  | "eip155:1313161555"
  | "eip155:1313161556"
  | "eip155:1313161560"
  | "eip155:398"
  | "eip155:397"

/**
 * Chains
 */
export const EIP155_MAINNET_CHAINS = {
  "eip155:1": {
    chainId: 1,
    name: "Ethereum",
    logo: "/chain-logos/eip155-1.png", // TODO
    rpc: "https://cloudflare-eth.com/",
    explorer: "https://etherscan.io",
    nativeCurrency: {
      decimals: 18,
      name: "Ether",
      symbol: "ETH",
      logoURI: "https://rainbowbridge.app/static/tokens/eth.svg",
    },
  },
  "eip155:1313161554": {
    chainId: 1313161554,
    name: "Aurora Mainnet",
    logo: "/chain-logos/eip155-1.png", // TODO
    rpc: featureFlags.getAsBoolean("legacy_rpc")
      ? `https://new-mainnet.aurora.dev`
      : `https://mainnet.aurora.dev`,
    explorer: "https://explorer.aurora.dev",
    nativeCurrency: {
      decimals: 18,
      name: "Ether",
      symbol: "ETH",
      logoURI: "https://rainbowbridge.app/static/tokens/eth.svg",
    },
  },
  "eip155:1313161556": {
    chainId: 1313161556,
    name: "Aurora Innovation Silo",
    logo: "/chain-logos/eip155-1.png", // TODO
    rpc: `https://innovation.aurora.dev`,
    explorer: "https://explorer.innovation.aurora.dev",
    nativeCurrency: {
      decimals: 18,
      name: "InnoToken",
      symbol: "INNO",
      logoURI: "https://auroracloud.dev/static/tokens/INNO.svg",
    },
  },
  "eip155:1313161560": {
    chainId: 1313161560,
    name: "PowerGold",
    logo: "/chain-logos/eip155-1.png", // TODO
    rpc: "https://powergold.aurora.dev",
    explorer: "https://explorer.powergold.aurora.dev",
    nativeCurrency: {
      decimals: 18,
      name: "Ether",
      symbol: "ETH",
      logoURI: "https://rainbowbridge.app/static/tokens/eth.svg",
    },
  },
}

export const EIP155_TEST_CHAINS = {
  "eip155:5": {
    chainId: 5,
    name: "Ethereum Goerli",
    logo: "/chain-logos/eip155-1.png", // TODO
    rgb: "99, 125, 234",
    rpc: "https://goerli.infura.io/v3/9aa3d95b3bc440fa88ea12eaa4456161",
    explorer: "https://goerli.etherscan.io",
    nativeCurrency: {
      decimals: 18,
      name: "Goerli Ether",
      symbol: "GoerliETH",
      logoURI: "https://rainbowbridge.app/static/tokens/eth.svg",
    },
  },
  "eip155:1313161555": {
    chainId: 1313161555,
    name: "Aurora Testnet",
    logo: "/chain-logos/eip155-1.png", // TODO
    rgb: "99, 125, 234",
    rpc: `https://testnet.aurora.dev`,
    explorer: "https://explorer.testnet.aurora.dev",
    nativeCurrency: {
      decimals: 18,
      name: "Sepolia Ether",
      symbol: "SepoliaETH",
      logoURI: "https://rainbowbridge.app/static/tokens/eth.svg",
    },
  },
  "eip155:398": {
    chainId: 398,
    name: "NEAR Protocol Testnet",
    logo: "/chain-logos/eip155-1.png", // TODO
    rgb: "99, 125, 234",
    rpc: "https://eth-rpc.testnet.near.org",
    explorer: "https://eth-explorer-testnet.near.org",
    nativeCurrency: {
      decimals: 18,
      name: "NEAR",
      symbol: "NEAR",
      logoURI: "https://rainbowbridge.app/static/tokens/near.svg",
    },
  },
  "eip155:397": {
    chainId: 397,
    name: "NEAR Protocol",
    logo: "/chain-logos/eip155-1.png", // TODO
    rgb: "99, 125, 234",
    rpc: "https://eth-rpc.mainnet.near.org",
    explorer: "https://eth-explorer.near.org",
    nativeCurrency: {
      decimals: 18,
      name: "NEAR",
      symbol: "NEAR",
      logoURI: "https://rainbowbridge.app/static/tokens/near.svg",
    },
  },
}

export const EIP155_CHAINS = { ...EIP155_MAINNET_CHAINS, ...EIP155_TEST_CHAINS }

export const AURORA_CHAINS: AuroraChain[] = [
  "eip155:1313161554",
  "eip155:1313161555",
  "eip155:1313161556",
  "eip155:1313161560",
  "eip155:398",
  "eip155:397",
]
export const TESTNET_CHAINS = Object.keys(EIP155_TEST_CHAINS)

/**
 * Methods
 */
export const EIP155_SIGNING_METHODS = {
  ETH_SIGN: "eth_sign",
  PERSONAL_SIGN: "personal_sign",
  ETH_SIGN_TYPED_DATA: "eth_signTypedData",
  ETH_SIGN_TYPED_DATA_V3: "eth_signTypedData_v3",
  ETH_SIGN_TYPED_DATA_V4: "eth_signTypedData_v4",
  ETH_SEND_TRANSACTION: "eth_sendTransaction",
}
