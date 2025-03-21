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
}

export default config
