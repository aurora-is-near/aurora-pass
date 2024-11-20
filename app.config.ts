import type { ExpoConfig } from "expo/config"
import dotenv from "dotenv"

dotenv.config()

const VERSION = "2.0.8"
const BUILD_NUMBER = 107
const WEBSITE_DOMAIN = "aurorapass.app"

const config: ExpoConfig = {
  scheme: "aurora-pass",
  name: "Aurora Pass",
  slug: "aurora-pass",
  owner: "auroralabs",
  version: VERSION,
  orientation: "portrait",
  icon: "./assets/app-icon.png",
  userInterfaceStyle: "light",
  splash: {
    image: "./assets/splash.png",
    resizeMode: "contain",
    backgroundColor: "#1e293b",
  },
  updates: {
    fallbackToCacheTimeout: 0,
  },
  assetBundlePatterns: ["**/*"],
  ios: {
    bundleIdentifier: "aurora.pass.app",
    buildNumber: String(BUILD_NUMBER),
    associatedDomains: [`applinks:${WEBSITE_DOMAIN}`],
    googleServicesFile:
      process.env.FIREBASE_ENV === "production"
        ? "./firebase/GoogleService-Info.plist"
        : "./firebase/GoogleService-Info-Uat.plist",
    supportsTablet: true,
    infoPlist: {
      NSFaceIDUsageDescription:
        "This app uses Face ID and Touch ID to verify the user's identity.",
      NSCameraUsageDescription: "This app uses the camera to read QR codes.",
      LSApplicationQueriesSchemes: [
        "googlegmail",
        "message",
        "ms-outlook",
        "itms-apps",
      ],
      NSAppTransportSecurity: {
        NSAllowsArbitraryLoads: false,
        NSExceptionDomains: {
          localhost: {
            NSExceptionAllowsInsecureHTTPLoads: true,
          },
        },
      },
    },
    config: {
      usesNonExemptEncryption: false,
    },
  },
  android: {
    package: "aurora.pass.android.app",
    versionCode: BUILD_NUMBER,
    allowBackup: false,
    googleServicesFile:
      process.env.FIREBASE_ENV === "production"
        ? "./firebase/google-services.json"
        : "./firebase/google-services-uat.json",
    adaptiveIcon: {
      backgroundImage: "./assets/ic_launcher_background.png",
      foregroundImage: "./assets/ic_launcher_foreground.png",
      backgroundColor: "#212F3F",
    },
    permissions: ["CAMERA"],
    intentFilters: [
      {
        action: "VIEW",
        autoVerify: true,
        data: [
          {
            scheme: "wc",
          },
        ],
        category: ["BROWSABLE", "DEFAULT"],
      },
      {
        action: "VIEW",
        autoVerify: true,
        data: [
          {
            scheme: "https",
            host: WEBSITE_DOMAIN,
          },
        ],
        category: ["BROWSABLE", "DEFAULT"],
      },
    ],
  },
  plugins: [
    "@react-native-firebase/app",
    "@react-native-firebase/crashlytics",
    "expo-apple-authentication",
    "react-native-iap",
    "expo-secure-store",
    "./plugins/withCustomAndroidManifest",
    [
      "expo-font",
      {
        fonts: [
          "./assets/fonts/CircularStd-Black.otf",
          "./assets/fonts/CircularStd-Bold.otf",
          "./assets/fonts/CircularStd-Book.otf",
          "./assets/fonts/CircularStd-BookItalic.otf",
          "./assets/fonts/CircularStd-Medium.otf",
        ],
      },
    ],
    [
      "expo-notifications",
      {
        icon: "./assets/notification.png",
        color: "#212F3F",
      },
    ],
    [
      "expo-build-properties",
      {
        android: {
          compileSdkVersion: 35,
          targetSdkVersion: 35,
        },
        ios: {
          useFrameworks: "static",
        },
      },
    ],
    [
      "react-native-appsflyer",
      {
        shouldUseStrictMode: false,
      },
    ],
  ],
  extra: {
    SUPABASE_URL:
      process.env.SUPABASE_URL ?? "https://fxaswgyrcqnnzibvrvme.supabase.co",
    SUPABASE_ANON_KEY:
      process.env.SUPABASE_ANON_KEY ??
      "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ4YXN3Z3lyY3FubnppYnZydm1lIiwicm9sZSI6ImFub24iLCJpYXQiOjE2ODExMjU3NzMsImV4cCI6MTk5NjcwMTc3M30.gnJGKZN1FEkU8ReBIfQDKaHitH-dwIa0RSA6fHNrGgM",
    APP_ENV: process.env.APP_ENV ?? "testnet",
    WALLETCONNECT_PROJECT_ID:
      process.env.WALLETCONNECT_PROJECT_ID ??
      "97759fb422ac761dea95179fffbf541c",
    AURORA_PLUS_API_URL:
      process.env.AURORA_PLUS_API_URL ?? "https://aurora.plus/api",
    MIXPANEL_PROJECT_TOKEN_DEV:
      process.env.MIXPANEL_PROJECT_TOKEN_DEV ??
      "0975cba9be176470d448ea424d28d398",
    MIXPANEL_PROJECT_TOKEN:
      process.env.MIXPANEL_PROJECT_TOKEN ?? "87e48a76b677290b35838f08b09ffb2a",
    eas: {
      projectId: "1bec8fff-241b-4728-a194-604cc530392d",
    },
  },
}

export default config
