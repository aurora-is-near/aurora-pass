import { Pressable, ScrollView, Text, View } from "react-native"
import { COLORS, FONTS, SIZES } from "../../constants/theme"
import useWalletConnect from "../../hooks/useWalletConnect"
import { PairingTypes } from "@walletconnect/types"
import PairingPlaceholder from "../PairingPlaceholder"
import { SvgUri } from "react-native-svg"
import { navigate } from "../../utils/RootNavigation"
import QRCode from "../../assets/icons/QRCode"

const Apps = () => {
  const { pairings } = useWalletConnect()

  const renderPairings: PairingTypes.Struct[] | undefined[] =
    pairings.length < 2
      ? [...pairings, ...Array(4 - pairings.length)]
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
            style={{
              height: 15,
              width: 15,
              stroke: COLORS.black,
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
              <View
                style={{
                  height: 80,
                  width: "100%",
                  borderRadius: 26,
                  backgroundColor: "#fff",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                {pairing.peerMetadata?.icons[0] && (
                  <SvgUri
                    width="50"
                    height="50"
                    uri={pairing.peerMetadata?.icons[0]}
                  />
                )}
              </View>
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
    </View>
  )
}

export default Apps
