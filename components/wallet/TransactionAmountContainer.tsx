import { StyleSheet, Text, View } from "react-native";
import { SavedTransaction } from "../../types/custom";
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../../constants/theme";
import { ReactNode } from "react";

type TransactionAmountContainerProps = {
  transaction: SavedTransaction
  children: ReactNode
}

export const TransactionAmountContainer = ({
  transaction,
  children,
}: TransactionAmountContainerProps) => (
  <View
    style={{
      ...styles.transactionAmountContainer,
      backgroundColor:
        transaction.type === "receive" ||
        transaction.toToken?.symbol === "AURORA"
          ? COLORS.green[400]
          : COLORS.gray[500],
    }}
  >
    <Text style={styles.transactionAmountText}>
      {children}
    </Text>
  </View>
)


const styles = StyleSheet.create({
  transactionAmountContainer: {
    borderRadius: SIZES.sm,
    paddingHorizontal: SIZES.sm,
    paddingVertical: SIZES.xs,
  },
  transactionAmountText: {
    ...FONTS.sm,
    fontWeight: FONTWEIGHTS.normal,
    color: COLORS.green[700],
  },
})
