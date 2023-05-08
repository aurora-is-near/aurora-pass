import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import AlertIcon from '../icons/AlertIcon';
import Button from '../components/Button';
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from '../constants/theme';
import { useAuth } from '../hooks/useAuth';
import useWallet, { getSignerWallet } from '../hooks/useWallet';
import saveAddress from '../utils/saveAddress';
import useWalletConnect from '../hooks/useWalletConnect';

const LinkWallet = () => {
  const [loading, setLoading] = useState(false);
  const { user, signOut, refetchUser } = useAuth();
  const { walletAddress: address, deleteWallet } = useWallet();
  const { deleteAllPairings } = useWalletConnect();

  if (!address || !user) {
    return null;
  }

  const half1 = address.substring(0, address.length / 2);
  const half2 = address.substring(address.length / 2);

  const linkAddress = async () => {
    try {
      setLoading(true);

      const wallet = await getSignerWallet({ address });

      if (!wallet) {
        throw 'Error getting wallet.';
      }

      const status = await saveAddress(wallet, user.nonce, user.id);

      await refetchUser();

      if (status !== 200) {
        throw 'Error saving address.';
      }

      setLoading(false);
    } catch (error) {
      setLoading(false);
      Alert.alert('Saving address failed.');
    }
  };

  return (
    <View style={styles.container}>
      <View />

      <View style={{ alignItems: 'center' }}>
        <View style={styles.iconContainer}>
          <AlertIcon color={COLORS.yellow[600]} style={styles.icon} />
        </View>
        <Text style={styles.heading}>
          Your wallet address is linked to another account.
        </Text>
        <Text style={styles.paragraph}>{half1}</Text>
        <Text style={styles.paragraph}>{half2}</Text>
      </View>

      <View style={{ width: '100%' }}>
        <Button loading={loading} disabled={loading} onPress={linkAddress}>
          Link to this account
        </Button>
        <Button
          type="transparent"
          style={{ marginTop: SIZES.sm }}
          onPress={() => {
            deleteAllPairings(), deleteWallet();
            signOut();
          }}>
          Log out
        </Button>
      </View>
    </View>
  );
};

export default LinkWallet;

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: COLORS.gray[400],
    flex: 1,
    justifyContent: 'space-between',
    paddingBottom: SIZES['4xl'],
    paddingHorizontal: SIZES.xl,
    paddingTop: 100,
  },
  heading: {
    ...FONTS['2xl'],
    fontWeight: FONTWEIGHTS.normal,
    marginBottom: SIZES.md,
    marginTop: SIZES.xl,
    textAlign: 'center',
  },
  icon: {
    height: 60,
    width: 60,
  },
  iconContainer: {
    alignItems: 'center',
    backgroundColor: COLORS.yellow[500],
    borderRadius: SIZES['2xl'],
    height: 110,
    justifyContent: 'center',
    width: 110,
  },
  paragraph: {
    ...FONTS.lg,
    color: COLORS.gray[700],
    fontWeight: FONTWEIGHTS.light,
    maxWidth: 250,
    textAlign: 'center',
  },
});
