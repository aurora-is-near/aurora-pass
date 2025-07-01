import type { KnipConfig } from "knip"

const config: KnipConfig = {
  entry: ["index.js!", "react-native-device-info.js!"],
  ignore: [
    "supabase/functions/**",
    "jest.*",
    "test-utils/**",
    "__mocks__/**",
    "bin/**",
    "*.config.js",
    "*.config.ts",
  ],
  ignoreDependencies: [
    // The package "expo-modules-core" should not be installed directly in a project.
    // It is a dependency of other Expo packages, which will install it automatically
    // as needed. Expo doctor will warn us if we have installed it directly.
    "expo-modules-core",
  ],
}

export default config
