import { StyleSheet, Text } from "react-native"
import { FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"

const BridgeWarning = () => {
  return (
    <Text style={styles.warningText}>
      WARNING: Aurora Pass can only interract with the Aurora Networks.
      {"\n"}
      Do not bridge assets to your wallet address on Ethereum or other L2s
      unless you also control the address with a compatible wallet.
    </Text>
  )
}

export default BridgeWarning

const styles = StyleSheet.create({
  warningText: {
    ...FONTS.sm,
    fontWeight: FONTWEIGHTS.medium,
    marginTop: SIZES.lg,
  },
})
