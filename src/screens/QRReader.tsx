import { useCallback, useEffect, useState } from "react"
import { Image, StyleSheet, View } from "react-native"
import * as Clipboard from "expo-clipboard"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { Camera, CameraView } from "expo-camera"
import { COLORS } from "../constants/theme"
import ModalScreen from "../components/ModalScreen"
import { useAlertModal } from "../providers/AlertModalProvider"
import { toError } from "../utils/errors"
import Button from "../components/Button"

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
  const { bottom } = useSafeAreaInsets()
  const [hasPermission, setHasPermission] = useState<null | boolean>(null)
  const { showAlertModal } = useAlertModal()

  useEffect(() => {
    ;(async () => {
      const { status } = await Camera.requestCameraPermissionsAsync()
      setHasPermission(status === "granted")
    })()
  }, [])

  const onPastePress = useCallback(async () => {
    let value

    try {
      value = await Clipboard.getStringAsync()
    } catch (error: unknown) {
      showAlertModal({
        title: "Failed to paste",
        message: toError(error).message,
      })

      return
    }

    await onPaste(value)
  }, [onPaste, showAlertModal])

  const onBarCodeScanned = useCallback(
    ({ data }: { data: string }) => {
      setScanned(true)
      onQrCodeRead(data)
    },
    [onQrCodeRead]
  )

  return (
    <ModalScreen dark fullHeight>
      {hasPermission && (
        <CameraView
          onBarcodeScanned={scanned ? undefined : onBarCodeScanned}
          barcodeScannerSettings={{
            barcodeTypes: ["qr"],
          }}
          style={StyleSheet.absoluteFillObject}
          mute
        />
      )}

      <View className="flex-row w-full h-full">
        <ShadedView />
        <View>
          <ShadedView />
          <Image
            source={require("../images/QRReader.png")}
            className="resize h-80 w-80"
            style={{
              resizeMode: "contain",
            }}
          />
          <ShadedView flex={2} />
        </View>
        <ShadedView />
      </View>

      <View
        className="absolute inset-x-0 flex-row items-center justify-center pb-4"
        style={{
          bottom,
        }}
      >
        <Button
          className="max-w-28"
          type="secondary"
          onPress={onPastePress}
          testID="paste-button"
        >
          Paste
        </Button>
      </View>
    </ModalScreen>
  )
}

export default QRReader
