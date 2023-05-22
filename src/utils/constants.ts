import Constants from "expo-constants"

export const MNEMONIC = "mnemonic"
export const PRIVATE_KEYS = "privateKeys"
export const SIGNERS = "signers"
export const BOREALIS_AUTH_TOKENS = "borealisAuthTokens"

export const BACKUP_DONE = "backupDone"
export const BACKUP_DISMISSED = "backupDismissed"
export const NOTIFICATIONS_LAST_ASKED = "notificationsLastAsked"
export const WELCOME_SHOWN = "welcomeShown"
export const SEND_ASSETS_INTRO_SHOWN = "sendAssetsIntroShown"
export const RECEIVE_ASSETS_INTRO_SHOWN = "receiveAssetsIntroShown"

export const NONCES_BY_CHAIN_ID = "@noncesByChainId"
export const TRANSACTIONS = "@transactions"

export const AUTH_CALLBACK_PATH = "auth-callback"
export const AUTH_CALLBACK_URL = `${Constants.manifest?.scheme}://${AUTH_CALLBACK_PATH}`

export const TOTAL_TRANSACTIONS = 50
export const TRANSACTIONS_REMAINING = 32
