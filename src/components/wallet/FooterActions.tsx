import { Platform, Pressable, StyleSheet, Text, View } from "react-native"
import * as Linking from "expo-linking"
import { useCallback } from "react"
import { COLORS, FONTS, SIZES } from "../../constants/theme"
import { useAnalytics } from "../../hooks/useAnalytics"
import { ConnectButton } from "../ConnectButton"
import { BaseContainer } from "../BaseContainer"
import useWalletConnect from "../../hooks/useWalletConnect"

const EXPLORE_ECOSYSTEM_TEXT = "Explore ecosystem"

const FooterActions = () => {
  const analytics = useAnalytics()
  const { pairings } = useWalletConnect()

  const onExploreEcosystemPress = useCallback(() => {
    analytics.logEvent("button_click", { click_text: EXPLORE_ECOSYSTEM_TEXT })
    Linking.openURL("https://aurora.dev/ecosystem")
  }, [analytics])

  if (pairings.length) {
    return null
  }

  return (
    <View style={styles.container}>
      <BaseContainer>
        <ConnectButton>Connect</ConnectButton>
        {Platform.OS !== "ios" && (
          <Pressable
            style={styles.exploreEcosystemButton}
            onPress={onExploreEcosystemPress}
          >
            <Text style={styles.exploreEcosystemButtonText}>
              {EXPLORE_ECOSYSTEM_TEXT}
            </Text>
          </Pressable>
        )}
      </BaseContainer>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.gray[100],
    width: "100%",
  },
  exploreEcosystemButton: {
    alignItems: "center",
    marginTop: SIZES.lg,
    paddingTop: SIZES.sm,
    width: "100%",
  },
  exploreEcosystemButtonText: {
    ...FONTS.md,
    color: COLORS.green[700],
  },
})

export default FooterActions
