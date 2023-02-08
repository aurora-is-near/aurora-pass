import { useState, useEffect } from "react"
import { View, StyleSheet, Image, Pressable, Text } from "react-native"
import * as Clipboard from "expo-clipboard"
import { BarCodeScanner } from "expo-barcode-scanner"
import useWalletConnect from "../hooks/useWalletConnect"
import { isValidUri } from "../utils/validation"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"

const ShadedView = ({ flex = 1 }: { flex?: 1 | 2 }) => (
  <View
    style={{
      flex,
      backgroundColor: "rgba(0,0,0,0.2)",
    }}
  />
)

const WalletConnect = () => {
  const [hasPermission, setHasPermission] = useState<null | boolean>(null)
  const [scanned, setScanned] = useState(false)
  const { client } = useWalletConnect()

  useEffect(() => {
    ;(async () => {
      const { status } = await BarCodeScanner.requestPermissionsAsync()
      setHasPermission(status === "granted")
    })()
  }, [])

  const pair = async (uri: string) => {
    if (!client) return
    if (!isValidUri(uri)) return alert("Invalid URI.")
    await client.core.pairing.pair({ uri })
  }

  const onSuccess = async ({ data }: { data: string }) => {
    if (!client) return

    try {
      setScanned(true)
      await pair(data)
    } catch (error: unknown) {
      alert(error)
    }
  }

  const onConnect = async () => {
    if (!client) return

    try {
      const uri = await Clipboard.getStringAsync()
      await pair(uri)
    } catch (error: unknown) {
      alert(error)
    }
  }

  return (
    <View
      style={{
        flex: 1,
        position: "relative",
        backgroundColor: COLORS.gray.light,
      }}
    >
      {hasPermission && (
        <BarCodeScanner
          onBarCodeScanned={scanned ? undefined : onSuccess}
          style={StyleSheet.absoluteFillObject}
        />
      )}

      <View
        style={{
          position: "absolute",
          height: "100%",
          width: "100%",
          flexDirection: "row",
        }}
      >
        <ShadedView />
        <View>
          <ShadedView />
          <Image
            source={require("../assets/QRReader.png")}
            style={{
              height: 320,
              width: 320,
              resizeMode: "contain",
            }}
          />
          <ShadedView flex={2} />
        </View>
        <ShadedView />
      </View>

      <View
        style={{
          position: "absolute",
          bottom: 50,
          left: 0,
          right: 0,
          flexDirection: "row",
          justifyContent: "center",
        }}
      >
        <Pressable
          style={{
            backgroundColor: COLORS.white,
            borderRadius: 9999,
            paddingHorizontal: SIZES.spacing.xl,
            paddingVertical: SIZES.spacing.sm,
          }}
          onPress={onConnect}
        >
          <Text
            style={{
              ...FONTS.sm,
              fontWeight: FONTWEIGHTS.semibold,
            }}
          >
            Paste
          </Text>
        </Pressable>
      </View>
    </View>
  )
}

export default WalletConnect
