import { Platform, Pressable, Text, View } from "react-native"
import * as Linking from "expo-linking"
import useTheme from "../../hooks/useTheme"
import useWalletConnect from "../../hooks/useWalletConnect"
import { navigate } from "../../utils/RootNavigation"
import AppsListHorizontal from "./AppsListHorizontal"
import { useFeaturedApps } from "../../hooks/useFeaturedApps"
import { featureFlags } from "../../feature-flags"
import { getDappIcon } from "../../utils/icons"
import ChevronRightIconSm from "../../icons/ChevronRightIconSm"
import useOpenPairingDetails from "../../hooks/useOpenPairingDetails"

const Apps = ({ hideExploreApps = false }: { hideExploreApps?: boolean }) => {
  const { colors } = useTheme()
  const { pairings } = useWalletConnect()
  const { featuredApps } = useFeaturedApps()
  const { openPairingDetails } = useOpenPairingDetails()
  const hasPairings = !!pairings.length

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
    !hideExploreApps &&
    Platform.OS !== "ios" &&
    featureFlags.getAsBoolean("featured_apps")

  if (!hasPairings && !showApps) {
    return null
  }

  return (
    <View
      className="p-4 bg-white rounded-xl shadow-light"
      style={{
        elevation: 10,
      }}
    >
      {hasPairings ? (
        <>
          <Text className="pb-2 text-sm leading-none text-slate-500 font-sans-medium">
            Your apps
          </Text>
          <AppsListHorizontal
            items={pairings.map((pairing) => ({
              key: pairing.topic,
              icon: getDappIcon(pairing.peerMetadata),
              name: pairing.peerMetadata?.name,
              label: pairing.active ? "" : "Inactive",
              onPress: () => openPairingDetails(pairing),
            }))}
          />
        </>
      ) : (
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
                color={colors.slate[500]}
              />
            </Pressable>
          </View>
          <AppsListHorizontal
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
    </View>
  )
}

export default Apps
