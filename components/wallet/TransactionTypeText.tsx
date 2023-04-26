import { StyleSheet, Text, View } from "react-native";
import { SavedTransaction } from "../../types/custom";
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../../constants/theme";
import ArrowRightIcon from "../../assets/icons/ArrowRightIcon";
import { capitalizeFirstLetter } from "../../utils/helpers";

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
    : styles.transactionText;

  const arrowStyle = isLarge
    ? styles.arrowLarge
    : styles.arrow;

  return (
    <View style={styles.container}>
      {transaction.type === "swap" ? (
        <>
          <Text style={textStyle}>
            {transaction.fromToken?.symbol}
          </Text>
          <ArrowRightIcon
            color={COLORS.black}
            style={arrowStyle}
          />
          <Text style={textStyle}>
            {transaction.toToken?.symbol}
          </Text>
        </>
      ) : transaction.type === "send" ||
        transaction.type === "receive" ? (
        <Text style={textStyle}>
          {`${capitalizeFirstLetter(transaction.type)} ${
            transaction.token?.symbol
          }`}
        </Text>
      ) : (
        <Text style={textStyle}>
          {transaction.dappName}:{" "}
          {transaction.parsedData?.name ??
            (transaction.tx.to
              ? "function call"
              : "deploy contract")}
        </Text>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
  },
  arrow: {
    marginHorizontal: SIZES.xs,
    height: 8,
    width: 8,
  },
  arrowLarge: {
    marginHorizontal: SIZES.xs,
    height: 10,
    width: 10,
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
