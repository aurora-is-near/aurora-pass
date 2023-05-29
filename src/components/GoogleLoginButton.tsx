import { StyleSheet } from "react-native"
import Constants from 'expo-constants';
import analytics from '@react-native-firebase/analytics'
import Button from "./Button"
import GoogleIcon from "../icons/GoogleIcon";
import * as AuthSession from 'expo-auth-session';
import { supabase } from "../supabase";
import { env } from "../env";
import { AUTH_CALLBACK_URL } from "../utils/constants";
import { logger } from "../logger";
import { useAlertModal } from "../providers/AlertModalProvider";

const signInViaBrowser = async (provider: 'google') => {
  if (Constants.manifest) {
    Constants.manifest.originalFullName =
      `@${Constants.manifest.owner}/${Constants.manifest.slug}`;
  }

  const { href: authUrl } = new URL(
    `/auth/v1/authorize?provider=${provider}&redirect_to=${AUTH_CALLBACK_URL}`,
    env.SUPABASE_URL,
  );

  const result = await AuthSession.startAsync({ authUrl, returnUrl: AUTH_CALLBACK_URL });
  const stringifiedResult = JSON.stringify(result);

  if (['dismiss', 'cancel'].includes(result.type)) {
    return;
  }

  if (result.type !== 'success') {
    throw new Error(`Sign in result: ${result.type} ${stringifiedResult}`);
  }

  if (!result.params?.refresh_token) {
    throw new Error(
      `No refresh_token was returned with the token set ${stringifiedResult}`,
    );
  }

  const { error: sessionError } = await supabase.auth.setSession({
    access_token: result.params.access_token,
    refresh_token: result.params.refresh_token,
  });

  if (sessionError) {
    throw new Error(`${sessionError.message} ${stringifiedResult}`);
  }

  analytics().logLogin({ method: 'google' });
};

const GoogleLoginButton = () => {
  const { showAlertModal } = useAlertModal()

  const signInWithGoogle = async () => {
    try {
      signInViaBrowser('google')
    } catch (err) {
      logger.error(err)
      showAlertModal('Sign in failed', 'Please try again')
    }
  }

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

export default GoogleLoginButton

const styles = StyleSheet.create({
  buttonIcon: {
    height: 18,
    width: 18,
  },
})
