import { ReactNode, useEffect, useState } from "react";
import { AppState, StyleSheet, View } from "react-native";

type SecureScreenProps = {
  children: ReactNode
}

export const SecureScreen = ({ children }: SecureScreenProps) => {
  const [showSecureScreen, setShowSecureScreen] = useState(false)

  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextAppState => {
      setShowSecureScreen(nextAppState !== 'active')
    })

    return () => {
      subscription.remove()
    }
  }, [])

  if (showSecureScreen) {
    return (
      <View style={styles.screen} />
    )
  }

  return <>{children}</>
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: 'white',
    flex: 1,
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    position: 'absolute',
    zIndex: 1,
  },
})
