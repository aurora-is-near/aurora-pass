import { AURORA_PLUS_API_KEY } from "@env"

/**
 * @desc Refference list of eip155 chains
 * @url https://chainlist.org
 */

/**
 * Types
 */
export type TEIP155Chain = keyof typeof EIP155_CHAINS

/**
 * Chains
 */
export const EIP155_MAINNET_CHAINS = {
  "eip155:1": {
    chainId: 1,
    name: "Ethereum",
    logo: "/chain-logos/eip155-1.png", // TODO
    rgb: "99, 125, 234",
    rpc: "https://cloudflare-eth.com/",
  },
  "eip155:1313161554": {
    chainId: 1313161554,
    name: "Aurora Mainnet",
    logo: "/chain-logos/eip155-1.png", // TODO
    rgb: "99, 125, 234",
    // NOTE: use api key for testing until account based free tx available in infra.
    rpc: `https://mainnet.aurora.dev/${AURORA_PLUS_API_KEY}`,
  },
}

export const EIP155_TEST_CHAINS = {
  "eip155:5": {
    chainId: 5,
    name: "Ethereum Goerli",
    logo: "/chain-logos/eip155-1.png", // TODO
    rgb: "99, 125, 234",
    rpc: "https://goerli.infura.io/v3/9aa3d95b3bc440fa88ea12eaa4456161",
  },
  "eip155:1313161555": {
    chainId: 1313161555,
    name: "Aurora Testnet",
    logo: "/chain-logos/eip155-1.png", // TODO
    rgb: "99, 125, 234",
    // NOTE: use api key for testing until account based free tx available in infra.
    rpc: `https://testnet.aurora.dev/${AURORA_PLUS_API_KEY}`,
  },
}

export const EIP155_CHAINS = { ...EIP155_MAINNET_CHAINS, ...EIP155_TEST_CHAINS }

export const AURORA_CHAINS = ["eip155:1313161554", "eip155:1313161555"]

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
  ETH_SIGN_TRANSACTION: "eth_signTransaction", // TODO remove.
  ETH_SEND_RAW_TRANSACTION: "eth_sendRawTransaction", // TODO remove after web3Modal fix.
  WALLET_SWITCH_ETHEREUM_CHAIN: "wallet_switchEthereumChain",
  WALLET_ADD_ETHEREUM_CHAIN: "wallet_addEthereumChain",
}
