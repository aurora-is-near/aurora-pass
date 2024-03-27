import Constants from "expo-constants"
import analytics from "@react-native-firebase/analytics"
import * as AuthSession from "expo-auth-session"
import { openAuthSessionAsync } from "expo-web-browser"
import qs from "qs"
import { useCallback } from "react"
import GoogleIcon from "../icons/GoogleIcon"
import { supabase } from "../supabase"
import { env } from "../env"
import { AUTH_CALLBACK_URL } from "../utils/constants"
import { logger } from "../logger"
import { useAlertModal } from "../providers/AlertModalProvider"
import { getQueryParams } from "../utils/query"
import ButtonNew from "./ButtonNew"

const openWebBrowserAsync = async (
  startUrl: string,
  returnUrl: string,
  showInRecents: boolean
) => {
  const result = await openAuthSessionAsync(startUrl, returnUrl, {
    showInRecents,
  })

  if (result.type === "cancel" || result.type === "dismiss") {
    return { type: result.type }
  }

  return result
}

const startAsync = async ({
  authUrl,
  returnUrl,
}: {
  authUrl: string
  returnUrl: string
}): Promise<AuthSession.AuthSessionResult> => {
  const queryString = qs.stringify({
    authUrl,
    returnUrl,
  })

  const startUrl = `https://auth.expo.io/@${Constants.expoConfig?.owner}/${Constants.expoConfig?.slug}/start?${queryString}`

  const result = await openWebBrowserAsync(startUrl, returnUrl, false)

  if (!result) {
    throw new Error("Missing result")
  }

  if (!("url" in result)) {
    if ("type" in result) {
      return result
    } else {
      throw new Error("Unexpected result with missing type")
    }
  }

  const { params, errorCode } = getQueryParams(result.url)

  return {
    type: errorCode ? "error" : "success",
    params,
    errorCode,
    authentication: null,
    url: result.url,
  }
}

const signInViaBrowser = async (provider: "google") => {
  const { href: authUrl } = new URL(
    `/auth/v1/authorize?provider=${provider}&redirect_to=${AUTH_CALLBACK_URL}`,
    env.SUPABASE_URL
  )

  const result = await startAsync({
    authUrl,
    returnUrl: AUTH_CALLBACK_URL,
  })

  const stringifiedResult = JSON.stringify(result)

  if (["dismiss", "cancel"].includes(result.type)) {
    return
  }

  if (result.type !== "success") {
    throw new Error(`Sign in result: ${result.type} ${stringifiedResult}`)
  }

  if (!result.params?.refresh_token) {
    throw new Error(
      `No refresh_token was returned with the token set ${stringifiedResult}`
    )
  }

  const { error: sessionError } = await supabase.auth.setSession({
    access_token: result.params.access_token,
    refresh_token: result.params.refresh_token,
  })

  if (sessionError) {
    throw new Error(`${sessionError.message} ${stringifiedResult}`)
  }

  analytics().logLogin({ method: "google" })
}

const GoogleLoginButton = () => {
  const { showAlertModal } = useAlertModal()

  const signInWithGoogle = useCallback(async () => {
    try {
      await signInViaBrowser("google")
    } catch (err) {
      logger.error(err)
      showAlertModal({
        title: "Sign in failed",
        message: "Please try again",
      })
    }
  }, [showAlertModal])

  return (
    <ButtonNew type="secondary" onPress={signInWithGoogle} className="w-full">
      <GoogleIcon height={18} width={18} className="w-4 h-4" />
      Sign in with Google
    </ButtonNew>
  )
}

export default GoogleLoginButton
