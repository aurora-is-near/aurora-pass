import { useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { setItemAsync } from 'expo-secure-store';
import { navigate, navigationRef } from '../../utils/RootNavigation';
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from '../../constants/theme';
import { getMnemonic } from '../../hooks/useWallet';
import { BACKUP_DONE } from '../../utils/constants';

const Test = () => {
  const [mnemonicIndexes, setMnemonicIndexes] = useState<number[]>([]);
  const [selectedWords, setSelectedWords] = useState<string[]>([]);
  const [mnemonic, setMnemonic] = useState<string[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const mnemonic = await getMnemonic({ skipAuth: true });

        setMnemonic(mnemonic.split(' '));
      } catch (error) {
        console.error(error);
        navigationRef.goBack();
      }
    })();
  }, []);

  const regenerateTest = () => {
    setSelectedWords([]);
    setMnemonicIndexes(
      [...Array(12).keys()]
        .sort(() => Math.random() - 0.5)
        .slice(0, 4)
        .sort((a, b) => a - b),
    );
  };

  useEffect(() => regenerateTest(), []);

  useEffect(() => {
    if (selectedWords.length !== 4) {
      return;
    }

    (async () => {
      await setItemAsync(BACKUP_DONE, 'true');
      navigate('MnemonicComplete');
    })();
  }, [selectedWords]);

  const shuffledMnemonic = useMemo(
    () => [...mnemonic].sort(() => Math.random() - 0.5),
    [mnemonic],
  );

  const handleWordSelect = (word: string) => {
    if (selectedWords.length >= 4) {
      return;
    }

    const correctWordIndex = mnemonicIndexes[selectedWords.length];

    if (mnemonic[correctWordIndex] === word) {
      setSelectedWords((prev) => [...prev, word]);
    } else {
      regenerateTest();
    }
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ScrollView
        alwaysBounceVertical={false}
        contentContainerStyle={styles.container}>
        <Text style={styles.heading}>Confirm your recovery phrase</Text>
        <Text style={styles.paragraph}>
          To be sure you wrote down your recovery phrase correctly, please
          select the correct words in the fields below.
        </Text>
        <View style={styles.mnemonicBox}>
          {mnemonicIndexes.map((key, index) => {
            const active = selectedWords.length === index;

            return (
              <View key={key} style={styles.mnemonicPhraseContainer}>
                <View
                  style={[
                    styles.mnemonicPhrase,
                    { borderColor: active ? COLORS.gray[700] : 'transparent' },
                  ]}>
                  <Text style={styles.mnemonicNumber}>{key + 1}</Text>
                  <Text style={{ ...FONTS.lg, fontWeight: FONTWEIGHTS.medium }}>
                    {selectedWords[index]}
                  </Text>
                </View>
                <View
                  style={{
                    width: SIZES.xl,
                  }}
                />
              </View>
            );
          })}
        </View>
        <View style={styles.mnemonicButtonContainer}>
          {shuffledMnemonic.map((word) => {
            const disabled = selectedWords.includes(word);

            return (
              <Pressable
                key={word}
                style={[styles.mnemonicButton, { opacity: disabled ? 0.5 : 1 }]}
                onPress={() => handleWordSelect(word)}
                disabled={disabled}>
                <Text
                  style={{
                    ...FONTS.md,
                    paddingHorizontal: 15,
                    paddingVertical: 10,
                    color: COLORS.white,
                  }}>
                  {word}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default Test;

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: COLORS.gray[400],
    flexGrow: 1,
    paddingBottom: 25,
    paddingHorizontal: SIZES.xl,
  },
  heading: {
    ...FONTS.xl,
    fontWeight: FONTWEIGHTS.medium,
    textAlign: 'center',
  },
  mnemonicBox: {
    backgroundColor: COLORS.gray[500],
    borderRadius: SIZES.lg,
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: SIZES.xl,
    padding: SIZES.xl,
    paddingBottom: SIZES.xl - SIZES.md,
    width: '100%',
  },
  mnemonicButton: {
    backgroundColor: COLORS.auroraDark,
    borderRadius: SIZES.full,
    marginLeft: SIZES.sm,
    marginTop: SIZES.sm,
  },
  mnemonicButtonContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginTop: SIZES.xl,
  },
  mnemonicNumber: {
    ...FONTS.lg,
    color: COLORS.gray[600],
    fontWeight: FONTWEIGHTS.medium,
    width: 30,
  },
  mnemonicPhrase: {
    borderRadius: SIZES.sm,
    borderWidth: 2,
    flex: 1,
    flexDirection: 'row',
    padding: SIZES.sm,
  },
  mnemonicPhraseContainer: {
    flexDirection: 'row',
    marginBottom: SIZES.md,
    width: '50%',
  },
  paragraph: {
    ...FONTS.lg,
    color: COLORS.gray[700],
    fontWeight: FONTWEIGHTS.light,
    marginTop: SIZES.sm,
    textAlign: 'center',
  },
});
