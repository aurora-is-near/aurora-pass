import { ReactNode, useState } from "react"
import { StyleSheet, View } from "react-native"
import { useAppVisibilityListener } from "../hooks/useAppVisibilityListener"

type SecureScreenProps = {
  children: ReactNode
}

export const SecureScreen = ({ children }: SecureScreenProps) => {
  const [showSecureScreen, setShowSecureScreen] = useState(false)

  useAppVisibilityListener((isVisible) => {
    setShowSecureScreen(!isVisible)
  })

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
