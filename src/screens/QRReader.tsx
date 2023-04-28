import { useEffect, useState } from "react"
import { View, StyleSheet, Image, Pressable, Text } from "react-native"
import { BarCodeScanner } from "expo-barcode-scanner"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import * as Clipboard from "expo-clipboard"
import PullTab from "../components/PullTab"

const ShadedView = ({ flex = 1 }: { flex?: 1 | 2 }) => (
  <View
    style={{
      flex,
      backgroundColor: COLORS.transparentBlack(200),
    }}
  />
)

const QRReader = ({
  onSuccess,
}: {
  onSuccess: (value: string) => Promise<void>
}) => {
  const [scanned, setScanned] = useState(false)
  const [hasPermission, setHasPermission] = useState<null | boolean>(null)

  useEffect(() => {
    (async () => {
      const { status } = await BarCodeScanner.requestPermissionsAsync()
      setHasPermission(status === "granted")
    })()
  }, [])

  const handleRead = async ({ data }: { data: string }) => {
    setScanned(true)
    await onSuccess(data)
  }

  const onPaste = async () => {
    try {
      const value = await Clipboard.getStringAsync()
      await handleRead({ data: value })
    } catch (error: unknown) {
      alert(error)
    }
  }

  return (
    <View style={styles.container}>
      {hasPermission && (
        <BarCodeScanner
          onBarCodeScanned={scanned ? undefined : handleRead}
          style={StyleSheet.absoluteFillObject}
        />
      )}

      <View style={styles.backgroundContainer}>
        <PullTab light={true} />
        <ShadedView />
        <View>
          <ShadedView />
          <Image
            source={require("../../assets/QRReader.png")}
            style={styles.qrImage}
          />
          <ShadedView flex={2} />
        </View>
        <ShadedView />
      </View>

      <View style={styles.buttonContainer}>
        <Pressable style={styles.button} onPress={onPaste}>
          <Text style={styles.buttonText}>Paste</Text>
        </Pressable>
      </View>
    </View>
  )
}

export default QRReader

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: "relative",
    backgroundColor: COLORS.gray[400],
  },
  backgroundContainer: {
    position: "absolute",
    height: "100%",
    width: "100%",
    flexDirection: "row",
  },
  qrImage: {
    height: 320,
    width: 320,
    resizeMode: "contain",
  },
  buttonContainer: {
    position: "absolute",
    bottom: SIZES["4xl"],
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "center",
  },
  button: {
    backgroundColor: COLORS.white,
    borderRadius: 9999,
    paddingHorizontal: SIZES.xl,
    paddingVertical: SIZES.sm,
  },
  buttonText: {
    ...FONTS.sm,
    fontWeight: FONTWEIGHTS.semibold,
  },
})
