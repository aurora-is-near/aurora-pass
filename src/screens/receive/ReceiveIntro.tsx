import { Image, Platform, StyleSheet, Text } from "react-native"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../../constants/theme"
import { SafeAreaView } from "react-native-safe-area-context"
import Button from "../../components/Button"
import { useState } from "react"
import { navigate } from "../../utils/RootNavigation"
import Animated, { FadeInRight, FadeOutLeft } from "react-native-reanimated"
import { useSecureUserStorage } from "../../hooks/useSecureUserStorage"
import { RECEIVE_ASSETS_INTRO_SHOWN } from "../../utils/constants"
import * as Linking from "expo-linking"

const ReceiveIntro = () => {
  const [step, setStep] = useState<0 | 1>(0)

  const { setItem } = useSecureUserStorage()

  const next = async () => {
    if (step === 0) {
      setStep(1)
    } else {
      await setItem(RECEIVE_ASSETS_INTRO_SHOWN, "true")

      return navigate("ReceiveModal")
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      {step === 0 && (
        <Animated.View style={{ alignItems: "center" }} exiting={FadeOutLeft}>
          <Image
            source={require("../../images/ReceiveIntro1.png")}
            style={{
              height: 200,
              width: 200,
              resizeMode: "contain",
            }}
          />
          <Text style={styles.heading}>Receive assets</Text>
          <Text style={styles.paragraph}>
            To receive digital assets either share your public address or your
            QR code.
          </Text>
        </Animated.View>
      )}
      {step === 1 && (
        <Animated.View style={{ alignItems: "center" }} entering={FadeInRight}>
          <Image
            source={require("../../images/ReceiveIntro2.png")}
            style={{
              height: 200,
              width: 200,
              resizeMode: "contain",
            }}
          />
          <Text style={styles.heading}>Wallet restrictions</Text>
          <Text style={styles.paragraph}>
            Remember that you can only receive assets that are on the Aurora
            chain.
          </Text>
          <Text style={styles.paragraph}>
            If you need to receive assets from another chain, you can use the{" "}
            <Text
              style={styles.link}
              onPress={() => Linking.openURL("https://rainbowbridge.app/")}
            >
              Rainbow Bridge
            </Text>
            .
          </Text>
        </Animated.View>
      )}
      <Button onPress={next}>{step === 1 ? "Continue" : "Next"}</Button>
    </SafeAreaView>
  )
}

export default ReceiveIntro

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: COLORS.gray[100],
    paddingHorizontal: SIZES.xl,
    paddingBottom: SIZES["2xl"],
    paddingTop: Platform.select({
      android: SIZES["4xl"],
    }),
  },
  heading: {
    ...FONTS["2xl"],
    fontWeight: FONTWEIGHTS.medium,
    textAlign: "center",
    marginTop: SIZES["2xl"],
  },
  paragraph: {
    ...FONTS.lg,
    textAlign: "center",
    marginTop: SIZES.xl,
    color: COLORS.gray[900],
  },
  link: {
    color: COLORS.auroraDark,
  },
})
