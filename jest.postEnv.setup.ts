/* eslint-disable jest/require-top-level-describe */
import "@testing-library/jest-native/extend-expect"
import failOnConsole from "jest-fail-on-console"
import { configure } from "@testing-library/react-native"
import { featureFlags } from "./src/feature-flags"

configure({
  defaultIncludeHiddenElements: true,
})

failOnConsole({
  shouldFailOnWarn: true,
})

jest.mock("./src/feature-flags")

// Turn all feature flags on by default. Can be overridden in specific tests
// as necessary.
beforeAll(() => {
  ;(featureFlags.getAsBoolean as jest.Mock).mockReturnValue(true)
  ;(featureFlags.getAsString as jest.Mock).mockReturnValue(true)
})

beforeEach(() => {
  global.IS_REACT_ACT_ENVIRONMENT = false
})
