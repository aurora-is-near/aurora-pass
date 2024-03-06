import { mockSupabaseClient } from "./test-utils/mock-supabase-client"

// Silence debug logs
console.debug = jest.fn()

jest.mock("./src/env", () => ({
  env: {
    SUPABASE_URL: "https://test.supabase.co",
    SUPABASE_ANON_KEY: "test-supabase-anon-key",
  },
}))

jest.mock("@react-native-firebase/remote-config", () => ({
  __esModule: true,
  default: jest.fn(() => ({
    getValue: jest.fn(() => ({
      asBoolean: () => true,
      asString: () => true,
    })),
  })),
}))

jest.mock("@react-native-firebase/crashlytics", () => ({
  __esModule: true,
  default: jest.fn(() => ({
    log: jest.fn(),
    recordError: jest.fn(),
    setUserId: jest.fn(),
  })),
}))

jest.mock("@react-native-firebase/analytics", () => ({
  __esModule: true,
  default: jest.fn(() => ({
    logScreenView: jest.fn(),
    logLogin: jest.fn(),
    setUserId: jest.fn(),
  })),
}))

jest.mock("@supabase/supabase-js", () => {
  return {
    createClient: jest.fn(() => mockSupabaseClient),
  }
})
