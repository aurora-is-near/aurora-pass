import {
  Image,
  StyleSheet,
  Text,
  TextInput,
  View,
  Alert,
  Pressable,
  SafeAreaView,
  useWindowDimensions,
  TouchableWithoutFeedback,
  Keyboard,
} from "react-native"
import { useRef, useState } from "react"
import * as Linking from "expo-linking"
import Button from "../components/Button"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import AppleIcon from "../assets/icons/AppleIcon"
import GoogleIcon from "../assets/icons/GoogleIcon"
import { isValidEmail } from "../utils/validation"
import useKeyboardVisible from "../hooks/useKeyboardVisible"
import Animated, { useAnimatedStyle, withTiming } from "react-native-reanimated"
import { navigate } from "../utils/RootNavigation"
import { AURORA_PLUS_API_URL } from "@env"

const Login = () => {
  const [email, setEmail] = useState("")
  const [sending, setSending] = useState(false)
  const keyboardVisible = useKeyboardVisible()
  const { height } = useWindowDimensions()
  const smallScreen = height < 700

  const initialPaddingTop = smallScreen ? 25 : 75
  const reducedPaddingTop = smallScreen ? 25 : 25

  const animatedPaddingTop = useAnimatedStyle(
    () => ({
      paddingTop: withTiming(
        keyboardVisible ? reducedPaddingTop : initialPaddingTop,
        { duration: 300 }
      ),
    }),
    [keyboardVisible]
  )

  const animtedLogoSize = useAnimatedStyle(
    () => ({
      transform: [
        {
          scale: withTiming(keyboardVisible ? 0.7 : 1, { duration: 300 }),
        },
        {
          translateY: withTiming(keyboardVisible ? -20 : 0, { duration: 300 }),
        },
      ],
      marginBottom: withTiming(keyboardVisible ? -40 : 0, { duration: 300 }),
    }),
    [keyboardVisible]
  )

  const inputRef = useRef<TextInput>(null)
  const focusInput = () => inputRef.current && inputRef.current.focus()

  const sendMagicLink = async () => {
    try {
      setSending(true)

      if (!isValidEmail(email)) {
        throw {
          title: "Email doesn't seem valid.",
          message: "Please double check your email address.",
        }
      }

      const link = Linking.createURL("")

      const response = await fetch(`${AURORA_PLUS_API_URL}/ap/sign-up`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          redirectUrl: link,
        }),
      })

      const { error } = await response.json()

      if (error) throw { message: error }

      setSending(false)
      navigate("EmailSent", { email })
    } catch (error: any) {
      setSending(false)

      const {
        title = "Something went wrong",
        message = "Please try again. If problem persists, please contact support.",
      } = error

      Alert.alert(title, message)
    }
  }

  return (
    <SafeAreaView style={{ backgroundColor: COLORS.gray.light }}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <Animated.View style={[styles.container, animatedPaddingTop]}>
          <Animated.View style={[styles.logoContainer, animtedLogoSize]}>
            <Image
              source={require("../assets/AuroraTriangleGradient.png")}
              style={{
                resizeMode: "contain",
                height: 50,
                width: 50,
              }}
            />
          </Animated.View>

          <Text style={styles.heading}>Get your pass to Aurora</Text>
          <Text
            style={{
              ...FONTS.lg,
              fontWeight: FONTWEIGHTS.light,
              textAlign: "center",
              maxWidth: 260,
              marginTop: SIZES.spacing.sm,
            }}
          >
            Lorem ipsum dolor sit amet, consectetuer adipiscing elit
          </Text>

          <Pressable onPress={focusInput} style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Email address</Text>
            <TextInput
              autoComplete="email"
              keyboardType="email-address"
              textContentType="emailAddress"
              autoCapitalize="none"
              onChangeText={setEmail}
              value={email}
              style={styles.input}
              ref={inputRef}
            />
          </Pressable>
          <View
            style={{
              width: "100%",
            }}
          >
            <Button
              onPress={sendMagicLink}
              disabled={sending}
              loading={sending}
            >
              Get started
            </Button>
            <View style={styles.dividerContainer}>
              <View style={styles.divider} />
              <Text style={styles.dividerText}>or</Text>
            </View>
            <Button
              style={{
                marginBottom: SIZES.spacing.md,
              }}
              type="black"
              onPress={() => console.log("apple sign in")}
              icon={
                <AppleIcon style={styles.buttonIcon} color={COLORS.white} />
              }
            >
              Sign in with Apple
            </Button>
            <Button
              type="white"
              onPress={() => console.log("google sign in")}
              icon={<GoogleIcon style={styles.buttonIcon} />}
            >
              Sign in with Google
            </Button>
          </View>
        </Animated.View>
      </TouchableWithoutFeedback>
    </SafeAreaView>
  )
}

export default Login

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.gray.light,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SIZES.spacing.xl,
    paddingBottom: 100,
  },
  logoContainer: {
    height: 110,
    width: 110,
    borderRadius: SIZES.radius["2xl"],
    backgroundColor: "#013F2D",
    alignItems: "center",
    justifyContent: "center",
  },
  heading: {
    ...FONTS.xl,
    fontWeight: FONTWEIGHTS.medium,
    marginTop: SIZES.spacing["2xl"],
    textAlign: "center",
  },
  inputContainer: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.radius.lg,
    width: "100%",
    paddingHorizontal: SIZES.spacing.xl,
    paddingVertical: SIZES.spacing.lg,
    marginTop: SIZES.spacing.lg,
    marginBottom: SIZES.spacing.xl,
  },

  inputLabel: {
    ...FONTS.md,
    fontWeight: FONTWEIGHTS.normal,
    color: COLORS.gray.dark,
    marginBottom: SIZES.spacing.xs,
  },
  input: {
    ...FONTS.lg,
    fontWeight: FONTWEIGHTS.normal,
    color: COLORS.black,
  },
  dividerContainer: {
    position: "relative",
    alignItems: "center",
    marginVertical: SIZES.spacing["2xl"],
  },
  dividerText: {
    ...FONTS.sm,
    fontWeight: FONTWEIGHTS.semibold,
    textTransform: "uppercase",
    color: COLORS.gray.dark,
    backgroundColor: COLORS.gray.light,
    paddingHorizontal: SIZES.spacing.xl,
  },
  divider: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 1,
    top: "50%",
    backgroundColor: "#D8D8D8",
  },
  buttonIcon: {
    height: 18,
    width: 18,
  },
})
