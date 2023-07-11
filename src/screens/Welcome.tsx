import { StyleSheet, Text, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import Button from "../components/Button"
import ShieldIcon from "../icons/ShieldIcon"
import WalletIcon from "../icons/WalletIcon"
import GlobeIcon from "../icons/GlobeIcon"
import { WELCOME_SHOWN } from "../utils/constants"
import { navigate } from "../utils/RootNavigation"
import Logo from "../components/Logo"

const Welcome = () => {
  const hideWelcome = async () => {
    await AsyncStorage.setItem(WELCOME_SHOWN, "true")
    navigate("Login")
  }

  return (
    <SafeAreaView style={styles.container}>
      <View>
        <Logo size={70} />

        <Text style={styles.heading}>Welcome to Aurora Pass</Text>
        <Text
          style={[
            styles.paragraph,
            {
              marginVertical: SIZES.lg,
            },
          ]}
        >
          Aurora Pass is the secure and easy way to access the decentralized
          web.
        </Text>
        <Text style={styles.paragraph}>
          With Aurora Pass, you can send and receive digital assets, connect to
          decentralized applications and sign transactions easily and securely.
        </Text>

        <View style={styles.iconsContainer}>
          <View style={styles.iconItem}>
            <ShieldIcon color={COLORS.gray[900]} style={styles.icon} />
            <Text style={[styles.paragraph, { marginLeft: SIZES.sm }]}>
              Secure
            </Text>
          </View>
          <View style={styles.iconItem}>
            <WalletIcon color={COLORS.gray[900]} style={styles.icon} />
            <Text style={[styles.paragraph, { marginLeft: SIZES.sm }]}>
              Non-custodial
            </Text>
          </View>
          <View style={styles.iconItem}>
            <GlobeIcon color={COLORS.gray[900]} style={styles.icon} />
            <Text style={[styles.paragraph, { marginLeft: SIZES.sm }]}>
              Accessible
            </Text>
          </View>
        </View>
      </View>

      <Button onPress={hideWelcome}>Get started</Button>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.gray[100],
    flex: 1,
    justifyContent: "space-between",
    paddingBottom: SIZES["4xl"],
    paddingHorizontal: SIZES.xl,
    paddingTop: SIZES["4xl"] * 2,
  },
  heading: {
    ...FONTS["2xl"],
    fontWeight: FONTWEIGHTS.medium,
    marginTop: SIZES["2xl"],
  },
  icon: {
    height: 16,
    width: 16,
  },
  iconItem: {
    alignItems: "center",
    flexDirection: "row",
  },
  iconsContainer: { gap: SIZES.sm, marginTop: SIZES.xl },
  paragraph: {
    ...FONTS.lg,
    color: COLORS.gray[900],
    fontWeight: FONTWEIGHTS.light,
  },
})

export default Welcome
