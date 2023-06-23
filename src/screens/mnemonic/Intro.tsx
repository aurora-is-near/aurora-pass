import { Image, Platform, StyleSheet, Text, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../../constants/theme"
import { navigate } from "../../utils/RootNavigation"
import Button from "../../components/Button"

const Intro = () => (
  <SafeAreaView style={styles.container}>
    <View style={{ alignItems: "center" }}>
      <Image
        source={require("../../images/BackupIntro.png")}
        style={{
          height: 200,
          width: 200,
          resizeMode: "contain",
        }}
      />
      <Text style={styles.heading}>Recovery phrase backup</Text>
      <Text style={styles.paragraph}>
        The seed phrase is a readable version of your private key which enables
        wallet recovery and gives full access to your digital assets. Keep it
        private, write it down, and store securely.
      </Text>
    </View>
    <Button onPress={() => navigate("MnemonicPhrase")}>Ready</Button>
  </SafeAreaView>
)

export default Intro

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
    marginTop: SIZES.xl,
    textAlign: "center",
  },
})
