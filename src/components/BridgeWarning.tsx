import { StyleSheet, Text } from "react-native"
import { FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"

const BridgeWarning = () => {
  return (
    <Text style={styles.warningText}>
      WARNING: Aurora Pass can only send transactions on Aurora Networks.
      {"\n"}
      Do not bridge assets to your wallet address on Ethereum or other L2s
      unless you control the address with a compatible wallet.
    </Text>
  )
}

export default BridgeWarning

const styles = StyleSheet.create({
  warningText: {
    ...FONTS.md,
    fontWeight: FONTWEIGHTS.medium,
    lineHeight: 25,
    marginTop: SIZES.lg,
  },
})
