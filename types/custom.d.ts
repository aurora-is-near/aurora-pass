export type UserStatus =
  | "loading"
  | "noWallet"
  | "unauthenticated"
  | "authenticated"

export type IconProps = {
  color: string
  [rest: string]: any
}

export type TokenInfo = {
  address: string
  symbol: string
  name: string
  decimals: number
  logoURI: string
}

export type Token = TokenInfo & {
  balance: BigNumber
  price?: number
  custom?: boolean
}

export type TokenPriceMap = {
  [name: string]: {
    usd: number
  }
}
