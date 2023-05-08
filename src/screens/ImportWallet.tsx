import { useState } from 'react';
import {
  Alert,
  Keyboard,
  StyleSheet,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from '../constants/theme';
import Button from '../components/Button';
import useWallet from '../hooks/useWallet';
import { navigate } from '../utils/RootNavigation';

const ImportWallet = () => {
  const { importWallet } = useWallet();
  const [loading, setLoading] = useState(false);
  const [mnemonic, setMnemonic] = useState('');

  const submit = async () => {
    try {
      setLoading(true);
      const cleanedMnemonic = mnemonic.replace(/(\r\n|\r|\n|\s+)/g, ' ');

      const status = await importWallet(cleanedMnemonic);

      setLoading(false);

      if (status === 200) {
        navigate('Wallet', { backupDone: true });
      }
    } catch (error) {
      setLoading(false);
      Alert.alert(
        'Import failed',
        'Please make sure you entered the recovery phrase correctly.',
      );
    }
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <View style={styles.container}>
        <View style={styles.contentContainer}>
          <Text style={styles.paragraph}>Enter wallet recovery phrase</Text>
          <View style={styles.inputContainer}>
            <TextInput
              onChangeText={setMnemonic}
              value={mnemonic}
              style={styles.input}
              multiline
              textAlignVertical="top"
              keyboardType="default"
            />
          </View>
        </View>
        <Button onPress={submit} disabled={loading} loading={loading}>
          Import
        </Button>
      </View>
    </TouchableWithoutFeedback>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: COLORS.gray[400],
    flex: 1,
    justifyContent: 'space-between',
    paddingBottom: SIZES['4xl'],
    paddingHorizontal: SIZES.xl,
    paddingTop: 25,
  },
  contentContainer: {
    alignItems: 'center',
    width: '100%',
  },
  input: {
    ...FONTS.md,
    height: '100%',
    width: '100%',
  },
  inputContainer: {
    backgroundColor: COLORS.white,
    borderColor: COLORS.gray[500],
    borderRadius: SIZES.lg,
    borderWidth: 1,
    height: 200,
    marginTop: SIZES.xl,
    paddingHorizontal: SIZES.md,
    paddingVertical: SIZES.sm,
    width: '100%',
  },
  paragraph: {
    ...FONTS.lg,
    color: COLORS.gray[700],
    fontWeight: FONTWEIGHTS.light,
    maxWidth: 250,
    textAlign: 'center',
  },
});

export default ImportWallet;
