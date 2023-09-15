import { Image, Platform, StyleSheet, Text, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { useCallback } from "react"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import { navigationRef } from "../utils/RootNavigation"
import Button from "../components/Button"

const UnsecuredDevice = () => {
  const onContinuePress = useCallback(() => {
    navigationRef.navigate("CreateWallet")
  }, [])

  return (
    <SafeAreaView style={styles.container}>
      <View style={{ alignItems: "center" }}>
        <Image
          source={require("../images/BackupIntro.png")}
          style={{
            height: 200,
            width: 200,
            resizeMode: "contain",
          }}
        />
        <Text style={styles.heading}>Unsecured device detected</Text>
        <Text style={styles.paragraph}>
          For security purposes please note that you must enable a password or
          biometric authentication (fingerprint or face ID) on your device in
          order to access all Aurora Pass features.
        </Text>
      </View>
      <Button onPress={onContinuePress}>Continue</Button>
    </SafeAreaView>
  )
}

export default UnsecuredDevice

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    backgroundColor: COLORS.gray[100],
    flex: 1,
    justifyContent: "space-between",
    paddingBottom: SIZES["2xl"],
    paddingHorizontal: SIZES.xl,
    paddingTop: Platform.select({
      android: SIZES["4xl"],
    }),
  },
  heading: {
    ...FONTS["2xl"],
    fontWeight: FONTWEIGHTS.medium,
    marginTop: SIZES["2xl"],
    textAlign: "center",
  },
  paragraph: {
    ...FONTS.lg,
    color: COLORS.gray[900],
    marginTop: SIZES.md,
    textAlign: "center",
  },
})
