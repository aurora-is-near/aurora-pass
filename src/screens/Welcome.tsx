import { Image, StyleSheet, Text, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import Button from "../components/Button"
import ShieldIcon from "../icons/ShieldIcon"
import WalletIcon from "../icons/WalletIcon"
import { NativeStackScreenProps } from "@react-navigation/native-stack"
import { RootStackParamList } from "../components/Screens"
import GlobeIcon from "../icons/GlobeIcon"

type Props = NativeStackScreenProps<RootStackParamList, "Welcome">

const Welcome = ({ route }: Props) => {
  const { hideWelcome } = route.params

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
        <Text style={[styles.paragraph]}>
          With Aurora Pass, you can send and receive digital assets, log in into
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
    flex: 1,
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: COLORS.gray[100],
    paddingHorizontal: SIZES.xl,
    paddingBottom: SIZES["4xl"],
    paddingTop: SIZES["4xl"] * 2,
  },
  heading: {
    ...FONTS["2xl"],
    marginTop: SIZES["2xl"],
    fontWeight: FONTWEIGHTS.medium,
    textAlign: "center",
  },
  paragraph: {
    ...FONTS.lg,
    fontWeight: FONTWEIGHTS.light,
    color: COLORS.gray[900],
    textAlign: "center",
  },
  iconsContainer: {
    flexDirection: "row",
    marginTop: SIZES.xl,
    flexWrap: "wrap",
    justifyContent: "center",
  },
  iconItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  icon: {
    height: 16,
    width: 16,
  },
})

export default Welcome
