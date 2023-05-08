import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { useEffect, useState } from 'react';
import { navigate } from '../utils/RootNavigation';
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from '../constants/theme';
import { RootStackParamList } from '../components/Screens';
import EmailIcon from '../icons/EmailIcon';
import Logo from '../components/Logo';

type Props = NativeStackScreenProps<RootStackParamList, 'EmailSent'>;

type EmailProvider = {
  name: string;
  scheme: string;
};

const emailProviders: EmailProvider[] = [
  {
    name: 'Mail',
    scheme: 'message://',
  },
  {
    name: 'Gmail',
    scheme: 'googlegmail://',
  },
  {
    name: 'Outlook',
    scheme: 'ms-outlook://',
  },
];

const EmailSent = ({ route }: Props) => {
  const { email } = route.params;
  const [availableEmailProviders, setAvailableEmailProviders] = useState<
    EmailProvider[]
  >([]);

  const loadEmailProviders = async () => {
    const providers: EmailProvider[] = [];

    await Promise.all(
      emailProviders.map(async (provider) => {
        if (await Linking.canOpenURL(provider.scheme)) {
          providers.push(provider);
        }
      }),
    );

    setAvailableEmailProviders(providers);
  };

  useEffect(() => {
    void loadEmailProviders();
  }, []);

  return (
    <View style={styles.container}>
      <View
        style={{
          position: 'relative',
        }}>
        <Logo>
          <EmailIcon color={COLORS.white} />
        </Logo>
        <View style={styles.logoDecoration}>
          <View style={styles.logoCircle} />
        </View>
      </View>
      <Text
        style={{
          ...FONTS.xl,
          fontWeight: FONTWEIGHTS.medium,
          marginTop: SIZES['2xl'],
          textAlign: 'center',
        }}>
        Check your email.
      </Text>
      <Text
        style={{
          ...FONTS.lg,
          fontWeight: FONTWEIGHTS.light,
          textAlign: 'center',
          maxWidth: 260,
          marginTop: SIZES.sm,
        }}>
        Follow the link sent to {email.toLowerCase()}.
      </Text>
      {emailProviders.map((emailProvider) => (
        <Pressable
          key={emailProvider.name}
          onPress={() => {
            Linking.openURL(emailProvider.scheme);
          }}
          style={styles.button}>
          <Text style={styles.buttonText}>Open {emailProvider.name}</Text>
        </Pressable>
      ))}
      <Pressable
        onPress={() => navigate('Login')}
        style={{
          marginTop: SIZES.xl,
          padding: SIZES.md,
        }}>
        <Text
          style={{
            ...FONTS.sm,
            textDecorationLine: 'underline',
          }}>
          Didn't receive an email? Try again.
        </Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: SIZES.lg,
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: SIZES.xl,
    padding: SIZES.md,
    width: 200,
  },
  buttonText: {
    ...FONTS.lg,
    fontWeight: FONTWEIGHTS.normal,
    lineHeight: 0,
  },
  container: {
    alignItems: 'center',
    backgroundColor: COLORS.gray[400],
    flex: 1,
    justifyContent: 'center',
    paddingBottom: SIZES['4xl'],
    paddingHorizontal: SIZES.xl,
    paddingTop: 100,
  },
  logoCircle: {
    backgroundColor: COLORS.red[500],
    borderRadius: 9999,
    height: '100%',
    width: '100%',
  },
  logoDecoration: {
    backgroundColor: COLORS.gray[400],
    borderRadius: 9999,
    height: 28,
    padding: SIZES.xs,
    position: 'absolute',
    right: -6,
    top: -6,
    width: 28,
  },
});

export default EmailSent;
