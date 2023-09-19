import { Platform, Pressable, Text, View } from "react-native"
import * as Linking from "expo-linking"
import { useMemo } from "react"
import { SafeAreaView } from "react-native-safe-area-context"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../../constants/theme"
import useWalletConnect from "../../hooks/useWalletConnect"
import { navigate } from "../../utils/RootNavigation"
import QRCodeIcon from "../../icons/QRCodeIcon"
import { AppsList } from "./AppsList"
import { useFeaturedApps } from "../../hooks/useFeaturedApps"
import { featureFlags } from "../../feature-flags"
import { getDappIcon } from "../../utils/icons"

const Apps = () => {
  const { pairings } = useWalletConnect()
  const { featuredApps } = useFeaturedApps()
  const noPairings = !pairings.length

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

  // Apple have rejected the app as they seem to fundamentally dislike any
  // app that connects to a dapp. Example rejection reason:
  //
  // Please remove all cryptocurrency transactions in non-embedded software,
  // dApps, and the ability to load dApps, within your app and ensure any other
  // non-embedded software meets all the conditions of App Store Review
  // Guideline 4.7.
  //
  // So for iOS we hide the apps section entirely, unless there are any pairings.
  const showApps = Platform.OS !== "ios" || !noPairings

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
      {showApps && (
        <>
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
                onPress={() =>
                  navigate("Connection", { screen: "WalletConnect" })
                }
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
        </>
      )}
    </SafeAreaView>
  )
}

export default Apps
