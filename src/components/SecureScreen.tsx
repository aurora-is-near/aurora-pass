import { ReactNode, useEffect, useState } from "react"
import {
  AppState,
  NativeEventSubscription,
  Platform,
  StyleSheet,
  View,
} from "react-native"

type SecureScreenProps = {
  children: ReactNode
}

export const SecureScreen = ({ children }: SecureScreenProps) => {
  const [showSecureScreen, setShowSecureScreen] = useState(false)

  useEffect(() => {
    const changeSubscription = AppState.addEventListener(
      "change",
      (nextAppState) => {
        setShowSecureScreen(nextAppState !== "active")
      }
    )

    let blurSubscription: NativeEventSubscription
    let focusSubscription: NativeEventSubscription

    if (Platform.OS === "android") {
      blurSubscription = AppState.addEventListener("blur", () => {
        setShowSecureScreen(true)
      })

      focusSubscription = AppState.addEventListener("focus", () => {
        setShowSecureScreen(false)
      })
    }

    return () => {
      changeSubscription.remove()

      if (Platform.OS === "android") {
        blurSubscription.remove()
        focusSubscription.remove()
      }
    }
  }, [])

  if (showSecureScreen) {
    return <View style={styles.screen} />
  }

  return <>{children}</>
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: "white",
    flex: 1,
    height: "100%",
    left: 0,
    position: "absolute",
    top: 0,
    width: "100%",
    zIndex: 1,
  },
})
