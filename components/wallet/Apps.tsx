import { Pressable, ScrollView, Text, View } from "react-native"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../../constants/theme"
import useWalletConnect from "../../hooks/useWalletConnect"
import { SessionTypes } from "@walletconnect/types"
import PairingPlaceholder from "../PairingPlaceholder"
import { navigate } from "../../utils/RootNavigation"
import * as Linking from "expo-linking"
import QRCodeIcon from "../../assets/icons/QRCodeIcon"
import Icon from "../Icon"
import Button from "../Button"

const Apps = () => {
  const { pairings, deleteAllPairings } = useWalletConnect()

  const noPairings = !pairings.length

  const renderPairings: SessionTypes.Struct[] | undefined[] = noPairings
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
              paddingHorizontal: 8,
              borderRadius: SIZES.radius.sm,
              backgroundColor: COLORS.gray.mid,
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
                  color: COLORS.red,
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
            onPress={() => navigate("Connection", { screen: "WalletConnect" })}
            style={{
              marginTop: 40,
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
            Connect to app
          </Button>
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
