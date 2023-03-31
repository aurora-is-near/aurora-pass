import { StyleSheet, Text, View } from "react-native"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../../constants/theme"
import { navigate } from "../../utils/RootNavigation"
import Button from "../../components/Button"
import FileIcon from "../../assets/icons/FileIcon"
import { SafeAreaView } from "react-native-safe-area-context"

const Intro = () => (
  <SafeAreaView style={styles.container}>
    <View />
    <View style={{ alignItems: "center" }}>
      <View style={styles.logoContainer}>
        <FileIcon
          color={COLORS.gray.dark}
          style={{
            height: 52,
            width: 52,
          }}
        />
      </View>
      <Text style={styles.heading}>Recovery phrase backup</Text>
      <Text style={styles.paragraph}>
        Find a safe and private place. Get a pen and some paper to write down
        your recovery phrase.
      </Text>
    </View>
    <Button onPress={() => navigate("MnemonicPhrase")}>Ready</Button>
  </SafeAreaView>
)

export default Intro

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.gray.light,
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SIZES.spacing.xl,
    paddingBottom: 25,
  },
  logoContainer: {
    height: 110,
    width: 110,
    borderRadius: SIZES.radius["2xl"],
    backgroundColor: COLORS.gray.mid,
    alignItems: "center",
    justifyContent: "center",
  },
  heading: {
    ...FONTS.xl,
    fontWeight: FONTWEIGHTS.medium,
    textAlign: "center",
    marginTop: SIZES.spacing["2xl"],
  },
  paragraph: {
    ...FONTS.lg,
    fontWeight: FONTWEIGHTS.light,
    textAlign: "center",
    maxWidth: 280,
    marginTop: SIZES.spacing.sm,
    color: COLORS.gray.text,
  },
})
