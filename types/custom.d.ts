export type UserStatus =
  | "loading"
  | "noWallet"
  | "unauthenticated"
  | "authenticated"

export type TokenType = {
  name: string
  amount: number
  icon: string
}
