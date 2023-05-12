import { LinearGradient } from "expo-linear-gradient"
import { Linking, StyleSheet, Text, View } from "react-native"
import CheckIcon from "../icons/CheckIcon"
import ShareIcon from "../icons/ShareIcon"
import Button from "../components/Button"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import { useShare } from "../hooks/useShare"

const Success = ({
  heading,
  subHeading,
  explorerLink,
  onContinue,
}: {
  heading: string
  subHeading?: string
  explorerLink?: string
  onContinue: () => void
}) => {
  const { share } = useShare()

  const shareAddress = async () => {
    if (!explorerLink) return

    share({ url: explorerLink })
  }

  return (
    <View style={styles.container}>
      <LinearGradient
        style={styles.background}
        colors={[COLORS.green[500], COLORS.green[700]]}
        start={{
          x: 0,
          y: 0,
        }}
        end={{
          x: 1,
          y: 1,
        }}
      />
      <View style={styles.innerContainer}>
        <View />
        <View style={styles.contentContainer}>
          <View style={styles.iconContainer}>
            <CheckIcon color={COLORS.green[500]} style={styles.icon} />
          </View>
          <Text style={styles.heading}>{heading}</Text>
          {subHeading && <Text style={styles.subHeading}>{subHeading}</Text>}
          {explorerLink && (
            <Button
              onPress={shareAddress}
              type="transparent-white"
              style={{ marginTop: SIZES.xl }}
              icon={
                <ShareIcon
                  style={{ width: 18, height: 18 }}
                  color={COLORS.white}
                />
              }
            >
              Share explorer link
            </Button>
          )}
        </View>
        <View style={{ width: "100%" }}>
          <Button onPress={onContinue}>Done</Button>
          {explorerLink && (
            <Button
              style={{ marginTop: SIZES.md }}
              type="transparent-white"
              onPress={() => Linking.openURL(explorerLink)}
            >
              View on explorer
            </Button>
          )}
        </View>
      </View>
    </View>
  )
}

export default Success

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: "relative",
  },
  innerContainer: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: SIZES.xl,
    paddingVertical: SIZES["4xl"],
    justifyContent: "space-between",
  },
  background: {
    position: "absolute",
    width: "100%",
    height: "100%",
  },
  contentContainer: {
    alignItems: "center",
    maxWidth: 250,
  },
  iconContainer: {
    backgroundColor: COLORS.aurora,
    height: 140,
    width: 140,
    borderRadius: 9999,
    justifyContent: "center",
    alignItems: "center",
  },
  icon: {
    height: 44,
    width: 44,
  },
  heading: {
    ...FONTS["2xl"],
    fontWeight: FONTWEIGHTS.medium,
    color: COLORS.white,
    textAlign: "center",
    marginTop: SIZES["2xl"],
  },
  subHeading: {
    ...FONTS.lg,
    textAlign: "center",
    color: COLORS.transparentWhite(500),
    marginTop: SIZES.md,
  },
})
