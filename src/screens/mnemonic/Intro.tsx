import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from '../../constants/theme';
import { navigate } from '../../utils/RootNavigation';
import Button from '../../components/Button';
import FileIcon from '../../icons/FileIcon';
import Logo from '../../components/Logo';

const Intro = () => (
  <SafeAreaView style={styles.container}>
    <View />
    <View style={{ alignItems: 'center' }}>
      <Logo>
        <FileIcon color={COLORS.white} />
      </Logo>
      <Text style={styles.heading}>Recovery phrase backup</Text>
      <Text style={styles.paragraph}>
        Find a safe and private place. Get a pen and some paper to write down
        your recovery phrase.
      </Text>
    </View>
    <Button onPress={() => navigate('MnemonicPhrase')}>Ready</Button>
  </SafeAreaView>
);

export default Intro;

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: COLORS.gray[400],
    flex: 1,
    justifyContent: 'space-between',
    paddingBottom: 25,
    paddingHorizontal: SIZES.xl,
  },
  heading: {
    ...FONTS.xl,
    fontWeight: FONTWEIGHTS.medium,
    marginTop: SIZES['2xl'],
    textAlign: 'center',
  },
  paragraph: {
    ...FONTS.lg,
    color: COLORS.gray[700],
    fontWeight: FONTWEIGHTS.light,
    marginTop: SIZES.sm,
    maxWidth: 280,
    textAlign: 'center',
  },
});
