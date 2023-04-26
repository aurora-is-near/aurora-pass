import { Image, StyleSheet, View } from "react-native";
import { SavedTransaction } from "../../types/custom";
import ArrowUpIcon from "../../assets/icons/ArrowUpIcon";
import ArrowDownIcon from "../../assets/icons/ArrowDownIcon";
import { COLORS, SIZES } from "../../constants/theme";

type TransactionIconProps = {
  transaction: SavedTransaction
  isLarge?: boolean
}

export const TransactionIcon = ({
  transaction,
  isLarge,
}: TransactionIconProps) => {
  const logoStyles = isLarge
    ? styles.logoLarge
    : styles.logoSmall;

  const iconStyles = isLarge
    ? styles.arrowLarge
    : styles.arrowSmall;

  return (
    <View
      style={[styles.transactionIconContainer, logoStyles]}>
      {transaction.type === "send" ? (
        <ArrowUpIcon
          color={COLORS.black}
          style={iconStyles}
        />
      ) : transaction.type === "receive" ? (
        <ArrowDownIcon
          color={COLORS.black}
          style={iconStyles}
        />
      ) : (
        <Image
          source={
            transaction.dappIcon
              ? { uri: transaction.dappIcon }
              : require("../../assets/AuroraLogo.png")
          }
          style={[styles.transactionIcon, logoStyles]}
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  logoSmall: {
    height: 36,
    width: 36,
    borderRadius: SIZES.sm,
  },
  logoLarge: {
    height: 100,
    width: 100,
    borderRadius: SIZES.xl,
  },
  arrowSmall: {
    height: 16,
    width: 13,
  },
  arrowLarge: {
    height: 32,
    width: 26,
  },
  transactionIconContainer: {
    backgroundColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
  },
  transactionIcon: {
    backgroundColor: COLORS.black,
    resizeMode: "contain",
  },
})
