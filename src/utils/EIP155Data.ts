/**
 * @desc Refference list of eip155 chains
 * @url https://chainlist.org
 */

import { featureFlags } from "../feature-flags"
import EthIcon from "../icons/EthIcon"
import AuroraInnovation from "../icons/networks/AuroraInnovation"
import AuroraMainnet from "../icons/networks/AuroraMainnet"
import AuroraTestnet from "../icons/networks/AuroraTestnet"
import Goerli from "../icons/networks/Goerli"
import NearMainnet from "../icons/networks/NearMainnet"
import NearTestnet from "../icons/networks/NearTestnet"
import Powergold from "../icons/networks/Powergold"
import Turbo from "../icons/networks/Turbo"

/**
 * Types
 */
export type TEIP155Chain = keyof typeof EIP155_CHAINS
export type AuroraChain =
  | "eip155:1313161554"
  | "eip155:1313161555"
  | "eip155:1313161556"
  | "eip155:1313161560"
  | "eip155:1313161567"
  | "eip155:398"
  | "eip155:397"

/**
 * Chains
 */
export const EIP155_MAINNET_CHAINS = {
  "eip155:1": {
    chainId: 1,
    name: "Ethereum",
    icon: EthIcon,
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
    icon: AuroraMainnet,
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
    icon: AuroraInnovation,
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
    icon: Powergold,
    rpc: "https://powergold.aurora.dev",
    explorer: "https://explorer.powergold.aurora.dev",
    nativeCurrency: {
      decimals: 18,
      name: "Ether",
      symbol: "ETH",
      logoURI: "https://rainbowbridge.app/static/tokens/eth.svg",
    },
  },
  "eip155:1313161567": {
    chainId: 1313161567,
    name: "Turbo",
    icon: Turbo,
    rpc: "https://rpc-0x4e45415f.aurora-cloud.dev",
    explorer: "https://explorer.turbo.aurora.dev",
    nativeCurrency: {
      decimals: 18,
      name: "Turbo",
      symbol: "TURBO",
      logoURI:
        "https://ipfs.io/ipfs/QmXUP4JFNX2ET2vZHh9p4a6wEVC5os13evrWtF65EUfNkn",
    },
  },
  "eip155:397": {
    chainId: 397,
    name: "NEAR Protocol",
    icon: NearMainnet,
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

export const EIP155_TEST_CHAINS = {
  "eip155:5": {
    chainId: 5,
    name: "Ethereum Goerli",
    icon: Goerli,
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
    icon: AuroraTestnet,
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
    icon: NearTestnet,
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
