import { Linking, StyleSheet, Text, View } from "react-native"
import XIcon from "../assets/icons/XIcon"
import Button from "./Button"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"

const Failure = ({
  heading,
  subHeading,
  onContinue,
  onContinueText,
  onContinueAlt,
  onContinueAltText,
  explorerLink,
}: {
  heading: string
  subHeading?: string
  onContinue: () => void
  onContinueText: string
  onContinueAlt?: () => void
  onContinueAltText?: string
  explorerLink?: string
}) => (
  <View style={styles.container}>
    <View />
    <View style={styles.contentContainer}>
      <View style={styles.iconContainer}>
        <XIcon color={COLORS.white} style={styles.icon} />
      </View>
      <Text style={styles.heading}>{heading}</Text>
      {subHeading && <Text style={styles.subHeading}>{subHeading}</Text>}
    </View>
    <View style={{ width: "100%" }}>
      <Button onPress={onContinue}>{onContinueText}</Button>
      {onContinueAlt && onContinueAltText && (
        <Button
          style={{ marginTop: SIZES.spacing.md }}
          type="transparent"
          onPress={onContinueAlt}
        >
          {onContinueAltText}
        </Button>
      )}
      {explorerLink && (
        <Button
          style={{ marginTop: SIZES.spacing.md }}
          type="transparent-white"
          onPress={() => Linking.openURL(explorerLink)}
        >
          View on explorer
        </Button>
      )}
    </View>
  </View>
)

export default Failure

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: SIZES.spacing.xl,
    paddingVertical: 50,
    justifyContent: "space-between",
  },
  contentContainer: {
    alignItems: "center",
    maxWidth: 250,
  },
  iconContainer: {
    backgroundColor: COLORS.red,
    height: 140,
    width: 140,
    borderRadius: 9999,
    justifyContent: "center",
    alignItems: "center",
  },
  icon: {
    height: 54,
    width: 54,
  },
  heading: {
    ...FONTS["2xl"],
    fontWeight: FONTWEIGHTS.medium,
    textAlign: "center",
    marginTop: SIZES.spacing["2xl"],
  },
  subHeading: {
    ...FONTS.lg,
    textAlign: "center",
    marginTop: SIZES.spacing.sm,
  },
})
