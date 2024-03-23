import { StyleSheet, Text, View } from "react-native"
import { COLORS, FONTS, SIZES } from "../constants/theme"
import { EIP155_CHAINS } from "../utils/EIP155Data"
import { Token } from "../types/custom"

type NetworkPillProps = {
  token: Token
}

export const NetworkPill = ({ token }: NetworkPillProps) => {
  const network = EIP155_CHAINS[token.chain]?.name

  if (!network) {
    return null
  }

  return (
    <View style={styles.networkContainer}>
      <Text style={styles.networkText}>{network}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  networkContainer: {
    alignSelf: "center",
    backgroundColor: COLORS.gray[300],
    borderRadius: SIZES.xs,
    marginTop: SIZES.xs,
    paddingHorizontal: 6,
    paddingVertical: SIZES.xs,
  },
  networkText: {
    ...FONTS.sm,
    color: COLORS.gray[900],
  },
})
