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

export const AUTH_CALLBACK_URL = `${Constants.expoConfig?.scheme}://auth-callback`

export const ALERT_MODAL_ANIMATION_DURATION = 200
export const NUMBER_OF_FREE_TRANSACTIONS = 50

export const AURORA_PROTOCOL = "aurora:"
export const ETHEREUM_PROTOCOL = "ethereum:"

export const ANIMATION_DURATION_MEDIUM = 200

export const ONE_DAY = 60 * 60 * 24 * 1000
