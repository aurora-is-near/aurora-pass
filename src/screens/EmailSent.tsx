import { NativeStackScreenProps } from "@react-navigation/native-stack"
import { navigate } from "../utils/RootNavigation"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import { Text, View, StyleSheet, Pressable, Linking } from "react-native"
import { RootStackParamList } from "../components/Screens"
import EmailIcon from "../icons/EmailIcon"
import Logo from "../components/Logo"
import { useEffect, useState } from "react"
import { useSession } from "../providers/Session/SessionProvider"

type Props = NativeStackScreenProps<RootStackParamList, "EmailSent">

type EmailProvider = {
  name: string
  scheme: string
}

const emailProviders: EmailProvider[] = [
  {
    name: "Mail",
    scheme: "message://",
  },
  {
    name: "Gmail",
    scheme: "googlegmail://",
  },
  {
    name: "Outlook",
    scheme: "ms-outlook://",
  },
]

const EmailSent = ({ route }: Props) => {
  const { email } = route.params
  const [availableEmailProviders, setAvailableEmailProviders] = useState<
    EmailProvider[]
  >([])
  const { authErrorMessage } = useSession()

  const loadEmailProviders = async () => {
    const providers: EmailProvider[] = []

    await Promise.all(
      emailProviders.map(async (provider) => {
        if (await Linking.canOpenURL(provider.scheme)) {
          providers.push(provider)
        }
      })
    )

    setAvailableEmailProviders(providers)
  }

  useEffect(() => {
    void loadEmailProviders()
  }, [])

  useEffect(() => {
    if (authErrorMessage) {
      navigate('Login')
    }
  }, [])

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
      {availableEmailProviders.map((emailProvider) => (
        <Pressable
          key={emailProvider.name}
          onPress={() => {
            Linking.openURL(emailProvider.scheme)
          }}
          style={styles.button}
        >
          <Text style={styles.buttonText}>Open {emailProvider.name}</Text>
        </Pressable>
      ))}
      <Pressable
        onPress={() => navigate("Login")}
        style={{
          marginTop: SIZES.xl,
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
    backgroundColor: COLORS.gray[100],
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
    backgroundColor: COLORS.gray[100],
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
  button: {
    backgroundColor: COLORS.white,
    padding: SIZES.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: SIZES.xl,
    borderRadius: SIZES.lg,
    width: 200,
  },
  buttonText: {
    ...FONTS.lg,
    fontWeight: FONTWEIGHTS.normal,
    lineHeight: FONTS.lg.fontSize,
  },
})

export default EmailSent
