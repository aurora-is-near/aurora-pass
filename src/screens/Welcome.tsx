import { Image, StyleSheet, Text } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { LinearGradient } from "expo-linear-gradient"
import { StatusBar } from "expo-status-bar"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import Button from "../components/Button"
import { WELCOME_SHOWN } from "../utils/constants"
import { navigate } from "../utils/RootNavigation"
import Logo from "../components/Logo"
import { BaseContainer } from "../components/BaseContainer"

const Welcome = () => {
  const hideWelcome = async () => {
    await AsyncStorage.setItem(WELCOME_SHOWN, "true")
    navigate("Login")
  }

  return (
    <>
      <StatusBar style="light" translucent />
      <SafeAreaView style={styles.container}>
        <BaseContainer size="small" style={styles.textContainer}>
          <Logo size={104} />
          <Text style={styles.heading}>Welcome to Aurora Pass</Text>
          <Text style={styles.paragraph}>
            With Aurora Pass, you can send and receive digital assets, connect
            to decentralized applications and sign transactions easily and
            securely.
          </Text>
        </BaseContainer>
        <BaseContainer style={styles.imageContainer}>
          <Image
            style={{
              width: 297,
              height: 608,
              resizeMode: "contain",
            }}
            source={require("../images/Welcome.png")}
          />
          <LinearGradient
            style={styles.imageGradient}
            colors={["rgba(1,63,45,0)", COLORS.green[600]]}
          />
        </BaseContainer>
        <BaseContainer size="small">
          <Button onPress={hideWelcome}>Get started</Button>
        </BaseContainer>
      </SafeAreaView>
    </>
  )
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.green[600],
    flex: 1,
    justifyContent: "center",
    paddingBottom: SIZES.xl,
  },
  heading: {
    color: COLORS.white,
    fontSize: 28,
    fontWeight: FONTWEIGHTS.semibold,
    letterSpacing: -1,
  },
  imageContainer: {
    alignItems: "center",
    flexShrink: 1,
    maxHeight: 440,
    overflow: "hidden",
    position: "relative",
  },
  imageGradient: {
    bottom: 0,
    height: 200,
    left: 0,
    position: "absolute",
    right: 0,
  },
  paragraph: {
    ...FONTS.lg,
    color: COLORS.transparentWhite(800),
    fontSize: 16,
    fontWeight: FONTWEIGHTS.normal,
    marginTop: SIZES.lg,
    maxWidth: 300,
    textAlign: "center",
  },
  textContainer: {
    alignItems: "center",
    justifyContent: "center",
  },
})

export default Welcome
