import { useEffect, useState } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import Checkbox from 'expo-checkbox';
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from '../../constants/theme';
import { navigate, navigationRef } from '../../utils/RootNavigation';
import { getMnemonic } from '../../hooks/useWallet';
import Button from '../../components/Button';
import InfoIcon from '../../icons/InfoIcon';
import CopyIcon from '../../icons/CopyIcon';
import CheckIcon from '../../icons/CheckIcon';

const MnemonicPhrase = ({
  children,
  number,
}: {
  children: string;
  number: number;
}) => (
  <View style={styles.mnemonicPhraseContainer}>
    <Text style={styles.mnemonicNumber}>{number}</Text>
    <Text style={{ ...FONTS.lg, fontWeight: FONTWEIGHTS.medium }}>
      {children}
    </Text>
  </View>
);

const Phrase = () => {
  const [checked, setChecked] = useState(false);
  const [didCopy, setDidCopy] = useState(false);
  const [mnemonic, setMnemonic] = useState<string[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const mnemonic = await getMnemonic({});

        setMnemonic(mnemonic.split(' '));
      } catch (error) {
        console.error(error);
        navigationRef.goBack();
      }
    })();
  }, []);

  useEffect(() => {
    if (didCopy) {
      const timeout = setTimeout(() => setDidCopy(false), 1000);

      return () => clearTimeout(timeout);
    }
  }, [didCopy]);

  const toggleCheckbox = () => setChecked((prev) => !prev);

  const copyMnemonic = async () => {
    await Clipboard.setStringAsync(mnemonic.join(' '));
    setDidCopy(true);
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ScrollView
        alwaysBounceVertical={false}
        contentContainerStyle={styles.container}>
        <View />

        <View>
          <Text style={styles.heading}>Your recovery phrase</Text>
          <Text style={styles.paragraph}>
            Write down your recovery phrase in the correct order and store it in
            a safe place.
          </Text>

          <View style={styles.infoContainer}>
            <InfoIcon
              color="#62563D"
              style={{
                height: 24,
                width: 24,
                flex: 1,
                marginRight: SIZES.sm,
              }}
            />
            <Text style={styles.infoText}>
              Never share your recovery phrase with anyone, store it securely!
            </Text>
          </View>
          <View style={styles.mnemonicBox}>
            <View style={styles.mnemonicHalf}>
              {mnemonic.slice(0, 6).map((word: string, index) => (
                <MnemonicPhrase key={word} number={index + 1}>
                  {word}
                </MnemonicPhrase>
              ))}
            </View>
            <View style={styles.mnemonicHalf}>
              {mnemonic.slice(6, 12).map((word: string, index) => (
                <MnemonicPhrase key={word} number={index + 7}>
                  {word}
                </MnemonicPhrase>
              ))}
            </View>
          </View>
          <Pressable onPress={copyMnemonic} style={styles.copyButton}>
            <View style={styles.copyIcon}>
              {didCopy ? (
                <CheckIcon
                  color={COLORS.gray[600]}
                  style={{
                    height: 18,
                    width: 18,
                  }}
                />
              ) : (
                <CopyIcon
                  color={COLORS.gray[600]}
                  style={{
                    height: 28,
                    width: 28,
                  }}
                />
              )}
            </View>
            <Text style={styles.copyText}>Copy</Text>
          </Pressable>
        </View>

        <View
          style={{
            width: '100%',
          }}>
          <View
            style={{
              flexDirection: 'row',
              marginTop: SIZES.md,
            }}>
            <Checkbox
              style={{ marginTop: SIZES.xs }}
              value={checked}
              onValueChange={toggleCheckbox}
            />
            <Pressable style={styles.checkBoxButton} onPress={toggleCheckbox}>
              <Text style={styles.checkBoxText}>
                I understand that if I lose my recovery phrase, I will lose
                access to my funds
              </Text>
            </Pressable>
          </View>
          <Button
            disabled={!checked || !mnemonic.length}
            style={{
              marginTop: SIZES.lg,
            }}
            onPress={() => navigate('MnemonicTest')}>
            Continue
          </Button>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default Phrase;

const styles = StyleSheet.create({
  checkBoxButton: {
    flex: 1,
    marginLeft: 10,
  },
  checkBoxText: {
    ...FONTS.lg,
    fontWeight: FONTWEIGHTS.light,
  },
  container: {
    alignItems: 'center',
    backgroundColor: COLORS.gray[400],
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingBottom: 25,
    paddingHorizontal: SIZES.xl,
  },
  copyButton: {
    alignItems: 'center',
    alignSelf: 'center',
    flexDirection: 'row',
    marginTop: SIZES.md,
  },
  copyIcon: {
    alignItems: 'center',
    height: 28,
    justifyContent: 'center',
    width: 28,
  },
  copyText: {
    ...FONTS.lg,
    color: COLORS.gray[600],
    fontWeight: FONTWEIGHTS.medium,
    marginLeft: SIZES.sm,
  },
  heading: {
    ...FONTS.xl,
    fontWeight: FONTWEIGHTS.medium,
    textAlign: 'center',
  },
  infoContainer: {
    backgroundColor: COLORS.yellow[400],
    borderRadius: SIZES.lg,
    flexDirection: 'row',
    marginTop: SIZES.md,
    paddingHorizontal: SIZES.md,
    paddingVertical: SIZES.sm,
    width: '100%',
  },
  infoText: {
    ...FONTS.sm,
    color: '#62563D',
    flexShrink: 1,
    fontWeight: FONTWEIGHTS.normal,
  },
  mnemonicBox: {
    backgroundColor: COLORS.gray[500],
    borderRadius: SIZES.lg,
    flexDirection: 'row',
    marginTop: SIZES.md,
    padding: SIZES.xl,
    width: '100%',
  },
  mnemonicHalf: {
    marginBottom: -SIZES.md,
    width: '50%',
  },
  mnemonicNumber: {
    ...FONTS.lg,
    color: COLORS.gray[600],
    fontWeight: FONTWEIGHTS.medium,
    width: 30,
  },
  mnemonicPhraseContainer: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    marginBottom: SIZES.md,
  },
  paragraph: {
    ...FONTS.lg,
    color: COLORS.gray[700],
    fontWeight: FONTWEIGHTS.light,
    marginTop: SIZES.sm,
    textAlign: 'center',
  },
});
