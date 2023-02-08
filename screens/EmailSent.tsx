import { NativeStackScreenProps } from "@react-navigation/native-stack"
import { navigate } from "../utils/RootNavigation"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import { Text, View, StyleSheet, Pressable } from "react-native"
import { RootStackParamList } from "../components/Screens"
import EmailIcon from "../assets/icons/EmailIcon"

type Props = NativeStackScreenProps<RootStackParamList, "EmailSent">

const EmailSent = ({ route }: Props) => {
  const { email } = route.params

  return (
    <View style={styles.container}>
      <View
        style={{
          position: "relative",
        }}
      >
        <View style={styles.logoContainer}>
          <EmailIcon
            color={COLORS.white}
            style={{
              height: 52,
              width: 52,
            }}
          />
        </View>
        <View style={styles.logoDecoration}>
          <View style={styles.logoCircle} />
        </View>
      </View>
      <Text
        style={{
          ...FONTS.xl,
          fontWeight: FONTWEIGHTS.medium,
          marginTop: SIZES.spacing["2xl"],
          textAlign: "center",
        }}
      >
        Check your email.
      </Text>
      <Text
        style={{
          ...FONTS.lg,
          fontWeight: FONTWEIGHTS.light,
          textAlign: "center",
          maxWidth: 260,
          marginTop: SIZES.spacing.sm,
        }}
      >
        Follow the link sent to {email.toLowerCase()}.
      </Text>
      <Pressable
        onPress={() => navigate("Login")}
        style={{
          marginTop: SIZES.spacing["2xl"],
          padding: SIZES.spacing.md,
        }}
      >
        <Text
          style={{
            ...FONTS.sm,
            textDecorationLine: "underline",
          }}
        >
          Didn't receive an email? Try again.
        </Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.gray.light,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SIZES.spacing.xl,
    paddingTop: 100,
    paddingBottom: 50,
  },
  logoContainer: {
    height: 110,
    width: 110,
    borderRadius: SIZES.radius["2xl"],
    backgroundColor: "#013F2D",
    alignItems: "center",
    justifyContent: "center",
  },
  logoDecoration: {
    position: "absolute",
    top: -6,
    right: -6,
    backgroundColor: COLORS.gray.light,
    height: 28,
    width: 28,
    padding: 4,
    borderRadius: 9999,
  },
  logoCircle: {
    height: "100%",
    width: "100%",
    backgroundColor: "#F63D3D",
    borderRadius: 9999,
  },
})

export default EmailSent
