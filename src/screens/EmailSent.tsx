import { NativeStackScreenProps } from "@react-navigation/native-stack"
import {
  Image,
  ImageSourcePropType,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native"
import { useEffect, useState } from "react"
import { navigate } from "../utils/RootNavigation"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import { RootStackParamList } from "../components/Screens"
import { useSession } from "../providers/SessionProvider"

type Props = NativeStackScreenProps<RootStackParamList, "EmailSent">

type EmailProvider = {
  name: string
  scheme: string
  iconSrc: ImageSourcePropType
}

const emailProviders: EmailProvider[] = [
  {
    name: "Mail",
    scheme: "message://",
    iconSrc: require("../images/AppleMail.png"),
  },
  {
    name: "Gmail",
    scheme: "googlegmail://",
    iconSrc: require("../images/Gmail.png"),
  },
  {
    name: "Outlook",
    scheme: "ms-outlook://",
    iconSrc: require("../images/Outlook.png"),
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
      navigate("Login")
    }
  }, [authErrorMessage])

  return (
    <View style={styles.container}>
      <Image
        source={require("../images/Envelope.png")}
        style={{
          height: 150,
          width: 150,
          resizeMode: "contain",
        }}
      />
      <Text style={styles.heading}>Check your email.</Text>
      <Text style={styles.paragraph}>
        We send a link to {email.toLowerCase()}.
      </Text>
      <Text style={styles.paragraph}>
        Click the link in the email to login.
      </Text>
      {!!availableEmailProviders.length && (
        <View style={styles.buttonsContainer}>
          {availableEmailProviders.map((emailProvider) => (
            <Pressable
              key={emailProvider.name}
              onPress={() => Linking.openURL(emailProvider.scheme)}
              style={styles.button}
            >
              <Image
                source={emailProvider.iconSrc}
                style={{
                  height: 40,
                  width: 40,
                  resizeMode: "contain",
                  flexShrink: 0,
                }}
              />
              <Text style={styles.buttonText}>Open {emailProvider.name}</Text>
            </Pressable>
          ))}
        </View>
      )}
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
  button: {
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderRadius: SIZES.lg,
    flexDirection: "row",
    paddingHorizontal: SIZES.lg,
    paddingVertical: SIZES.md,
  },
  buttonText: {
    ...FONTS.md,
    color: COLORS.gray[900],
    fontWeight: FONTWEIGHTS.normal,
    lineHeight: FONTS.lg.fontSize,
    paddingLeft: SIZES.md,
    textAlign: "center",
  },
  buttonsContainer: {
    flexDirection: "column",
    marginTop: SIZES.xl,
    rowGap: SIZES.md,
  },
  container: {
    alignItems: "center",
    backgroundColor: COLORS.gray[100],
    flex: 1,
    justifyContent: "center",
    paddingBottom: SIZES["4xl"],
    paddingHorizontal: SIZES.xl,
    paddingTop: 100,
  },
  heading: {
    ...FONTS.xl,
    fontWeight: FONTWEIGHTS.medium,
    marginTop: SIZES["2xl"],
    textAlign: "center",
  },
  paragraph: {
    ...FONTS.lg,
    fontWeight: FONTWEIGHTS.light,
    marginTop: SIZES.md,
    maxWidth: 260,
    textAlign: "center",
  },
})

export default EmailSent
