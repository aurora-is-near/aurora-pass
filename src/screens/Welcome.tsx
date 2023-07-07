import { Image, StyleSheet, Text, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import Button from "../components/Button"
import ShieldIcon from "../icons/ShieldIcon"
import WalletIcon from "../icons/WalletIcon"
import GlobeIcon from "../icons/GlobeIcon"
import { WELCOME_SHOWN } from "../utils/constants"
import { navigate } from "../utils/RootNavigation"

const Welcome = () => {
  const hideWelcome = async () => {
    await AsyncStorage.setItem(WELCOME_SHOWN, "true")
    navigate("Login")
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={{ alignItems: "center" }}>
        <Image
          source={require("../images/AuroraTriangleLarge.png")}
          style={{
            height: 80,
            width: 80,
            resizeMode: "contain",
          }}
        />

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
          <View
            style={[
              styles.iconItem,
              {
                marginLeft: SIZES["2xl"],
              },
            ]}
          >
            <WalletIcon color={COLORS.gray[900]} style={styles.icon} />
            <Text style={[styles.paragraph, { marginLeft: SIZES.sm }]}>
              Non-custodial
            </Text>
          </View>
          <View
            style={{
              flexBasis: "100%",
              height: 0,
            }}
          />
          <View
            style={[
              styles.iconItem,
              {
                marginTop: SIZES.md,
              },
            ]}
          >
            <GlobeIcon color={COLORS.gray[900]} style={styles.icon} />
            <Text style={[styles.paragraph, { marginLeft: SIZES.sm }]}>
              Accessible
            </Text>
          </View>
        </View>
      </View>

      <Button style={{ alignSelf: "flex-end" }} onPress={hideWelcome}>
        Get started
      </Button>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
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
    textAlign: "center",
  },
  icon: {
    height: 16,
    width: 16,
  },
  iconItem: {
    alignItems: "center",
    flexDirection: "row",
  },
  iconsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    marginTop: SIZES.xl,
  },
  paragraph: {
    ...FONTS.lg,
    color: COLORS.gray[900],
    fontWeight: FONTWEIGHTS.light,
    textAlign: "center",
  },
})

export default Welcome
