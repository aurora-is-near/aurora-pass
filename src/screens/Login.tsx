import {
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
import Button from "../components/Button"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import { isValidEmail } from "../utils/validation"
import useKeyboardVisible from "../hooks/useKeyboardVisible"
import Animated, { useAnimatedStyle, withTiming } from "react-native-reanimated"
import { navigate } from "../utils/RootNavigation"
import Logo from "../components/Logo"
import AppleLoginButton from "../components/AppleLoginButton"
import GoogleLoginButton from "../components/GoogleLoginButton"
import { supabase } from "../supabase"
import { AUTH_CALLBACK_URL } from "../utils/constants"
import { useSession } from "../providers/Session/SessionProvider";
import { logger } from "../logger"

const Login = () => {
  const [email, setEmail] = useState("")
  const [sending, setSending] = useState(false)
  const keyboardVisible = useKeyboardVisible()
  const { height } = useWindowDimensions()
  const { authErrorMessage } = useSession()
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

  const animatedLogoSize = useAnimatedStyle(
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
    setSending(true)

    if (!isValidEmail(email)) {
      Alert.alert(
        "Email doesn't seem valid.",
        "Please double check your email address.",
      )

      setSending(false)

      return;
    }

    const { data, error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: AUTH_CALLBACK_URL,
      }
    });

    if (error) {
      logger.error(error);
      Alert.alert(
        'Something went wrong',
        'Please try again. If problem persists, please contact support.',
      );

      setSending(false)

      return;
    }

    setSending(false)

    if (!data.user) {
      navigate("EmailSent", { email })
    }
  }

  return (
    <SafeAreaView style={{ backgroundColor: COLORS.gray[400] }}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <Animated.View style={[styles.container, animatedPaddingTop]}>
          <Animated.View style={animatedLogoSize}>
            <Logo />
          </Animated.View>

          <Text style={styles.heading}>Get your pass to Aurora</Text>
          <Text
            style={{
              ...FONTS.lg,
              fontWeight: FONTWEIGHTS.light,
              textAlign: "center",
              maxWidth: 260,
              marginTop: SIZES.sm,
            }}
          >
            Lorem ipsum dolor sit amet, consectetuer adipiscing elit
          </Text>

          {authErrorMessage && (
            <Text style={styles.errorMessage}>{authErrorMessage}</Text>
          )}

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
            <AppleLoginButton />
            <GoogleLoginButton />
          </View>
        </Animated.View>
      </TouchableWithoutFeedback>
    </SafeAreaView>
  )
}

export default Login

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.gray[400],
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SIZES.xl,
    paddingBottom: 100,
  },
  heading: {
    ...FONTS.xl,
    fontWeight: FONTWEIGHTS.medium,
    marginTop: SIZES["2xl"],
    textAlign: "center",
  },
  inputContainer: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.lg,
    width: "100%",
    paddingHorizontal: SIZES.xl,
    paddingVertical: SIZES.lg,
    marginTop: SIZES.lg,
    marginBottom: SIZES.xl,
  },
  inputLabel: {
    ...FONTS.md,
    fontWeight: FONTWEIGHTS.normal,
    color: COLORS.gray[600],
    marginBottom: SIZES.xs,
  },
  input: {
    ...FONTS.lg,
    fontWeight: FONTWEIGHTS.normal,
    color: COLORS.black,
  },
  dividerContainer: {
    position: "relative",
    alignItems: "center",
    marginVertical: SIZES["2xl"],
  },
  dividerText: {
    ...FONTS.sm,
    fontWeight: FONTWEIGHTS.semibold,
    textTransform: "uppercase",
    color: COLORS.gray[600],
    backgroundColor: COLORS.gray[400],
    paddingHorizontal: SIZES.xl,
  },
  divider: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 1,
    top: "50%",
    backgroundColor: COLORS.transparentBlack(100),
  },
  errorMessage: {
    ...FONTS.md,
    paddingTop: SIZES.xl,
    paddingBottom: SIZES.sm,
    color: COLORS.red[500],
    fontWeight: FONTWEIGHTS.semibold,
  }
})
