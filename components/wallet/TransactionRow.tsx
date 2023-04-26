import type { ReactNode } from "react"
import { StyleSheet, Text, View } from "react-native"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../../constants/theme"

type TransactionRowProps = {
  title: string;
  value?: ReactNode
  children?: ReactNode
}

const TransactionRow = ({
  title,
  value,
  children,
}: TransactionRowProps) => (
  <View style={styles.container}>
    <Text style={styles.title}>{title}</Text>
    <View style={styles.row}>
      <Text style={styles.value}>
        {value}
      </Text>
      {children}
    </View>
  </View>
)

export default TransactionRow

const styles = StyleSheet.create({
  container: {
    width: "100%",
    backgroundColor: COLORS.white,
    paddingHorizontal: SIZES.xl,
    paddingVertical: SIZES.lg,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  title: {
    ...FONTS.md,
    marginBottom: SIZES.xs,
    fontWeight: FONTWEIGHTS.normal,
    color: COLORS.gray[600],
  },
  value: {
    ...FONTS["2xl"],
    fontWeight: FONTWEIGHTS.normal,
  },
})
