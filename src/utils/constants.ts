import Constants from "expo-constants"

export const MNEMONIC = "mnemonic"
export const PRIVATE_KEYS = "privateKeys"
export const SIGNERS = "signers"
export const BOREALIS_AUTH_TOKENS = "borealisAuthTokens"

export const BACKUP_DONE = "backupDone"
export const NOTIFICATIONS_LAST_ASKED = "notificationsLastAsked"
export const WELCOME_SHOWN = "welcomeShown"
export const SEND_ASSETS_INTRO_SHOWN = "sendAssetsIntroShown"
export const RECEIVE_ASSETS_INTRO_SHOWN = "receiveAssetsIntroShown"
export const LAST_PROMPTED_APP_VERSION = "lastPromptedAppVersion"
export const LOCAL_AUTH_DISABLED = "localAuthDisabled"
export const TURBO_PROMO_BANNER_DISMISSED = "turboPromoBannerDismissed"
export const LAST_SYNC_TXS_TIME = "lastSyncTxsTime"

export const NONCES_BY_CHAIN_ID = "@noncesByChainId"
export const TRANSACTIONS = "@transactions"
export const TRANSACTIONS_CHUNK_SIZE = 500
export const CHAIN_TRANSACTIONS_SYNC_INFO = "@chainTransactionsSyncInfo"

export const AUTH_CALLBACK_PATH = "auth-callback"
export const AUTH_CALLBACK_URL = `${Constants.expoConfig?.scheme}://${AUTH_CALLBACK_PATH}`

export const ALERT_MODAL_ANIMATION_DURATION = 200
export const NUMBER_OF_FREE_TRANSACTIONS = 50

export const AURORA_PROTOCOL = "aurora:"
export const ETHEREUM_PROTOCOL = "ethereum:"

export const ANIMATION_DURATION_EXTRA_SLOW = 500
export const ANIMATION_DURATION_SLOW = 300
export const ANIMATION_DURATION_MEDIUM = 200
export const ANIMATION_DURATION_FAST = 150
export const ANIMATION_DURATION_EXTRA_FAST = 100

export const ONE_DAY = 60 * 60 * 24 * 1000
