import { BigNumber } from "ethers"
import { TransactionDescription } from "../utils/parseTxData"
import { TEIP155Chain } from "../utils/EIP155Data"
import coingeckoTokensMap from "../utils/coingeckoTokensMap"

export type UserStatus =
  | "loading"
  | "noWallet"
  | "unauthenticated"
  | "authenticated"

export type IconProps = {
  color: string
} & (
  | { size: number; width?: never; height?: never }
  | { size?: never; width: number; height: number }
) & {
    [rest: string]: any
  }

export type IconPropsWithoutColor = Omit<IconProps, "color">

export type TokenInfo = {
  address: string
  symbol: string
  name: string
  decimals: number
  logoURI: string
  id?: string // NEP-141 account of the address
}

export type Token = TokenInfo & {
  balance: BigNumber
  chain: TEIP155Chain
  price?: number
  custom?: boolean
}

export type TokenPriceMap = {
  [name: string]: {
    usd: number
  }
}

export type WalletTransaction = {
  from: string
  to: string
  data: string
  value: BigNumber
  gasPrice: BigNumber
  gasLimit: BigNumber
  nonce: number
  chainId: number
  type: number
  hash?: string
}

export type InvolvedWalletTransaction = {
  chainId: number
  hash: string
}

export type SavedTransactionStatus =
  | "pending"
  | "succeded"
  | "failed"
  | "dropped"

export type SavedTransactionType = "send" | "swap" | "receive" | "dapp"

export type TokenTransfer = {
  token: TokenInfo
  amount: string
  from: string
  to: string
}

export type SavedTransaction = {
  hash: string
  nearHash?: string
  type: SavedTransactionType
  status: SavedTransactionStatus
  date: string
  tx: WalletTransaction | InvolvedWalletTransaction
  parsedData?: TransactionDescription
  // Swap
  fromToken?: TokenInfo
  fromAmount?: string
  toToken?: TokenInfo
  toAmount?: string
  // Send / Receive
  token?: TokenInfo
  amount?: string
  recipient?: string
  sender?: string
  // Token transfers to or from the wallet (tx.from or tx.to or sender or recipient):
  // ETH and ERC-20, all types of transfers: send, receive, swap, claim, batch transfers...
  // If the tx failed the transfer(s) didn't happen.
  tokenTransfers?: TokenTransfer[]

  // WC
  dappName?: string
  dappUrl?: string
  dappIcon?: string
}

export type UserProfile = {
  id: number
  created_at: number
  user_guid: string
  email: string | null
  wallet_address: string | null
  borealis_api_token: string | null
  marketing_opt_out: boolean
  show_testnet_assets: boolean
}

export type FeaturedApp = {
  id: number
  created_at: number
  name: string
  url: string
  logo_url: string
  order: number | null
}

export type IapProductSku = "transactions_500"

export type IapProductDetails = {
  sku: IapProductSku
  name: string
  label: string
  price: string
  localizedPrice: string
  numberOfTransactions: number
}

export type RemainingTransactionsResponse = {
  freeTransactions: number
  freeTransactionsLastReset: string
  freeTransactionsLastTouch: string
  prepaidTransactions: number
}

export type CoingeckoToken =
  (typeof coingeckoTokensMap)[keyof typeof coingeckoTokensMap]
