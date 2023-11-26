import { StyleSheet, Text, View } from "react-native"
import { COLORS, FONTS, SIZES } from "../constants/theme"
import ExclamationIcon from "../icons/ExclamationIcon"

const FailingTxWarning = ({ message }: { message: string }) => (
  <View style={styles.container}>
    <View style={styles.icon}>
      <ExclamationIcon height={12} width={12} color={COLORS.red[700]} />
    </View>
    <View
      style={{
        flex: 1,
      }}
    >
      <Text style={styles.paragraph}>{message}</Text>
    </View>
  </View>
)

export default FailingTxWarning

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.red[300],
    borderRadius: SIZES.lg,
    flexDirection: "row",
    gap: SIZES.sm,
    marginTop: SIZES.xl,
    padding: SIZES.md,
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
