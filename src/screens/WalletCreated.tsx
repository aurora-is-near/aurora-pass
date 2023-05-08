import { StyleSheet, Text, View } from 'react-native';
import { navigate } from '../utils/RootNavigation';
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from '../constants/theme';
import useWallet from '../hooks/useWallet';
import Button from '../components/Button';
import Logo from '../components/Logo';

const WalletCreated = () => {
  const { walletAddress: address } = useWallet();

  if (!address) {
    return null;
  }

  const half1 = address.substring(0, address.length / 2);
  const half2 = address.substring(address.length / 2);

  return (
    <View style={styles.container}>
      <View />
      <View style={{ alignItems: 'center' }}>
        <Logo />
        <Text style={styles.heading}>Wallet created!</Text>
        <Text style={styles.paragraph}>{half1}</Text>
        <Text style={styles.paragraph}>{half2}</Text>
      </View>

      <View style={{ width: '100%' }}>
        <Button onPress={() => navigate('Wallet')}>Continue</Button>
        <Button
          type="transparent"
          style={{ marginTop: SIZES.sm }}
          onPress={() => navigate('Mnemonic')}>
          Back up Recovery Phrase
        </Button>
      </View>
    </View>
  );
};

export default WalletCreated;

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
    marginBottom: SIZES.md,
    marginTop: SIZES.xl,
    textAlign: 'center',
  },
  paragraph: {
    ...FONTS.lg,
    color: COLORS.gray[700],
    fontWeight: FONTWEIGHTS.light,
    maxWidth: 250,
    textAlign: 'center',
  },
});
