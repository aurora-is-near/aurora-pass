import { Alert, StyleSheet, Text, View } from 'react-native';
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';
import { AURORA_PLUS_API_URL } from '@env';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState } from 'react';
import { getRefreshTokenFromUrl } from '../utils/helpers';
import useWallet, { getSignerWallet } from '../hooks/useWallet';
import { useAuth } from '../hooks/useAuth';
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from '../constants/theme';
import Button from '../components/Button';
import Logo from '../components/Logo';

const RefreshSession = () => {
  const [loading, setLoading] = useState(false);
  const { walletAddress } = useWallet();
  const { signIn } = useAuth();

  const refreshSession = async () => {
    try {
      setLoading(true);

      if (!walletAddress) {
        throw new Error('No wallet address.');
      }

      // Create app URL to redirect to after login
      const redirectUrl = Linking.createURL('');

      // Get nonce from API
      const nonceRes = await fetch(`${AURORA_PLUS_API_URL}/ap/get-nonce`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          address: walletAddress,
        }),
      });

      const { nonce } = await nonceRes.json();

      if (!nonce) {
        throw new Error('Failed to get nonce.');
      }

      const wallet = await getSignerWallet({
        address: walletAddress,
        skipAuth: true,
      });

      if (!wallet) {
        throw new Error('Failed to get wallet.');
      }

      // Sign message
      const signedMessage = await wallet.signMessage(
        `Sign in to Aurora Pass. \n\nSecurity code: ${nonce}.`,
      );

      // Get login link from API
      const response = await fetch(`${AURORA_PLUS_API_URL}/ap/log-in`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          address: walletAddress,
          signedMessage,
          redirectUrl,
        }),
      });

      const { link } = await response.json();

      if (!link) {
        throw new Error('Failed to get link.');
      }

      // Ask to sign in with in-app browser
      const result = await WebBrowser.openAuthSessionAsync(link);

      if (result.type !== 'success') {
        throw new Error('Authentication failed.');
      }

      // Parse refresh token from URL
      const refreshToken = getRefreshTokenFromUrl(result.url);

      if (!refreshToken) {
        throw new Error('Failed to get refresh token.');
      }

      // Sign in with refresh token
      await signIn(refreshToken);
    } catch (error) {
      setLoading(false);
      console.log(error);
      Alert.alert('Sign in failed.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.textContainer}>
        <Logo />
        <Text style={styles.heading}>You have been signed out.</Text>
      </View>
      <Button loading={loading} disabled={loading} onPress={refreshSession}>
        Sign in
      </Button>
    </SafeAreaView>
  );
};

export default RefreshSession;

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: COLORS.gray[400],
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: SIZES.xl,
    paddingVertical: SIZES['4xl'],
  },
  heading: {
    ...FONTS['2xl'],
    fontWeight: FONTWEIGHTS.normal,
    marginTop: SIZES.xl,
    textAlign: 'center',
  },
  textContainer: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
});
