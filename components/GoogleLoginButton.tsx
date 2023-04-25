import { Alert, StyleSheet } from "react-native"
import Constants from 'expo-constants';
import Button from "./Button"
import GoogleIcon from "../assets/icons/GoogleIcon";
import * as AuthSession from 'expo-auth-session';
import supabase from "../utils/supabase";
import { SUPABASE_URL } from "@env";

const CALLBACK_URL = `${Constants.manifest?.scheme}://auth-callback`;

const showFailedAlert = () => {
  Alert.alert('Sign in failed', 'Please try again');
};

const signInViaBrowser = async (provider: 'google') => {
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
