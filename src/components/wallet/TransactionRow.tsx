import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from '../../constants/theme';

type TransactionRowProps = {
  title: string;
  value?: ReactNode;
  children?: ReactNode;
};

const TransactionRow = ({ title, value, children }: TransactionRowProps) => (
  <View style={styles.container}>
    <Text style={styles.title}>{title}</Text>
    <View style={styles.row}>
      <Text style={styles.value}>{value}</Text>
      {children}
    </View>
  </View>
);

export default TransactionRow;

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.white,
    paddingHorizontal: SIZES.xl,
    paddingVertical: SIZES.lg,
    width: '100%',
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  title: {
    ...FONTS.md,
    color: COLORS.gray[600],
    fontWeight: FONTWEIGHTS.normal,
    marginBottom: SIZES.xs,
  },
  value: {
    ...FONTS['2xl'],
    fontWeight: FONTWEIGHTS.normal,
  },
});
