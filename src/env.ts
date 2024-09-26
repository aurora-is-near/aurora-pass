import Constants from "expo-constants"

const environmentVariableKeys = [
  "SUPABASE_URL",
  "SUPABASE_ANON_KEY",
  "APP_ENV",
  "WALLETCONNECT_PROJECT_ID",
  "AURORA_PLUS_API_URL",
  "MIXPANEL_PROJECT_TOKEN_DEV",
  "MIXPANEL_PROJECT_TOKEN",
] as const

type EnvironmentVariableKey = (typeof environmentVariableKeys)[number]

export type EnvironmentVariables = {
  [x in EnvironmentVariableKey]: string
}

const getEnvVars = (): EnvironmentVariables => {
  const extras = Constants.expoConfig?.extra ?? {}

  environmentVariableKeys.forEach((key) => {
    if (!(key in extras)) {
      throw new Error(`Missing required environment variable: ${key}`)
    }
  })

  return extras as EnvironmentVariables
}

export const env = getEnvVars()
