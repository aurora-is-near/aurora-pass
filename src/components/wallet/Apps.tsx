import { Pressable, ScrollView, Text, View } from "react-native"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../../constants/theme"
import useWalletConnect from "../../hooks/useWalletConnect"
import { SessionTypes } from "@walletconnect/types"
import PairingPlaceholder from "../PairingPlaceholder"
import { navigate } from "../../utils/RootNavigation"
import * as Linking from "expo-linking"
import QRCodeIcon from "../../icons/QRCodeIcon"
import Icon from "../Icon"
import Button from "../Button"
import { useCallback } from "react"
import { useAnalytics } from "../../hooks/useAnalytics"

const EXPLORE_ECOSYSTEM_TEXT = 'Explore ecosystem';
const CONNECT_TO_APP_TEXT = 'Connect to app';

const Apps = () => {
  const { pairings } = useWalletConnect()
  const analytics = useAnalytics();

  const noPairings = !pairings.length

  const renderPairings: SessionTypes.Struct[] | undefined[] = noPairings
    ? [...Array(4)]
    : pairings

  const onExploreEcosystemPress = useCallback(() => {
    analytics.logEvent('button_click', { click_text: EXPLORE_ECOSYSTEM_TEXT })
    Linking.openURL("https://aurora.dev/ecosystem")
  }, [analytics]);

  const onConnectToAppPress = useCallback(() => {
    analytics.logEvent('button_click', { click_text: CONNECT_TO_APP_TEXT })
    navigate("Connection", { screen: "WalletConnect" })
  }, [analytics]);

  return (
    <View
      style={{
        marginTop: SIZES["2xl"],
        paddingHorizontal: SIZES.lg,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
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
              backgroundColor: COLORS.gray[500],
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
                lineHeight: 0,
                marginLeft: 4,
                color: COLORS.black,
              }}
            >
              Connect
            </Text>
          </Pressable>
        )}
      </View>
      <ScrollView
        horizontal={true}
        style={{
          marginTop: SIZES.lg,
          marginHorizontal: -SIZES.lg,
          paddingLeft: SIZES.lg,
        }}
      >
        {renderPairings.map((pairing, index) => {
          if (!pairing) return <PairingPlaceholder key={index} />

          return (
            <View
              key={pairing.topic}
              style={{
                alignItems: "center",
                marginRight: 10,
                width: 80,
              }}
            >
              <Icon
                style={{
                  height: 80,
                  width: "100%",
                  borderRadius: 26,
                }}
                url={pairing.peer.metadata.icons[0]}
                iconSize={50}
              />
              <Text
                style={{
                  ...FONTS.sm,
                  fontWeight: FONTWEIGHTS.medium,
                  marginTop: 5,
                }}
                numberOfLines={1}
              >
                {pairing.peer.metadata.name}
              </Text>
              <Text
                style={{
                  ...FONTS.sm,
                  fontWeight: FONTWEIGHTS.medium,
                  color: COLORS.red[400],
                  opacity: pairing.acknowledged ? 0 : 1,
                }}
              >
                Inactive
              </Text>
            </View>
          )
        })}
        <View
          style={{
            width: 20,
          }}
        />
      </ScrollView>
      {noPairings && (
        <View
          style={{
            alignItems: "center",
          }}
        >
          <Button
            onPress={onConnectToAppPress}
            style={{
              marginTop: SIZES["4xl"],
            }}
            icon={
              <QRCodeIcon
                color={COLORS.white}
                style={{
                  height: 16,
                  width: 16,
                }}
              />
            }
          >
            {CONNECT_TO_APP_TEXT}
          </Button>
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
        </View>
      )}
    </View>
  )
}

export default Apps
