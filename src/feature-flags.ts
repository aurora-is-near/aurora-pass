import {
  fetchAndActivate,
  getRemoteConfig,
  getValue as getRemoteValue,
} from "@react-native-firebase/remote-config"

type Flags = {
  notifications_enabled: boolean
  example_transactions: boolean
  featured_apps: boolean
  dev_settings_enabled: boolean
  disable_local_auth_setting: boolean
  legacy_rpc: boolean
}

type FlagKeys = keyof Flags

// Note that we should always use `false` as the default for boolean feature
// flags. So the pattern is that a partially complete feature will be disabled
// by default, unless specifically enabled in a given environment.
const productionDefaults: Flags = {
  notifications_enabled: false,
  example_transactions: false,
  featured_apps: false,
  dev_settings_enabled: false,
  legacy_rpc: false,
  disable_local_auth_setting: false,
}

// If you want to override a particular flag for local development you can do
// that here.
const devModeOverrides: Flags = {
  dev_settings_enabled: true,
  notifications_enabled: false,
  example_transactions: false,
  featured_apps: false,
  legacy_rpc: false,
  disable_local_auth_setting: false,
}

const getValue = (key: FlagKeys) => {
  if (__DEV__ && key in devModeOverrides) {
    return {
      asBoolean: (): boolean => !!devModeOverrides[key],
      asString: (): string => String(devModeOverrides[key]),
    }
  }

  return getRemoteValue(getRemoteConfig(), key)
}

export const featureFlags = {
  async init() {
    const remoteConfig = getRemoteConfig()

    remoteConfig.defaultConfig = productionDefaults

    await fetchAndActivate(remoteConfig)
  },
  getAsBoolean: (key: keyof Flags): boolean => getValue(key).asBoolean(),
  getAsString: (key: keyof Flags): string => getValue(key).asString(),
}
