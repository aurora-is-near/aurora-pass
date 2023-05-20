import { Alert, StyleSheet } from "react-native"
import Constants from 'expo-constants';
import analytics from '@react-native-firebase/analytics'
import Button from "./Button"
import GoogleIcon from "../icons/GoogleIcon";
import * as AuthSession from 'expo-auth-session';
import { supabase } from "../supabase";
import { SUPABASE_URL } from "@env";
import { AUTH_CALLBACK_URL } from "../utils/constants";
import { logger } from "../logger";

const showFailedAlert = () => {
  Alert.alert('Sign in failed', 'Please try again');
};

const signInViaBrowser = async (provider: 'google') => {
  if (Constants.manifest) {
    Constants.manifest.originalFullName =
      `@${Constants.manifest.owner}/${Constants.manifest.slug}`;
  }

  let result: AuthSession.AuthSessionResult;

  const { href: authUrl } = new URL(
    `/auth/v1/authorize?provider=${provider}&redirect_to=${AUTH_CALLBACK_URL}`,

    SUPABASE_URL,
  );

  try {
    result = await AuthSession.startAsync({ authUrl, returnUrl: AUTH_CALLBACK_URL });
  } catch (error) {
    logger.error(error);
    showFailedAlert();

    return;
  }

  const stringifiedResult = JSON.stringify(result);

  if (['dismiss', 'cancel'].includes(result.type)) {
    return;
  }

  if (result.type !== 'success') {
    logger.error(`Sign in result: ${result.type} ${stringifiedResult}`);
    showFailedAlert();

    return;
  }

  if (!result.params?.refresh_token) {
    logger.error(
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
    logger.error(`${sessionError.message} ${stringifiedResult}`);
    showFailedAlert();

    return;
  }

  analytics().logLogin({ method: 'google' });
};

const signInWithGoogle = async () => {
  signInViaBrowser('google');
};

const GoogleLoginButton = () => (
  <Button
    type="white"
    onPress={signInWithGoogle}
    icon={<GoogleIcon style={styles.buttonIcon} />}
  >
    Sign in with Google
  </Button>
)

export default GoogleLoginButton

const styles = StyleSheet.create({
  buttonIcon: {
    height: 18,
    width: 18,
  },
})
