import { FC, ReactNode, useCallback, useEffect, useState } from "react"
import * as ExpoSplashScreen from "expo-splash-screen"
import { StyleSheet, View } from "react-native"
import { useFonts } from "expo-font"
import { SplashScreenAnimatedView } from "./SplashScreenAnimatedView"
import { logger } from "../../logger"
import { toError } from "../../utils/errors"

type SplashScreenProps = {
  children: ReactNode
  hide: boolean
}

// Keep the splash screen visible while we fetch resources
void ExpoSplashScreen.preventAutoHideAsync().catch(logger.warn)

export const SplashScreen: FC<SplashScreenProps> = ({
  children,
  hide,
}: SplashScreenProps) => {
  const [showContent, setShowContent] = useState(false)
  const [fontsLoaded, fontError] = useFonts({
    "Circular-Book": require("../../../assets/fonts/Circular-Book.otf"),
    "Circular-BookItalic": require("../../../assets/fonts/Circular-BookItalic.otf"),
    "Circular-Medium": require("../../../assets/fonts/Circular-Medium.otf"),
    "Circular-Bold": require("../../../assets/fonts/Circular-Bold.otf"),
    "Circular-Black": require("../../../assets/fonts/Circular-Black.otf"),
  })

  const show = useCallback(async () => {
    try {
      await ExpoSplashScreen.hideAsync()
    } catch (err) {
      logger.warn(toError(err).message)
    }

    setShowContent(true)
  }, [])

  useEffect(() => {
    if (hide && (fontsLoaded || fontError)) {
      void show()
    }
  }, [show, fontsLoaded, fontError, hide])

  return (
    <View style={styles.container}>
      {showContent ? children : <SplashScreenAnimatedView />}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
  },
})
