import {
  Keyboard,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableWithoutFeedback,
  useWindowDimensions,
  View,
} from "react-native"
import { useState } from "react"
import * as Yup from "yup"
import Animated, { useAnimatedStyle, withTiming } from "react-native-reanimated"
import { isAuthError } from "@supabase/supabase-js"
import Button from "../components/Button"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import useKeyboardVisible from "../hooks/useKeyboardVisible"
import { navigate } from "../utils/RootNavigation"
import Logo from "../components/Logo"
import AppleLoginButton from "../components/AppleLoginButton"
import GoogleLoginButton from "../components/GoogleLoginButton"
import { supabase } from "../supabase"
import { AUTH_CALLBACK_URL } from "../utils/constants"
import { useSession } from "../providers/SessionProvider"
import { logger } from "../logger"
import TextInput from "../components/TextInput"
import ErrorText from "../components/ErrorText"
import { useFormValidation } from "../hooks/useFormValidation"
import { useAlertModal } from "../providers/AlertModalProvider"
import { BaseContainer } from "../components/BaseContainer"

const Login = () => {
  const [email, setEmail] = useState("")
  const [sending, setSending] = useState(false)
  const keyboardVisible = useKeyboardVisible()
  const { height } = useWindowDimensions()
  const { showAlertModal } = useAlertModal()
  const { authErrorMessage, setAuthErrorMessage } = useSession()
  const { formErrors, isFormValid, resetFormErrors } = useFormValidation(
    Yup.object().shape({
      email: Yup.string()
        .email("That does not look like a valid email address")
        .required("Email is required"),
    })
  )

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

  const sendMagicLink = async () => {
    setSending(true)
    setAuthErrorMessage(undefined)

    const isValid = await isFormValid({ email })

    if (!isValid) {
      setSending(false)

      return
    }

    const { data, error } = await supabase().auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: AUTH_CALLBACK_URL,
      },
    })

    if (error) {
      setSending(false)

      // Log unexpected errors. If the user tries to request multiple emails
      // in a 60 second period, for example, then an error is totally expected
      // and not useful to show in our error logs.
      if (!isAuthError(error)) {
        logger.error(error)
      }

      showAlertModal(
        "Something went wrong",
        isAuthError(error)
          ? error.message
          : "Please try again. If problem persists, please contact support."
      )

      return
    }

    setSending(false)

    if (!data.user) {
      navigate("EmailSent", { email })
    }
  }

  return (
    <SafeAreaView style={styles.mainContainer}>
      <BaseContainer size="medium">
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
                color: COLORS.gray[900],
                textAlign: "center",
                maxWidth: 260,
                marginTop: SIZES.sm,
              }}
            >
              Explore the decentralized{"\n"} web today
            </Text>

            {authErrorMessage && (
              <View style={styles.errorTextContainer}>
                <ErrorText>{authErrorMessage}</ErrorText>
              </View>
            )}

            <TextInput
              label="Email address"
              autoComplete="email"
              keyboardType="email-address"
              textContentType="emailAddress"
              autoCapitalize="none"
              value={email}
              setValue={setEmail}
              onChange={resetFormErrors}
              errorMessage={formErrors.email}
            />

            <View style={styles.buttonContainer}>
              <Button
                onPress={sendMagicLink}
                disabled={sending}
                loading={sending}
              >
                Send magic link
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
      </BaseContainer>
    </SafeAreaView>
  )
}

export default Login

const styles = StyleSheet.create({
  buttonContainer: {
    paddingTop: SIZES.lg,
    width: "100%",
  },
  container: {
    alignItems: "center",
    backgroundColor: COLORS.gray[100],
    justifyContent: "center",
    paddingBottom: 100,
  },
  divider: {
    backgroundColor: COLORS.transparentBlack(100),
    height: 1,
    left: 0,
    position: "absolute",
    right: 0,
    top: "50%",
  },
  dividerContainer: {
    alignItems: "center",
    marginVertical: SIZES["2xl"],
    position: "relative",
  },
  dividerText: {
    ...FONTS.sm,
    backgroundColor: COLORS.gray[100],
    color: COLORS.gray[900],
    fontWeight: FONTWEIGHTS.semibold,
    paddingHorizontal: SIZES.xl,
    textTransform: "uppercase",
  },
  errorTextContainer: {
    paddingBottom: SIZES.sm,
    paddingTop: SIZES.xl,
  },
  heading: {
    ...FONTS.xl,
    fontWeight: FONTWEIGHTS.medium,
    marginTop: SIZES["2xl"],
    textAlign: "center",
  },
  mainContainer: {
    backgroundColor: COLORS.gray[100],
    flex: 1,
    justifyContent: "center",
  },
})
