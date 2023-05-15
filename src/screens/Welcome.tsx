import { Image, StyleSheet, Text, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import Button from "../components/Button"
import ShieldIcon from "../icons/ShieldIcon"
import WalletIcon from "../icons/WalletIcon"
import { NativeStackScreenProps } from "@react-navigation/native-stack"
import { RootStackParamList } from "../components/Screens"

type Props = NativeStackScreenProps<RootStackParamList, "Welcome">

const Welcome = ({ route }: Props) => {
  const { hideWelcome } = route.params

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.contentContainer}>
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
              marginTop: SIZES.lg,
            },
          ]}
        >
          With Aurora Pass, you can send and receive digital assets, and access
          the decentralised world.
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
  contentContainer: {
    alignItems: "center",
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
