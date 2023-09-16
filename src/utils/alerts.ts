import { Alert } from "react-native"

export const showUnsecuredDeviceAlert = () => {
  Alert.alert(
    "Local Authentication Required",
    "For security purposes you must enable a password or biometric " +
      "authentication (fingerprint or face ID) on your device in order to " +
      "access this feature."
  )
}

export const showUnauthenticatedDeviceAlert = () => {
  Alert.alert(
    "Local Authentication Required",
    "For security purposes you must authenticate in order to access this feature."
  )
}
