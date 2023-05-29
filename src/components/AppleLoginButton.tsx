import { Platform, StyleSheet } from "react-native"
import analytics from '@react-native-firebase/analytics'
import { SIZES, COLORS } from "../constants/theme"
import Button from "./Button"
import AppleIcon from "../icons/AppleIcon"
import { getErrorCode, toError } from "../utils/errors";
import * as AppleAuthentication from "expo-apple-authentication";
import { supabase } from "../supabase";
import { JwtTokenSet } from "../types/jwt";
import { env } from "../env";
import { logger } from "../logger";
import { useAlertModal } from "../providers/AlertModalProvider"

/**
 * Exchange an identity token for a full token set.
 *
 * The flow goes as follows:
 * - Use the relevant Expo module to sign in with Apple.
 * - Take the returned access token and exchange for a full token set.
 * - Use the token set to sign in with Supabase.
 */
const exchangeSupabaseIdToken = async (
  identityToken: string,
): Promise<JwtTokenSet> => {
  const url = new URL(
    '/auth/v1/token?grant_type=id_token',
    env.SUPABASE_URL
  );

  const res = await fetch(url.href, {
    method: 'POST',
    body: JSON.stringify({ id_token: identityToken, provider: 'apple' }),
    headers: {
      'Content-Type': 'application/json',
      apikey: env.SUPABASE_ANON_KEY,
    },
  });

  if (!res.ok) {
    throw new Error(
      `Failed to exchange token: ${res.status} - ${await res.text()}`
    )
  }

  return (res.json() as unknown as JwtTokenSet);
}

const signInWithApple = async () => {
  let credential: AppleAuthentication.AppleAuthenticationCredential;

  try {
    credential = await AppleAuthentication.signInAsync({
      requestedScopes: [
        AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
        AppleAuthentication.AppleAuthenticationScope.EMAIL,
      ],
    });
  } catch (error) {
    if (getErrorCode(error) === 'ERR_CANCELED') {
      return;
    }

    throw new Error(`[${getErrorCode(error)}]: ${toError(error).message}`)
  }

  const { identityToken } = credential

  if (!identityToken) {
    throw new Error('No identity token provided with returned credentials')
  }

  const tokenSet = await exchangeSupabaseIdToken(identityToken);

  if (!tokenSet.refresh_token) {
    throw new Error('No refresh_token was returned with the token set')
  }

  const { error: sessionError } = await supabase.auth.setSession({
    access_token: tokenSet.access_token,
    refresh_token: tokenSet.refresh_token,
  });

  if (sessionError) {
    throw new Error(sessionError.message);
  }

  analytics().logLogin({ method: 'apple' });
};

const AppleLoginButton = () => {
  const { showAlertModal } = useAlertModal()

  if (Platform.OS !== 'ios') {
    return null
  }

  const signIn = async () => {
    try {
      signInWithApple()
    } catch (err) {
      logger.error(err)
      showAlertModal('Sign in failed', 'Please try again')
    }
  }

  return (
    <Button
      style={{
        marginBottom: SIZES.md,
      }}
      type="black"
      onPress={signIn}
      icon={
        <AppleIcon style={styles.buttonIcon} color={COLORS.white} />
      }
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
