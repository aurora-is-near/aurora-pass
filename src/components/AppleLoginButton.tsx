import { Alert, Platform, StyleSheet } from "react-native"
import analytics from '@react-native-firebase/analytics'
import { SIZES, COLORS } from "../constants/theme"
import Button from "./Button"
import AppleIcon from "../icons/AppleIcon"
import { getErrorCode, toError } from "../utils/errors";
import * as AppleAuthentication from "expo-apple-authentication";
import { supabase } from "../supabase";
import { JwtTokenSet } from "../types/jwt";
import { SUPABASE_ANON_KEY } from "@env";
import { logger } from "../logger";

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
    process.env.SUPABASE_URL
  );

  const res = await fetch(url.href, {
    method: 'POST',
    body: JSON.stringify({ id_token: identityToken, provider: 'apple' }),
    headers: {
      'Content-Type': 'application/json',
      apikey: SUPABASE_ANON_KEY,
    },
  });

  if (!res.ok) {
    throw new Error(
      `Failed to exchange token: ${res.status} - ${await res.text()}`
    )
  }

  return (res.json() as unknown as JwtTokenSet);
}

const showFailedAlert = () => {
  Alert.alert('Sign in failed', 'Please try again');
};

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

    logger.error(`[${getErrorCode(error)}]: ${toError(error).message}`)
    showFailedAlert()

    return;
  }

  const { identityToken } = credential

  if (!identityToken) {
    logger.error('No identity token provided with returned credentials')
    showFailedAlert()

    return;
  }

  let tokenSet: JwtTokenSet;

  try {
    tokenSet = await exchangeSupabaseIdToken(identityToken);
  } catch (err) {
    logger.error(err)
    showFailedAlert()

    return
  }

  if (!tokenSet.refresh_token) {
    logger.error('No refresh_token was returned with the token set')
    showFailedAlert()

    return;
  }

  const { error: sessionError } = await supabase.auth.setSession({
    access_token: tokenSet.access_token,
    refresh_token: tokenSet.refresh_token,
  });

  if (sessionError) {
    logger.error(sessionError.message);
    showFailedAlert();

    return;
  }

  analytics().logLogin({ method: 'apple' });
};

const AppleLoginButton = () => {
  if (Platform.OS !== 'ios') {
    return null
  }

  return (
    <Button
      style={{
        marginBottom: SIZES.md,
      }}
      type="black"
      onPress={signInWithApple}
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
