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
    logEvent: jest.fn(),
    setUserId: jest.fn(),
  })),
}))

jest.mock("@supabase/supabase-js", () => {
  return {
    createClient: jest.fn(() => mockSupabaseClient),
  }
})

jest.mock("@react-navigation/native", () => {
  const mockNavigationState = {
    type: "stack",
    key: "stack-1",
    routeNames: ["TestScreen"],
    routes: [{ key: "test-screen", name: "TestScreen" }],
    index: 1,
    stale: false,
  }

  const parent = {
    setOptions: jest.fn(),
  }

  // These functions exist on a navigationRef and a native navigation object.
  const baseNavigation = {
    addListener: jest.fn(),
    canGoBack: jest.fn(() => true),
    dispatch: jest.fn(),
    getParent: jest.fn(() => parent),
    getState: jest.fn(() => mockNavigationState),
    goBack: jest.fn(),
    isFocused: jest.fn(() => true),
    navigate: jest.fn(),
    removeListener: jest.fn(),
    reset: jest.fn(),
    setParams: jest.fn(),
  }

  const mockNavigationRef = {
    ...baseNavigation,
    getCurrentOptions: jest.fn(),
    getCurrentRoute: jest.fn(),
    getRootState: jest.fn(),
    isReady: jest.fn(),
    resetRoot: jest.fn(),
  }

  const mockNavigation = {
    ...baseNavigation,
    getId: jest.fn(),
    jumpTo: jest.fn(),
    pop: jest.fn(),
    popToTop: jest.fn(),
    push: jest.fn(),
    replace: jest.fn(),
    setOptions: jest.fn(),
  }

  return {
    ...jest.requireActual("@react-navigation/native"),
    createNavigationContainerRef: jest.fn(() => mockNavigationRef),
    useScrollToTop: jest.fn(),
    useNavigation: jest.fn(() => mockNavigation),
    useIsFocused: jest.fn(() => mockNavigation.isFocused()),
    useRoute: jest.fn(() => ({ name: "Test Screen", params: {} })),
    NavigationContext: jest
      .requireActual("react")
      .createContext(mockNavigation),
    useFocusEffect: jest.fn((callback) => {
      if (mockNavigation.isFocused()) {
        jest.requireActual("react").useEffect(callback, [])
      }
    }),
  }
})
