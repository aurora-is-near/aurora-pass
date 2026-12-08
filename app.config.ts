import type { ExpoConfig } from "expo/config"
import { type ConfigPlugin, withAndroidManifest } from "expo/config-plugins"
import dotenv from "dotenv"
import pkg from "./package.json"
import version from "./.versionrc.json"

dotenv.config()

const WEBSITE_DOMAIN = "aurorapass.app"

// Environment variables with defaults.
const environmentVariables = {
  SUPABASE_URL:
    process.env.SUPABASE_URL || "https://fxaswgyrcqnnzibvrvme.supabase.co",
  SUPABASE_ANON_KEY:
    process.env.SUPABASE_ANON_KEY ||
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZ4YXN3Z3lyY3FubnppYnZydm1lIiwicm9sZSI6ImFub24iLCJpYXQiOjE2ODExMjU3NzMsImV4cCI6MTk5NjcwMTc3M30.gnJGKZN1FEkU8ReBIfQDKaHitH-dwIa0RSA6fHNrGgM",
  WALLETCONNECT_PROJECT_ID:
    process.env.WALLETCONNECT_PROJECT_ID || "97759fb422ac761dea95179fffbf541c",
  AURORA_PLUS_API_URL:
    process.env.AURORA_PLUS_API_URL || "https://aurora.plus/api",
  MIXPANEL_PROJECT_TOKEN:
    process.env.MIXPANEL_PROJECT_TOKEN || "0975cba9be176470d448ea424d28d398",
}

/**
 * Ensure our own Android backup settings win the manifest merge.
 *
 * Some third-party SDKs (e.g. AppsFlyer) declare their own, more permissive,
 * backup rules. As a wallet we never want app data to be backed up, so the
 * values set by this app (and Expo Secure Store) must take precedence.
 */
const withAppBackupRules: ConfigPlugin = (expoConfig) =>
  withAndroidManifest(expoConfig, (manifestConfig) => {
    const { manifest } = manifestConfig.modResults
    const application = manifest.application?.[0]

    if (!application) {
      return manifestConfig
    }

    manifest.$["xmlns:tools"] = "http://schemas.android.com/tools"

    const attributes = application.$ as Record<string, string | undefined>
    const replaced = new Set(
      (attributes["tools:replace"] ?? "")
        .split(",")
        .map((attribute) => attribute.trim())
        .filter(Boolean)
    )

    const backupAttributes = [
      "android:allowBackup",
      "android:dataExtractionRules",
      "android:fullBackupContent",
    ]

    backupAttributes
      .filter((attribute) => attributes[attribute] !== undefined)
      .forEach((attribute) => replaced.add(attribute))

    attributes["tools:replace"] = [...replaced].join(",")

    return manifestConfig
  })

const config: ExpoConfig = {
  scheme: "aurora-pass",
  name: "Aurora Pass",
  slug: "aurora-pass",
  owner: "auroralabs",
  version: pkg.version,
  orientation: "portrait",
  icon: "./assets/app-icon.png",
  userInterfaceStyle: "light",
  updates: {
    fallbackToCacheTimeout: 0,
  },
  assetBundlePatterns: ["**/*"],
  ios: {
    bundleIdentifier: "aurora.pass.app",
    buildNumber: version.ios,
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
    versionCode: Number(version.android),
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
    "expo-iap",
    "expo-secure-store",
    [
      "expo-splash-screen",
      {
        image: "./assets/splash.png",
        resizeMode: "contain",
        backgroundColor: "#1e293b",
        ios: {
          // The splash image is a full screen image rather than an icon.
          enableFullScreenImage_legacy: true,
        },
      },
    ],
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
        ios: {
          // Firebase is only distributed via SPM, which requires dynamic linkage.
          useFrameworks: "dynamic",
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
    ...environmentVariables,
    eas: {
      projectId: "1bec8fff-241b-4728-a194-604cc530392d",
    },
  },
}

export default withAppBackupRules(config)
