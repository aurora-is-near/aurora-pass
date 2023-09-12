import { Platform, Pressable, Text, View } from "react-native"
import * as Linking from "expo-linking"
import { useCallback, useMemo } from "react"
import { SafeAreaView } from "react-native-safe-area-context"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../../constants/theme"
import useWalletConnect from "../../hooks/useWalletConnect"
import { navigate } from "../../utils/RootNavigation"
import QRCodeIcon from "../../icons/QRCodeIcon"
import { useAnalytics } from "../../hooks/useAnalytics"
import { AppsList } from "./AppsList"
import { useFeaturedApps } from "../../hooks/useFeaturedApps"
import { featureFlags } from "../../feature-flags"
import { getDappIcon } from "../../utils/icons"
import { ConnectButton } from "../ConnectButton"

const EXPLORE_ECOSYSTEM_TEXT = "Explore ecosystem"

const Apps = () => {
  const { pairings } = useWalletConnect()
  const analytics = useAnalytics()
  const { featuredApps } = useFeaturedApps()
  const noPairings = !pairings.length

  const onExploreEcosystemPress = useCallback(() => {
    analytics.logEvent("button_click", { click_text: EXPLORE_ECOSYSTEM_TEXT })
    Linking.openURL("https://aurora.dev/ecosystem")
  }, [analytics])

  // Filter to deduplicate the app list for the case someone pairs with the same
  // app more than once.
  const uniquePairings = useMemo(
    () =>
      pairings.filter(
        (pairing, index, arr) =>
          arr.findIndex(
            ({ peerMetadata }) =>
              pairing.peerMetadata?.url &&
              peerMetadata?.url &&
              pairing.peerMetadata.url === peerMetadata.url
          ) === index
      ),
    [pairings]
  )

  return (
    <SafeAreaView
      edges={["bottom"]}
      style={{
        paddingHorizontal: SIZES.lg,
        marginTop: SIZES["2xl"],
      }}
    >
      {featureFlags.getAsBoolean("featured_apps") && (
        <>
          <Text
            style={{
              ...FONTS.xl,
              fontWeight: FONTWEIGHTS.medium,
              marginBottom: SIZES.xl,
            }}
          >
            Featured apps
          </Text>
          <AppsList
            items={featuredApps.map((featuredApp) => ({
              key: featuredApp.id,
              icon: featuredApp.logo_url,
              name: featuredApp.name,
              order: featuredApp.order,
              onPress: () => {
                Linking.openURL(featuredApp.url)
              },
            }))}
          />
        </>
      )}
      <View
        style={{
          flexDirection: "row",
        }}
      >
        <Text
          style={{
            ...FONTS.xl,
            fontWeight: FONTWEIGHTS.medium,
          }}
        >
          Your apps
        </Text>
        {!noPairings && (
          <Pressable
            style={{
              alignItems: "center",
              justifyContent: "center",
              flexDirection: "row",
              paddingVertical: 6,
              paddingHorizontal: SIZES.sm,
              borderRadius: SIZES.sm,
              backgroundColor: COLORS.gray[300],
              marginLeft: SIZES.md,
            }}
            onPress={() => navigate("Connection", { screen: "WalletConnect" })}
          >
            <QRCodeIcon
              color={COLORS.black}
              style={{
                height: 15,
                width: 15,
              }}
            />
            <Text
              style={{
                ...FONTS.sm,
                lineHeight: FONTS.sm.fontSize,
                marginLeft: 4,
                color: COLORS.black,
              }}
            >
              Connect
            </Text>
          </Pressable>
        )}
      </View>
      <AppsList
        items={uniquePairings.map((pairing) => ({
          key: pairing.topic,
          icon: getDappIcon(pairing.peerMetadata),
          name: pairing.peerMetadata?.name,
          label: pairing.active ? "" : "Inactive",
          onPress: () => {
            navigate("AppDetails", { pairing })
          },
        }))}
      />
      {noPairings && (
        <View
          style={{
            marginTop: SIZES["4xl"],
            alignItems: "center",
          }}
        >
          <ConnectButton>Connect to app</ConnectButton>
          {Platform.OS !== "ios" && (
            <Pressable
              style={{
                padding: SIZES.sm,
                marginTop: SIZES.lg,
              }}
              onPress={onExploreEcosystemPress}
            >
              <Text
                style={{
                  ...FONTS.md,
                  color: COLORS.green[700],
                }}
              >
                {EXPLORE_ECOSYSTEM_TEXT}
              </Text>
            </Pressable>
          )}
        </View>
      )}
    </SafeAreaView>
  )
}

export default Apps
