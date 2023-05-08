import { useState } from 'react';
import {
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from '../../constants/theme';
import useWallet from '../../hooks/useWallet';
import useBalances from '../../hooks/useBalances';
import TokenRow from '../../components/TokenRow';
import SearchInput from '../../components/SearchInput';
import PlusIcon from '../../icons/PlusIcon';
import { navigate } from '../../utils/RootNavigation';
import { Token } from '../../types/custom';
import { SendStackParamList } from '../../components/Screens';
import PullTab from '../../components/PullTab';

type Props = NativeStackScreenProps<SendStackParamList, 'ChooseToken'>;

const ChooseToken = ({ route }: Props) => {
  const { toAddress } = route?.params || {};

  const { walletAddress: address } = useWallet();
  const { balances } = useBalances();
  const [searchValue, setSearchValue] = useState('');

  if (!address) {
    return null;
  }

  const filteredBalances = balances.filter((token) => {
    const name = token.name.toLowerCase();
    const symbol = token.symbol.toLowerCase();
    const search = searchValue.toLowerCase();

    return name.includes(search) || symbol.includes(search);
  });

  const selectToken = (token: Token) =>
    navigate('SendModal', {
      screen: 'SendToken',
      params: { token, toAddress },
    });

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <View style={styles.container}>
        <PullTab />
        <Text style={styles.heading}>Choose token</Text>

        <SearchInput onChangeText={setSearchValue} value={searchValue} />

        <ScrollView
          alwaysBounceVertical={false}
          style={{
            flexGrow: 0,
            marginVertical: SIZES.lg,
          }}>
          {filteredBalances.length > 0 ? (
            filteredBalances.map((token, index) => (
              <TokenRow
                key={index}
                token={token}
                onPress={() => selectToken(token)}
              />
            ))
          ) : (
            <Text style={{ textAlign: 'center', paddingVertical: SIZES.lg }}>
              No tokens found.
            </Text>
          )}
        </ScrollView>

        <Pressable
          style={styles.customButton}
          onPress={() => navigate('SendModal', { screen: 'CustomToken' })}>
          <PlusIcon
            color={COLORS.black}
            style={{
              height: 14,
              width: 14,
            }}
          />
          <Text style={styles.customButtonText}>Add custom token</Text>
        </Pressable>
      </View>
    </TouchableWithoutFeedback>
  );
};

export default ChooseToken;

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.gray[400],
    flex: 1,
    paddingBottom: SIZES['4xl'],
    paddingHorizontal: SIZES.xl,
    paddingTop: 25,
    position: 'relative',
  },
  customButton: {
    alignItems: 'center',
    backgroundColor: COLORS.gray[500],
    borderRadius: SIZES.lg,
    flexDirection: 'row',
    justifyContent: 'center',
    padding: SIZES.lg,
  },
  customButtonText: {
    ...FONTS.sm,
    fontWeight: FONTWEIGHTS.normal,
    marginLeft: SIZES.sm,
  },
  heading: {
    ...FONTS.lg,
    fontWeight: FONTWEIGHTS.normal,
    marginBottom: SIZES.xs,
    textAlign: 'center',
  },
});
