import { useEffect, useState } from 'react';
import { Share, StyleSheet, Text, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import * as Clipboard from 'expo-clipboard';
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from '../constants/theme';
import useWallet from '../hooks/useWallet';
import Button from '../components/Button';
import ShareIcon from '../icons/ShareIcon';
import CheckIcon from '../icons/CheckIcon';
import PullTab from '../components/PullTab';

const ReceiveModal = () => {
  const [didCopy, setDidCopy] = useState(false);
  const { walletAddress: address } = useWallet();

  useEffect(() => {
    if (didCopy) {
      const timeout = setTimeout(() => setDidCopy(false), 1000);

      return () => clearTimeout(timeout);
    }
  }, [didCopy]);

  if (!address) {
    return null;
  }

  const half1 = address.substring(0, address.length / 2);
  const half2 = address.substring(address.length / 2);

  const copyAddress = async () => {
    await Clipboard.setStringAsync(address);
    setDidCopy(true);
  };

  const shareAddress = async () =>
    Share.share({
      message: address,
    });

  return (
    <View style={styles.container}>
      <PullTab />
      <View style={{ width: '100%' }}>
        <Text style={styles.heading}>Receive</Text>
        <Text style={styles.paragraph}>
          This is your unique account address.
        </Text>
        <Text style={styles.paragraph}>
          Share it with someone to receive tokens.
        </Text>
        <View style={styles.codeContainer}>
          <QRCode value={address} size={180} />
          <View style={styles.addressContainer}>
            <Text style={styles.paragraph}>{half1}</Text>
            <Text style={styles.paragraph}>{half2}</Text>
          </View>
        </View>
      </View>

      <View style={{ width: '100%' }}>
        <Button
          onPress={shareAddress}
          style={{ marginTop: SIZES.xl }}
          icon={
            <ShareIcon style={{ width: 18, height: 18 }} color={COLORS.white} />
          }>
          Share
        </Button>
        <Button
          type="transparent"
          onPress={copyAddress}
          style={{ marginTop: SIZES.md }}
          icon={
            didCopy ? (
              <CheckIcon
                color={COLORS.auroraDark}
                style={{ width: 18, height: 18 }}
              />
            ) : null
          }>
          {didCopy ? 'Copied' : 'Copy address'}
        </Button>
      </View>
    </View>
  );
};

export default ReceiveModal;

const styles = StyleSheet.create({
  addressContainer: {
    marginTop: SIZES['2xl'],
  },
  codeContainer: {
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: SIZES.xl,
    justifyContent: 'center',
    marginTop: SIZES['2xl'],
    paddingBottom: SIZES['2xl'],
    paddingTop: SIZES['4xl'],
    width: '100%',
  },
  container: {
    alignItems: 'center',
    backgroundColor: COLORS.gray[400],
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: SIZES.xl,
    paddingVertical: 25,
    position: 'relative',
  },
  heading: {
    ...FONTS.lg,
    fontWeight: FONTWEIGHTS.normal,
    marginBottom: SIZES.xs,
    textAlign: 'center',
  },
  paragraph: {
    ...FONTS.sm,
    color: COLORS.gray[700],
    fontWeight: FONTWEIGHTS.normal,
    textAlign: 'center',
  },
});
