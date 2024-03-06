import { Platform, StyleSheet } from "react-native"
import analytics from "@react-native-firebase/analytics"
import * as AppleAuthentication from "expo-apple-authentication"
import { useCallback } from "react"
import { COLORS, SIZES } from "../constants/theme"
import Button from "./Button"
import AppleIcon from "../icons/AppleIcon"
import { getErrorCode, toError } from "../utils/errors"
import { supabase } from "../supabase"
import { JwtTokenSet } from "../types/jwt"
import { env } from "../env"
import { logger } from "../logger"
import { useAlertModal } from "../providers/AlertModalProvider"

class AppleSignInError extends Error {
  description: string

  _isAppleSignInError: boolean

  constructor(message: string, description: string) {
    super(message)
    this.name = "AppleSignInError"
    this.description = description
    this._isAppleSignInError = true
  }
}

const isAppleSignInError = (error: unknown): error is AppleSignInError => {
  return (error as AppleSignInError)._isAppleSignInError
}

/**
 * Exchange an identity token for a full token set.
 *
 * The flow goes as follows:
 * - Use the relevant Expo module to sign in with Apple.
 * - Take the returned access token and exchange for a full token set.
 * - Use the token set to sign in with Supabase.
 */
const exchangeSupabaseIdToken = async (
  identityToken: string
): Promise<JwtTokenSet> => {
  const url = new URL("/auth/v1/token?grant_type=id_token", env.SUPABASE_URL)

  const res = await fetch(url.href, {
    method: "POST",
    body: JSON.stringify({ id_token: identityToken, provider: "apple" }),
    headers: {
      "Content-Type": "application/json",
      apikey: env.SUPABASE_ANON_KEY,
    },
  })

  const data = await res.json()

  if (res.ok) {
    return data as unknown as JwtTokenSet
  }

  const errorMessage = `Failed to exchange token: ${res.status} - ${data.message}`

  logger.warn(errorMessage)

  if (data.code === "23505") {
    throw new AppleSignInError(
      errorMessage,
      "Please try again using the method you first used to sign up."
    )
  }

  throw new AppleSignInError(errorMessage, "Please try again.")
}

const signInWithApple = async () => {
  let credential: AppleAuthentication.AppleAuthenticationCredential

  try {
    credential = await AppleAuthentication.signInAsync({
      requestedScopes: [
        AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
        AppleAuthentication.AppleAuthenticationScope.EMAIL,
      ],
    })
  } catch (error) {
    if (getErrorCode(error) === "ERR_CANCELED") {
      return
    }

    throw new Error(`[${getErrorCode(error)}]: ${toError(error).message}`)
  }

  const { identityToken } = credential

  if (!identityToken) {
    throw new Error("No identity token provided with returned credentials")
  }

  const tokenSet = await exchangeSupabaseIdToken(identityToken)

  if (!tokenSet.refresh_token) {
    throw new Error("No refresh_token was returned with the token set")
  }

  const { error: sessionError } = await supabase().auth.setSession({
    access_token: tokenSet.access_token,
    refresh_token: tokenSet.refresh_token,
  })

  if (sessionError) {
    throw new Error(sessionError.message)
  }

  analytics().logLogin({ method: "apple" })
}

const AppleLoginButton = () => {
  const { showAlertModal } = useAlertModal()

  const signIn = useCallback(async () => {
    try {
      await signInWithApple()
    } catch (err) {
      logger.error(err)
      showAlertModal(
        "Sign in failed",
        isAppleSignInError(err) ? err.description : "Please try again"
      )
    }
  }, [showAlertModal])

  if (Platform.OS !== "ios") {
    return null
  }

  return (
    <Button
      style={{
        marginBottom: SIZES.md,
      }}
      type="black"
      onPress={signIn}
      icon={<AppleIcon style={styles.buttonIcon} color={COLORS.white} />}
    >
      Sign in with Apple
    </Button>
  )
}

export default AppleLoginButton

const styles = StyleSheet.create({
  buttonIcon: {
    height: 18,
    width: 18,
  },
})
