import { Linking } from "react-native"
import * as Device from "expo-device"
import Constants from "expo-constants"
import { useCallback } from "react"
import Toast from "react-native-toast-message"
import { useSession } from "../providers/SessionProvider"

const EMAIL_ADDRESS = "support@aurora.dev"
const NEW_LINE = "\n"

const buildMailtoUrl = (
  subject: string,
  body: string,
  userId?: string
): string => {
  const metadata = [
    userId && `User ID: ${userId}`,
    `App version: ${Constants.expoConfig?.version}`,
    `OS: ${Device.osName} ${Device.osVersion}`,
    `Device: ${Device.modelName}`,
  ]
    .filter((x) => x)
    .join(NEW_LINE)

  return encodeURI(
    [
      "mailto:",
      EMAIL_ADDRESS,
      "?subject=",
      subject,
      "&body=",
      body?.replace(/&/g, "and"), // Ampersand breaks mailto interpretation
      "\n\n\nPlease do not delete the below information. It will help us assist you:\n\n",
      metadata,
    ].join("")
  )
}

type UseSupportEmailOptions = {
  onError?: () => void
}

export const useSupportEmail = ({ onError }: UseSupportEmailOptions = {}) => {
  const { session } = useSession()
  const { id: userId } = session?.user ?? {}

  const openSupportEmail = useCallback(
    async (subject: string, body: string) => {
      const url = buildMailtoUrl(subject, body, userId)

      try {
        await Linking.openURL(url)
      } catch (err) {
        onError?.()
        Toast.show({
          type: "error",
          text1: "Failed to open email app",
        })
      }
    },
    [userId, onError]
  )

  return { openSupportEmail }
}
