import { Alert, StyleSheet } from "react-native"
import Constants from 'expo-constants';
import { SIZES, COLORS } from "../constants/theme"
import Button from "./Button"
import GoogleIcon from "../assets/icons/GoogleIcon";
import AppleIcon from "../assets/icons/AppleIcon"
import { getErrorCode, toError } from "../utils/errors";
import * as AppleAuthentication from "expo-apple-authentication";
import * as AuthSession from 'expo-auth-session';
import supabase from "../utils/supabase";
import { JwtTokenSet } from "../types/jwt";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "@env";

type OauthProvider = 'apple' | 'google';
type OauthLoginButtonProps = {
  provider: OauthProvider;
}

const CALLBACK_URL = `${Constants.manifest?.scheme}://auth-callback`;

/**
 * Exchange an identity token for a full token set.
 *
 * For any third party providers where we do not open a web browser to sign in
 * (e.g. Apple) the flow goes as follows:
 * - Use the relevant Expo module to sign in with the third party.
 * - Take the returned access token and exchange for a full token set.
 * - Use the token set to sign in with Supabase.
 */
const exchangeSupabaseIdToken = async (
  provider: OauthProvider,
  identityToken: string,
): Promise<JwtTokenSet> => {
  const url = new URL(
    '/auth/v1/token?grant_type=id_token',
    process.env.SUPABASE_URL
  );

  const res = await fetch(url.href, {
    method: 'POST',
    body: JSON.stringify({ id_token: identityToken, provider }),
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

export const signInViaBrowser = async (provider: 'google') => {
  let result: AuthSession.AuthSessionResult;

  const { href: authUrl } = new URL(
    `/auth/v1/authorize?provider=${provider}&redirect_to=${CALLBACK_URL}`,
    SUPABASE_URL,
  );

  try {
    result = await AuthSession.startAsync({ authUrl, returnUrl: CALLBACK_URL });
  } catch (error) {
    console.error(error);
    showFailedAlert();

    return;
  }

  const stringifiedResult = JSON.stringify(result);

  if (['dismiss', 'cancel'].includes(result.type)) {
    return;
  }

  if (result.type !== 'success') {
    console.error(`Sign in result: ${result.type} ${stringifiedResult}`);
    showFailedAlert();

    return;
  }

  if (!result.params?.refresh_token) {
    console.error(
      `No refresh_token was returned with the token set ${stringifiedResult}`,
    );

    showFailedAlert();

    return;
  }

  const { error: sessionError } = await supabase.auth.setSession({
    access_token: result.params.access_token,
    refresh_token: result.params.refresh_token,
  });

  if (sessionError) {
    console.error(new Error(`${sessionError.message} ${stringifiedResult}`));
    showFailedAlert();
  }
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
    if (getErrorCode(error) === 'ERR_REQUEST_CANCELED') {
      return;
    }

    console.error(`[${getErrorCode(error)}]: ${toError(error).message}`)
    showFailedAlert()

    return;
  }

  const { identityToken } = credential

  if (!identityToken) {
    console.error('No identity token provided with returned credentials')
    showFailedAlert()

    return;
  }

  let tokenSet: JwtTokenSet;

  try {
    tokenSet = await exchangeSupabaseIdToken('apple', identityToken);
  } catch (err) {
    console.error(err)
    showFailedAlert()

    return
  }

  if (!tokenSet.refresh_token) {
    console.error('No refresh_token was returned with the token set')
    showFailedAlert()

    return;
  }

  await supabase.auth.setSession({
    access_token: tokenSet.access_token,
    refresh_token: tokenSet.refresh_token,
  });
};

const signInWithGoogle = async () => {
  signInViaBrowser('google');
};

const OauthLoginButton = ({ provider }: OauthLoginButtonProps) => {
  if (provider === 'apple') {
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

  if (provider === 'google') {
    return (
      <Button
        type="white"
        onPress={signInWithGoogle}
        icon={<GoogleIcon style={styles.buttonIcon} />}
      >
        Sign in with Google
      </Button>
    )
  }

  return null;
}

export default OauthLoginButton

const styles = StyleSheet.create({
  buttonIcon: {
    height: 18,
    width: 18,
  },
})
