import { Platform, Pressable, Text, View } from "react-native"
import * as Linking from "expo-linking"
import { useMemo } from "react"
import { COLORS } from "../../constants/theme"
import useWalletConnect from "../../hooks/useWalletConnect"
import { navigate } from "../../utils/RootNavigation"
import { AppsList } from "./AppsList"
import { useFeaturedApps } from "../../hooks/useFeaturedApps"
import { featureFlags } from "../../feature-flags"
import { getDappIcon } from "../../utils/icons"
import ChevronRightIconSm from "../../icons/ChevronRightIconSm"

const Apps = () => {
  const { pairings } = useWalletConnect()
  const { featuredApps } = useFeaturedApps()
  const hasPairings = !!pairings.length

  // Filter to deduplicate the app list for the case
  // someone pairs with the same app more than once.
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
  const showApps =
    Platform.OS !== "ios" && featureFlags.getAsBoolean("featured_apps")

  if (!hasPairings && !showApps) {
    return null
  }

  return (
    <View className="px-4 pt-1.5 pb-4 bg-white rounded-xl shadow-card-sm">
      {hasPairings ? (
        <>
          <Text className="text-sm leading-none text-slate-500 font-sans-medium py-2.5">
            Your apps
          </Text>
          <AppsList
            items={uniquePairings.map((pairing) => ({
              key: pairing.topic,
              icon: getDappIcon(pairing.peerMetadata),
              name: pairing.peerMetadata?.name,
              label: pairing.active ? "Inactive" : "Inactive",
              onPress: () => {
                navigate("AppDetails", { pairing })
              },
            }))}
          />
        </>
      ) : showApps ? (
        <>
          <View className="flex-row items-center justify-between">
            <Pressable
              onPress={() => navigate("HomeTabs", { screen: "Explore" })}
              className="flex-row gap-x-0.5 py-2.5 pr-2.5"
            >
              <Text className="text-sm leading-none text-slate-500 font-sans-medium">
                Explore apps
              </Text>
              <ChevronRightIconSm
                height={14}
                width={14}
                color={COLORS.slate[500]}
              />
            </Pressable>
          </View>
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
      ) : null}
    </View>
  )
}

export default Apps
