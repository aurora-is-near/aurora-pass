const nodeModulesToTransform = [".*react-native.*", "expo.*"].join("|")

// This forces GMT time zone (ignoring BST etc) to ensure our time-based
// tests are reliable.
process.env.TZ = "GMT"

/** @type {import('jest').Config} */
module.exports = {
  clearMocks: true,
  testEnvironment: "node",
  reporters: ["default", "github-actions"],
  setupFiles: [
    "./jest.setup.js",
    "./node_modules/react-native-gesture-handler/jestSetup.js",
  ],
  preset: "jest-expo",
  setupFilesAfterEnv: ["./jest.postEnv.setup.ts"],
  moduleNameMapper: {
    "^.+.(png|jpg)$": "jest-transform-stub",
  },
  transformIgnorePatterns: [`node_modules/(?!(${nodeModulesToTransform})/)`],
  testTimeout: 15000,
  collectCoverageFrom: ["src/**/*.{ts,tsx}", "!src/types/**", "!**/*.d.ts"],
}
