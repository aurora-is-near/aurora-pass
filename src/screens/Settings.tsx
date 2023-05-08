import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { getItemAsync } from 'expo-secure-store';
import * as Linking from 'expo-linking';
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from '../constants/theme';
import { useAuth } from '../hooks/useAuth';
import ChevronRightIcon from '../icons/ChevronRightIcon';
import ProfileIcon from '../icons/ProfileIcon';
import appInfo from '../../app.json';
import useWalletConnect from '../hooks/useWalletConnect';
import useWallet from '../hooks/useWallet';
import { navigate } from '../utils/RootNavigation';
import { BACKUP_DONE } from '../utils/constants';
import Logo from '../components/Logo';

const SettingsButton = ({
  children,
  showBorder,
  onPress,
}: {
  children: string;
  showBorder?: boolean;
  onPress: () => void;
}) => (
  <Pressable
    onPress={onPress}
    style={[
      styles.button,
      showBorder && { borderBottomWidth: 1, borderColor: COLORS.gray[500] },
    ]}>
    <Text style={styles.buttonText}>{children}</Text>
    <ChevronRightIcon
      color={COLORS.gray[600]}
      style={{ width: SIZES.md, height: SIZES.md }}
    />
  </Pressable>
);

const Settings = () => {
  const { user, signOut } = useAuth();
  const { deleteAllPairings } = useWalletConnect();
  const { deleteWallet } = useWallet();

  if (!user) {
    return null;
  }

  const { version } = appInfo.expo;

  const resetWallet = async () => {
    const backupDone = await getItemAsync(BACKUP_DONE);

    if (!backupDone) {
      return Alert.alert(
        'Wallet not backed up!',
        'You must back up your wallet before resetting it.',
        [
          { text: 'Backup wallet', onPress: () => navigate('Mnemonic') },
          {
            text: 'Cancel',
            style: 'cancel',
          },
        ],
      );
    }

    Alert.alert(
      'Are you sure you want to reset your wallet?',
      'Your Aurora Pass will be completely reset.',
      [
        {
          text: 'Continue',
          onPress: () => {
            deleteAllPairings();
            deleteWallet();
            signOut();
          },
        },
        {
          text: 'Cancel',
          style: 'cancel',
        },
      ],
    );
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      alwaysBounceVertical={false}>
      <View style={styles.iconContainer}>
        <ProfileIcon
          color="#AFBFBA"
          style={{
            height: '100%',
            width: '100%',
          }}
        />
      </View>
      <Text style={styles.emailText}>{user.email}</Text>

      <View style={[styles.buttonContainer, { marginTop: 45 }]}>
        <SettingsButton onPress={() => console.log('change email')}>
          Change email
        </SettingsButton>
      </View>

      <View style={[styles.buttonContainer, { marginTop: SIZES.md }]}>
        <SettingsButton onPress={() => navigate('Mnemonic')} showBorder>
          Back up wallet
        </SettingsButton>
        <SettingsButton onPress={resetWallet}>Reset wallet</SettingsButton>
      </View>

      <Text style={styles.subheading}>Find out more</Text>
      <View style={[styles.buttonContainer, { marginTop: SIZES.md }]}>
        <SettingsButton
          onPress={() => Linking.openURL('https://aurora.dev/')}
          showBorder>
          About Aurora
        </SettingsButton>
        <SettingsButton onPress={() => Linking.openURL('https://aurora.plus/')}>
          Aurora+
        </SettingsButton>
      </View>

      <Logo size={40} style={{ marginTop: SIZES['4xl'] }} />

      <Text
        style={{
          ...FONTS.sm,
          marginTop: SIZES.lg,
          fontWeight: FONTWEIGHTS.normal,
        }}>
        Aurora Pass v{version}
      </Text>
      <Text
        style={{
          ...FONTS.sm,
          color: COLORS.gray[600],
          marginTop: SIZES.xs,
          fontWeight: FONTWEIGHTS.normal,
        }}>
        &copy; Aurora Labs. All Rights Reserved.
      </Text>
      <View style={[styles.smallButtonContainer, { marginTop: SIZES.xl }]}>
        <Pressable
          style={[
            styles.button,
            {
              paddingVertical: SIZES.md,
              paddingHorizontal: SIZES.xl,
            },
          ]}
          onPress={signOut}>
          <Text>Sign out</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    backgroundColor: COLORS.white,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: SIZES.lg,
  },
  buttonContainer: {
    borderRadius: SIZES.lg,
    overflow: 'hidden',
    width: '100%',
  },
  buttonText: { ...FONTS.lg, fontWeight: FONTWEIGHTS.normal, lineHeight: 0 },
  container: {
    alignItems: 'center',
    backgroundColor: COLORS.gray[400],
    flexGrow: 1,
    paddingBottom: 60,
    paddingHorizontal: SIZES.xl,
    paddingTop: SIZES['4xl'],
  },
  emailText: {
    ...FONTS.lg,
    fontWeight: FONTWEIGHTS.normal,
    marginTop: SIZES.xl,
  },
  iconContainer: {
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: SIZES.full,
    height: 80,
    justifyContent: 'center',
    padding: SIZES.sm,
    width: 80,
  },
  smallButtonContainer: {
    borderColor: COLORS.gray[500],
    borderRadius: SIZES['4xl'],
    overflow: 'hidden',
  },
  subheading: {
    ...FONTS.md,
    color: COLORS.gray[600],
    fontWeight: FONTWEIGHTS.normal,
    marginTop: SIZES['2xl'],
    paddingLeft: SIZES.md,
    width: '100%',
  },
});

export default Settings;
