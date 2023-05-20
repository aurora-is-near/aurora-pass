import { StyleSheet, Text } from "react-native"
import { SavedTransaction } from "../../types/custom"
import { COLORS, FONTS, FONTWEIGHTS } from "../../constants/theme"
import { capitalizeFirstLetter } from "../../utils/helpers"
import { format } from "date-fns"

type TransactionStatusTextProps = {
  transaction: SavedTransaction
  dateFormat: string
}

export const TransactionStatusText = ({
  transaction,
  dateFormat,
}: TransactionStatusTextProps) => (
  <Text style={styles.transactionStatusText}>
    {transaction.status === "succeded"
      ? format(Date.parse(transaction.date), dateFormat)
      : capitalizeFirstLetter(transaction.status)}
  </Text>
)

const styles = StyleSheet.create({
  transactionStatusText: {
    ...FONTS.sm,
    fontWeight: FONTWEIGHTS.normal,
    lineHeight: FONTS.sm.fontSize,
    color: COLORS.gray[900],
  },
})
