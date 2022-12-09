import {
  StyleSheet,
  View,
  TouchableOpacity,
  ScrollView,
  Image,
} from "react-native"
import { useEffect } from "react"
import { SafeAreaView } from "react-native-safe-area-context"
import { LinearGradient } from "expo-linear-gradient"
import { SvgUri } from "react-native-svg"
import { navigate } from "../utils/RootNavigation"
import useWalletConnect from "../hooks/useWalletConnect"
import Button from "../components/Button"
import Text from "../components/Text"
import useWallet from "../hooks/useWallet"
import { PairingTypes } from "@walletconnect/types"
import PairingPlaceholder from "../components/PairingPlaceholder"
import { allowsNotifications } from "../utils/notifications"
import { getItemAsync } from "expo-secure-store"

const ONE_DAY = 60 * 60 * 24 * 1000

const Wallet = () => {
  const { wallet, createWallet } = useWallet()
  const { pairings } = useWalletConnect()

  const renderPairings: PairingTypes.Struct[] | undefined[] =
    pairings.length < 2
      ? [...pairings, ...Array(2 - pairings.length)]
      : pairings

  const handleCreateWallet = async () => {
    await createWallet()
    navigate("WalletCreated")
  }

  useEffect(() => {
    ;(async () => {
      const { granted, canAskAgain } = await allowsNotifications()

      if (!granted && canAskAgain) {
        const lastAsked = await getItemAsync("notificationsLastAsked")

        if (Date.now() - Number(lastAsked) > ONE_DAY) {
          navigate("Notifications")
        }
      }
    })()
  }, [])

  if (!wallet) {
    return (
      <SafeAreaView style={styles.container}>
        <Image
          source={require("../assets/AuroraLogo.png")}
          style={{
            height: 30,
            width: 135,
            resizeMode: "contain",
            flex: 1,
          }}
        />
        <Button onPress={handleCreateWallet}>Create wallet</Button>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        style={{
          width: "100%",
        }}
      >
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <View>
            <Image
              source={require("../assets/AuroraLogo.png")}
              style={{
                height: 30,
                width: 135,
                resizeMode: "contain",
                flex: 1,
              }}
            />
          </View>
          <TouchableOpacity
            style={{
              backgroundColor: "#013F2D",
              borderRadius: 9999,
              height: 40,
              width: 40,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Image
              style={{
                width: 16,
                resizeMode: "contain",
              }}
              source={require("../assets/User.png")}
            />
          </TouchableOpacity>
        </View>
        <ScrollView
          horizontal={true}
          style={{
            marginTop: 50,
            marginBottom: 40,
          }}
        >
          <View
            style={{
              alignItems: "center",
              marginRight: 20,
            }}
          >
            <TouchableOpacity
              onPress={() =>
                navigate("Connection", { screen: "WalletConnect" })
              }
              style={{
                height: 96,
                width: 96,
                position: "relative",
                borderRadius: 26,
                overflow: "hidden",
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <LinearGradient
                colors={["#78D64B", "#FDFC47"]}
                start={{
                  x: 1,
                  y: 0.5,
                }}
                end={{
                  x: 0.3,
                  y: 0.2,
                }}
                style={{
                  position: "absolute",
                  width: "100%",
                  height: "100%",
                }}
              />
              <Image
                style={{
                  height: 32,
                  width: 32,
                }}
                source={require("../assets/QRCode.png")}
              />
            </TouchableOpacity>
            <Text style={{ marginTop: 10 }} size="sm" color="secondary">
              Connect
            </Text>
          </View>
          {renderPairings.map((pairing, index) => {
            if (!pairing) return <PairingPlaceholder key={index} />

            return (
              <View
                key={pairing.topic}
                style={{
                  alignItems: "center",
                  marginRight: 20,
                  width: 96,
                }}
              >
                <View
                  style={{
                    height: 96,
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
                    marginTop: 10,
                  }}
                  size="sm"
                  color="secondary"
                  numberOfLines={1}
                >
                  {pairing.peerMetadata?.name}
                </Text>
                <Text
                  style={{ marginTop: 5, opacity: pairing.active ? 0 : 1 }}
                  size="xs"
                  color="destructive"
                >
                  Inactive
                </Text>
              </View>
            )
          })}
        </ScrollView>
        <Text size="xl" weight="700">
          Recent transactions
        </Text>
      </ScrollView>
    </SafeAreaView>
  )
}

export default Wallet

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
})
