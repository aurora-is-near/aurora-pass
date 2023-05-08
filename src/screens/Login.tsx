import {
  Alert,
  Keyboard,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  useWindowDimensions,
  View,
} from 'react-native';
import { useRef, useState } from 'react';
import * as Linking from 'expo-linking';
import Animated, {
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated';
import { AURORA_PLUS_API_URL } from '@env';
import Button from '../components/Button';
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from '../constants/theme';
import { isValidEmail } from '../utils/validation';
import useKeyboardVisible from '../hooks/useKeyboardVisible';
import { navigate } from '../utils/RootNavigation';
import Logo from '../components/Logo';
import AppleLoginButton from '../components/AppleLoginButton';
import GoogleLoginButton from '../components/GoogleLoginButton';

const Login = () => {
  const [email, setEmail] = useState('');
  const [sending, setSending] = useState(false);
  const keyboardVisible = useKeyboardVisible();
  const { height } = useWindowDimensions();
  const smallScreen = height < 700;

  const initialPaddingTop = smallScreen ? 25 : 75;
  const reducedPaddingTop = smallScreen ? 25 : 25;

  const animatedPaddingTop = useAnimatedStyle(
    () => ({
      paddingTop: withTiming(
        keyboardVisible ? reducedPaddingTop : initialPaddingTop,
        { duration: 300 },
      ),
    }),
    [keyboardVisible],
  );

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
    [keyboardVisible],
  );

  const inputRef = useRef<TextInput>(null);
  const focusInput = () => inputRef.current && inputRef.current.focus();

  const sendMagicLink = async () => {
    try {
      setSending(true);

      if (!isValidEmail(email)) {
        throw {
          title: "Email doesn't seem valid.",
          message: 'Please double check your email address.',
        };
      }

      const link = Linking.createURL('');

      const response = await fetch(`${AURORA_PLUS_API_URL}/ap/sign-up`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          redirectUrl: link,
        }),
      });

      const { error } = await response.json();

      if (error) {
        throw { message: error };
      }

      setSending(false);
      navigate('EmailSent', { email });
    } catch (error: any) {
      setSending(false);

      const {
        title = 'Something went wrong',
        message = 'Please try again. If problem persists, please contact support.',
      } = error;

      Alert.alert(title, message);
    }
  };

  return (
    <SafeAreaView style={{ backgroundColor: COLORS.gray[400] }}>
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
              textAlign: 'center',
              maxWidth: 260,
              marginTop: SIZES.sm,
            }}>
            Lorem ipsum dolor sit amet, consectetuer adipiscing elit
          </Text>

          <Pressable onPress={focusInput} style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Email address</Text>
            <TextInput
              autoComplete="email"
              keyboardType="email-address"
              textContentType="emailAddress"
              autoCapitalize="none"
              onChangeText={setEmail}
              value={email}
              style={styles.input}
              ref={inputRef}
            />
          </Pressable>
          <View
            style={{
              width: '100%',
            }}>
            <Button
              onPress={sendMagicLink}
              disabled={sending}
              loading={sending}>
              Get started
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
    </SafeAreaView>
  );
};

export default Login;

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: COLORS.gray[400],
    justifyContent: 'center',
    paddingBottom: 100,
    paddingHorizontal: SIZES.xl,
  },
  divider: {
    backgroundColor: COLORS.transparentBlack(100),
    height: 1,
    left: 0,
    position: 'absolute',
    right: 0,
    top: '50%',
  },
  dividerContainer: {
    alignItems: 'center',
    marginVertical: SIZES['2xl'],
    position: 'relative',
  },
  dividerText: {
    ...FONTS.sm,
    backgroundColor: COLORS.gray[400],
    color: COLORS.gray[600],
    fontWeight: FONTWEIGHTS.semibold,
    paddingHorizontal: SIZES.xl,
    textTransform: 'uppercase',
  },
  heading: {
    ...FONTS.xl,
    fontWeight: FONTWEIGHTS.medium,
    marginTop: SIZES['2xl'],
    textAlign: 'center',
  },
  input: {
    ...FONTS.lg,
    color: COLORS.black,
    fontWeight: FONTWEIGHTS.normal,
  },
  inputContainer: {
    backgroundColor: COLORS.white,
    borderRadius: SIZES.lg,
    marginBottom: SIZES.xl,
    marginTop: SIZES.lg,
    paddingHorizontal: SIZES.xl,
    paddingVertical: SIZES.lg,
    width: '100%',
  },
  inputLabel: {
    ...FONTS.md,
    color: COLORS.gray[600],
    fontWeight: FONTWEIGHTS.normal,
    marginBottom: SIZES.xs,
  },
});
