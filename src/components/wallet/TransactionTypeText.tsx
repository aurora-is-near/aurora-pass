import { StyleSheet, Text, View } from "react-native"
import { SavedTransaction, WalletTransaction } from "../../types/custom"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../../constants/theme"
import ArrowRightIcon from "../../icons/ArrowRightIcon"
import { capitalizeFirstLetter } from "../../utils/helpers"

type TransactionTypeTextProps = {
  transaction: SavedTransaction
  isLarge?: boolean
}

export const TransactionTypeText = ({
  transaction,
  isLarge,
}: TransactionTypeTextProps) => {
  const textStyle = isLarge
    ? styles.transactionTextLarge
    : styles.transactionText

  const arrowStyle = isLarge ? styles.arrowLarge : styles.arrow

  return (
    <View style={styles.container}>
      {transaction.type === "swap" ? (
        <>
          <Text style={textStyle}>{transaction.fromToken?.symbol}</Text>
          <ArrowRightIcon color={COLORS.black} style={arrowStyle} />
          <Text style={textStyle}>{transaction.toToken?.symbol}</Text>
        </>
      ) : transaction.type === "send" || transaction.type === "receive" ? (
        <Text style={textStyle}>
          {`${capitalizeFirstLetter(transaction.type)} ${
            transaction.token?.symbol
          }`}
        </Text>
      ) : (
        <Text style={textStyle}>
          {transaction.dappName ?? "App"}:{" "}
          {transaction.parsedData?.nearFunctionName ??
            transaction.parsedData?.name ??
            ((transaction.tx as WalletTransaction).from
              ? (transaction.tx as WalletTransaction).to
                ? "function call"
                : "deploy contract"
              : "received tokens")}
        </Text>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  arrow: {
    height: 8,
    marginHorizontal: SIZES.xs,
    width: 8,
  },
  arrowLarge: {
    height: 10,
    marginHorizontal: SIZES.xs,
    width: 10,
  },
  container: {
    alignItems: "center",
    flexDirection: "row",
  },
  transactionText: {
    ...FONTS.md,
    fontWeight: FONTWEIGHTS.normal,
  },
  transactionTextLarge: {
    ...FONTS.xl,
    fontWeight: FONTWEIGHTS.medium,
  },
})
