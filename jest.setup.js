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
  getRemoteConfig: jest.fn(() => ({})),
  fetchAndActivate: jest.fn(),
  getValue: jest.fn(() => ({
    asBoolean: () => true,
    asString: () => true,
  })),
}))

jest.mock("@react-native-firebase/crashlytics", () => ({
  getCrashlytics: jest.fn(() => ({})),
  log: jest.fn(),
  recordError: jest.fn(),
  setUserId: jest.fn(),
  setAttribute: jest.fn(),
  setAttributes: jest.fn(),
}))

jest.mock("@react-native-firebase/analytics", () => ({
  getAnalytics: jest.fn(() => ({})),
  logScreenView: jest.fn(),
  logLogin: jest.fn(),
  logEvent: jest.fn(),
  setUserId: jest.fn(),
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

// MMKV falls back to an in-memory store under Jest, but still imports Nitro.
jest.mock("react-native-nitro-modules", () => ({
  NitroModules: {
    createHybridObject: jest.fn(),
  },
}))

jest.mock("react-native-worklets", () =>
  require("react-native-worklets/lib/module/mock")
)

jest.mock("react-native-reanimated", () => {
  const { useState, createElement } = jest.requireActual("react")
  const reanimatedMock = require("react-native-reanimated/mock")
  const { View } = jest.requireActual("react-native")

  const MockAnimation = {
    delay: () => MockAnimation,
    duration: () => MockAnimation,
    withCallback: () => MockAnimation,
    withInitialValues: () => MockAnimation,
    randomDelay: () => MockAnimation,
  }

  return {
    ...reanimatedMock,
    FadeIn: MockAnimation,
    FadeInRight: MockAnimation,
    FadeInLeft: MockAnimation,
    FadeInUp: MockAnimation,
    FadeInDown: MockAnimation,
    SlideInRight: MockAnimation,
    SlideInLeft: MockAnimation,
    SlideInUp: MockAnimation,
    SlideInDown: MockAnimation,
    SlideOutRight: MockAnimation,
    SlideOutLeft: MockAnimation,
    SlideOutUp: MockAnimation,
    SlideOutDown: MockAnimation,
    makeMutable: jest.fn(),
    useWorkletCallback: jest.fn(),
    isSharedValue: jest.fn(
      (value) => typeof value === "object" && "value" in value
    ),
    useSharedValue: jest.fn((initialValue) => {
      // Use React state for useSharedValue to trigger re-renders while testing.
      const [value, setValue] = useState(initialValue)
      const sharedValue = { value }

      Object.defineProperty(sharedValue, "value", {
        get() {
          return value
        },
        set(x) {
          setValue(x)
        },
      })

      return sharedValue
    }),
    useAnimatedStyle: jest.fn((...args) =>
      reanimatedMock.useAnimatedStyle(...args)
    ),
    useAnimatedProps: jest.fn((...args) =>
      reanimatedMock.useAnimatedProps(...args)
    ),
    useReducedMotion: jest.fn(),
    withTiming: jest.fn(reanimatedMock.withTiming),
    withSpring: jest.fn(reanimatedMock.withSpring),
    withDecay: jest.fn(reanimatedMock.withDecay),
    withSequence: jest.fn(reanimatedMock.withSequence),
    withRepeat: jest.fn(reanimatedMock.withRepeat),
    withDelay: jest.fn(reanimatedMock.withDelay),
    runOnUI: jest.fn(() => () => {}),
    runOnJS: jest.fn((callback) => callback),
    useFrameCallback: jest.fn((callback) => ({ setActive: jest.fn() })),
    cancelAnimation: jest.fn(),
    LayoutAnimationConfig: (props) => createElement(View, props),
    useAnimatedReaction: (prepareFn, reactionFn) => {
      reactionFn(prepareFn())
    },
  }
})
