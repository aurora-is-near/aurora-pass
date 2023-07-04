import { StyleSheet, Text, View } from "react-native"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import ExclamationIcon from "../icons/ExclamationIcon"

const BridgeWarning = () => (
  <View style={styles.container}>
    <View style={styles.icon}>
      <ExclamationIcon height={12} width={12} color={COLORS.red[700]} />
    </View>
    <View
      style={{
        flex: 1,
      }}
    >
      <Text style={styles.heading}>
        Aurora Pass can only interact with the Aurora Networks.
      </Text>
      <Text style={styles.paragraph}>
        Do not bridge assets to your wallet address on Ethereum or other L2s
        unless you also control the address with a compatible wallet.
      </Text>
    </View>
  </View>
)

export default BridgeWarning

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.red[300],
    borderRadius: SIZES.lg,
    flexDirection: "row",
    gap: SIZES.sm,
    marginBottom: SIZES.lg,
    padding: SIZES.md,
  },
  heading: {
    ...FONTS.md,
    color: COLORS.red[800],
    fontWeight: FONTWEIGHTS.normal,
  },
  icon: {
    alignItems: "center",
    borderColor: COLORS.red[700],
    borderRadius: SIZES.full,
    borderWidth: 2,
    flexShrink: 0,
    height: 20,
    justifyContent: "center",
    marginTop: 3,
    width: 20,
  },
  paragraph: {
    ...FONTS.sm,
    color: COLORS.red[900],
    marginTop: SIZES.xs,
  },
})
