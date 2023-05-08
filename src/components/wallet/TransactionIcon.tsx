import { Image, StyleSheet, View } from 'react-native';
import { SavedTransaction } from '../../types/custom';
import ArrowUpIcon from '../../icons/ArrowUpIcon';
import ArrowDownIcon from '../../icons/ArrowDownIcon';
import { COLORS, SIZES } from '../../constants/theme';

type TransactionIconProps = {
  transaction: SavedTransaction;
  isLarge?: boolean;
};

export const TransactionIcon = ({
  transaction,
  isLarge,
}: TransactionIconProps) => {
  const logoStyles = isLarge ? styles.logoLarge : styles.logoSmall;

  const iconStyles = isLarge ? styles.arrowLarge : styles.arrowSmall;

  return (
    <View style={[styles.transactionIconContainer, logoStyles]}>
      {transaction.type === 'send' ? (
        <ArrowUpIcon color={COLORS.black} style={iconStyles} />
      ) : transaction.type === 'receive' ? (
        <ArrowDownIcon color={COLORS.black} style={iconStyles} />
      ) : (
        <Image
          source={
            transaction.dappIcon
              ? { uri: transaction.dappIcon }
              : require('../../images/AuroraLogo.png')
          }
          style={[styles.transactionIcon, logoStyles]}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  arrowLarge: {
    height: 32,
    width: 26,
  },
  arrowSmall: {
    height: 16,
    width: 13,
  },
  logoLarge: {
    borderRadius: SIZES.xl,
    height: 100,
    width: 100,
  },
  logoSmall: {
    borderRadius: SIZES.sm,
    height: 36,
    width: 36,
  },
  transactionIcon: {
    backgroundColor: COLORS.black,
    resizeMode: 'contain',
  },
  transactionIconContainer: {
    alignItems: 'center',
    backgroundColor: COLORS.white,
    justifyContent: 'center',
  },
});
