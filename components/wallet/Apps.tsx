import { Pressable, ScrollView, Text, View } from "react-native"
import { COLORS, FONTS, SIZES } from "../../constants/theme"
import useWalletConnect from "../../hooks/useWalletConnect"
import { PairingTypes } from "@walletconnect/types"
import PairingPlaceholder from "../PairingPlaceholder"
import { navigate } from "../../utils/RootNavigation"
import * as Linking from "expo-linking"
import QRCode from "../../assets/icons/QRCode"
import Icon from "../Icon"

const Apps = () => {
  const { pairings } = useWalletConnect()

  const noPairings = !pairings.length

  const renderPairings: PairingTypes.Struct[] | undefined[] = noPairings
    ? [...Array(4)]
    : pairings

  return (
    <View
      style={{
        marginTop: 30,
        paddingHorizontal: SIZES.spacing.lg,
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
            ...FONTS.lg,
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
              paddingHorizontal: 8,
              borderRadius: SIZES.radius.sm,
              backgroundColor: COLORS.gray.mid,
            }}
            onPress={() => navigate("Connection", { screen: "WalletConnect" })}
          >
            <QRCode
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
          marginTop: SIZES.spacing.lg,
          marginHorizontal: -SIZES.spacing.lg,
          paddingLeft: SIZES.spacing.lg,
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
                url={pairing.peerMetadata?.icons[0]}
                iconSize={50}
              />
              <Text
                style={{
                  ...FONTS.sm,
                  fontWeight: "600",
                  marginTop: 5,
                }}
                numberOfLines={1}
              >
                {pairing.peerMetadata?.name}
              </Text>
              <Text
                style={{
                  ...FONTS.sm,
                  fontWeight: "600",
                  color: COLORS.red,
                  opacity: pairing.active ? 0 : 1,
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
          <Pressable
            style={{
              marginTop: 40,
              backgroundColor: COLORS.green.auroraDark,
              borderRadius: 9999,
              paddingVertical: 20,
              paddingHorizontal: 75,
              alignItems: "center",
              flexDirection: "row",
              justifyContent: "center",
            }}
            onPress={() => navigate("Connection", { screen: "WalletConnect" })}
          >
            <QRCode
              color={COLORS.white}
              style={{
                height: 16,
                width: 16,
              }}
            />
            <Text
              style={{
                color: COLORS.white,
                fontSize: 17,
                fontWeight: "600",
                marginLeft: SIZES.spacing.sm,
              }}
            >
              Connect to app
            </Text>
          </Pressable>
          <Pressable
            style={{
              padding: SIZES.spacing.sm,
              marginTop: SIZES.spacing.lg,
            }}
            onPress={() => Linking.openURL("https://aurora.dev/ecosystem")}
          >
            <Text
              style={{
                ...FONTS.md,
                color: COLORS.green.dark,
              }}
            >
              Explore ecosystem
            </Text>
          </Pressable>
        </View>
      )}
    </View>
  )
}

export default Apps
