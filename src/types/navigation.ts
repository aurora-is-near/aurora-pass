import { SessionTypes, SignClientTypes } from "@walletconnect/types"
import { NavigatorScreenParams } from "@react-navigation/native"
import { Token, WalletTransaction } from "./custom"

export type ConnectionStackParamList = {
  WalletConnect: undefined
  Proposal: { proposal: SignClientTypes.EventArguments["session_proposal"] }
}

export type HomeTabsParamList = {
  Wallet?: { backupDone?: boolean }
  Portfolio: undefined
  WalletConnect: undefined
  History: undefined
  Explore: undefined
}

export type MnemonicStackParamList = {
  MnemonicIntro: undefined
  MnemonicPhrase: undefined
  MnemonicTest: undefined
  MnemonicComplete: undefined
}

export type OnboardingStackParamList = {
  Welcome: undefined
  Login?: { authErrorMessage?: string }
  EmailSent: { email: string }
}

export type ReceiveStackParamList = {
  ReceiveIntro: undefined
  ReceiveAssets: undefined
}

export type SendStackParamList = {
  SendIntro: { onComplete: () => void }
  ChooseToken?: { toAddress?: string }
  ChooseChain?: { token: Token; toAddress?: string }
  SendDetails: { token: Token; toAddress?: string }
  SendReview: {
    amount: string
    token: Token
    toAddress: string
    tx: WalletTransaction
  }
  ReadAddress: { token: Token }
}

export type WalletCreationStackParamList = {
  UnsecuredDevice: undefined
  CreateWallet: undefined
  ImportWallet: undefined
  WalletCreated: undefined
  WalletImported: undefined
}

export type SettingsStackParamList = {
  SettingsHome: undefined
  WalletSettings: undefined
  Account: undefined
  EmailPreferences: undefined
  Support: undefined
  DevSettings: undefined
  ConnectedApps: undefined
  ChangeEmail: undefined
}

type SessionRequestParams = {
  requestEvent: SignClientTypes.EventArguments["session_request"]
  requestSession?: SessionTypes.Struct
}

export type RootStackParamList = {
  Onboarding?: NavigatorScreenParams<OnboardingStackParamList>
  WalletCreation?: NavigatorScreenParams<WalletCreationStackParamList>
  HomeTabs?: NavigatorScreenParams<HomeTabsParamList>
  WalletConnect: undefined
  Mnemonic?: NavigatorScreenParams<MnemonicStackParamList>
  Connection?: NavigatorScreenParams<ConnectionStackParamList>
  SignModal: SessionRequestParams
  SendTransaction: SessionRequestParams
  Transaction: { hash: string }
  Settings?: NavigatorScreenParams<SettingsStackParamList>
  DevSettings: undefined
  ReceiveModal?: NavigatorScreenParams<ReceiveStackParamList>
  SendModal?: NavigatorScreenParams<SendStackParamList>
  TokenModal: { token: Token }
  IapProducts: undefined
  TransactionsExplainer: undefined
  AuthCallback: undefined
  DeeplinkConnection: { appId: string }
}
