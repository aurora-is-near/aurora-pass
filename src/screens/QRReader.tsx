import { useCallback, useEffect, useState } from "react"
import { Image, Pressable, StyleSheet, Text, View } from "react-native"
import { BarCodeScanner } from "expo-barcode-scanner"
import * as Clipboard from "expo-clipboard"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import ModalScreen from "../components/ModalScreen"
import { useAlertModal } from "../providers/AlertModalProvider"
import { toError } from "../utils/errors"

type QRReaderProps = {
  onQrCodeRead: (value: string) => Promise<void>
  onPaste: (value: string) => Promise<void>
}

const ShadedView = ({ flex = 1 }: { flex?: 1 | 2 }) => (
  <View
    style={{
      flex,
      backgroundColor: COLORS.transparentBlack(200),
    }}
  />
)

const QRReader = ({ onQrCodeRead, onPaste }: QRReaderProps) => {
  const [scanned, setScanned] = useState(false)
  const [hasPermission, setHasPermission] = useState<null | boolean>(null)
  const { showAlertModal } = useAlertModal()

  useEffect(() => {
    ;(async () => {
      const { status } = await BarCodeScanner.requestPermissionsAsync()

      setHasPermission(status === "granted")
    })()
  }, [])

  const onPastePress = useCallback(async () => {
    let value

    try {
      value = await Clipboard.getStringAsync()
    } catch (error: unknown) {
      showAlertModal("Failed to paste", toError(error).message)

      return
    }

    await onQrCodeRead(value)
  }, [onPaste, showAlertModal])

  const onBarCodeScanned = useCallback(
    ({ data }: { data: string }) => {
      setScanned(true)
      onQrCodeRead(data)
    },
    [onQrCodeRead]
  )

  return (
    <ModalScreen dark fullWidth style={styles.container}>
      {hasPermission && (
        <BarCodeScanner
          onBarCodeScanned={scanned ? undefined : onBarCodeScanned}
          style={StyleSheet.absoluteFillObject}
        />
      )}

      <View style={styles.backgroundContainer}>
        <ShadedView />
        <View>
          <ShadedView />
          <Image
            source={require("../images/QRReader.png")}
            style={styles.qrImage}
          />
          <ShadedView flex={2} />
        </View>
        <ShadedView />
      </View>

      <View style={styles.buttonContainer}>
        <Pressable
          style={styles.button}
          onPress={onPastePress}
          testID="paste-button"
        >
          <Text style={styles.buttonText}>Paste</Text>
        </Pressable>
      </View>
    </ModalScreen>
  )
}

export default QRReader

const styles = StyleSheet.create({
  backgroundContainer: {
    flexDirection: "row",
    height: "100%",
    width: "100%",
  },
  button: {
    backgroundColor: COLORS.white,
    borderRadius: 9999,
    paddingHorizontal: SIZES.xl,
    paddingVertical: SIZES.sm,
  },
  buttonContainer: {
    bottom: SIZES["4xl"],
    flexDirection: "row",
    justifyContent: "center",
    left: 0,
    position: "absolute",
    right: 0,
  },
  buttonText: {
    ...FONTS.sm,
    fontWeight: FONTWEIGHTS.semibold,
  },
  container: {
    flex: 1,
    position: "relative",
  },
  qrImage: {
    height: 320,
    resizeMode: "contain",
    width: 320,
  },
})
