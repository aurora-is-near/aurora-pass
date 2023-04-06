import { NativeStackScreenProps } from "@react-navigation/native-stack"
import { navigate } from "../utils/RootNavigation"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import { Text, View, StyleSheet, Pressable } from "react-native"
import { RootStackParamList } from "../components/Screens"
import EmailIcon from "../assets/icons/EmailIcon"
import Logo from "../components/Logo"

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
        <Logo>
          <EmailIcon color={COLORS.white} />
        </Logo>
        <View style={styles.logoDecoration}>
          <View style={styles.logoCircle} />
        </View>
      </View>
      <Text
        style={{
          ...FONTS.xl,
          fontWeight: FONTWEIGHTS.medium,
          marginTop: SIZES["2xl"],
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
          marginTop: SIZES.sm,
        }}
      >
        Follow the link sent to {email.toLowerCase()}.
      </Text>
      <Pressable
        onPress={() => navigate("Login")}
        style={{
          marginTop: SIZES["2xl"],
          padding: SIZES.md,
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
    backgroundColor: COLORS.gray[400],
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SIZES.xl,
    paddingTop: 100,
    paddingBottom: SIZES["4xl"],
  },
  logoDecoration: {
    position: "absolute",
    top: -6,
    right: -6,
    backgroundColor: COLORS.gray[400],
    height: 28,
    width: 28,
    padding: SIZES.xs,
    borderRadius: 9999,
  },
  logoCircle: {
    height: "100%",
    width: "100%",
    backgroundColor: COLORS.red[500],
    borderRadius: 9999,
  },
})

export default EmailSent
