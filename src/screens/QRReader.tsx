import { useCallback, useEffect, useState } from "react"
import { Image, StyleSheet, Text, View } from "react-native"
import * as Clipboard from "expo-clipboard"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { CameraView, useCameraPermissions } from "expo-camera"
import * as Linking from "expo-linking"
import useTheme from "../hooks/useTheme"
import ModalScreen from "../components/ModalScreen"
import { useAlertModal } from "../providers/AlertModalProvider"
import { toError } from "../utils/errors"
import Button from "../components/Button"
import CameraIcon from "../icons/CameraIcon"
import ExclamationCircleIcon from "../icons/ExclamationCircleIcon"
import Container from "../components/Container"

type QRReaderProps = {
  onQrCodeRead: (value: string) => Promise<void>
  onPaste: (value: string) => Promise<void>
}

const ShadedView = ({ flex = 1 }: { flex?: 1 | 2 }) => (
  <View
    style={{
      flex,
      backgroundColor: "rgba(0, 0, 0, 0.2)",
    }}
  />
)

const QRReader = ({ onQrCodeRead, onPaste }: QRReaderProps) => {
  const { colors } = useTheme()
  const [scanned, setScanned] = useState(false)
  const { bottom } = useSafeAreaInsets()
  const [permission, requestPermission] = useCameraPermissions()
  const hasPermission = permission?.status === "granted"
  const hasDenied = permission?.status === "denied" && !permission?.canAskAgain

  const { showAlertModal } = useAlertModal()

  useEffect(() => {
    if (requestPermission) {
      requestPermission()
    }
  }, [requestPermission])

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

  const onBarcodeScanned = useCallback(
    ({ data }: { data: string }) => {
      setScanned(true)
      onQrCodeRead(data)
    },
    [onQrCodeRead]
  )

  const handleOpenSettings = useCallback(async () => Linking.openSettings(), [])

  if (hasDenied) {
    return (
      <ModalScreen>
        <View className="items-center justify-center flex-1">
          <View className="relative size-20">
            <CameraIcon color={colors.slate[300]} width={64} height={64} />
            <View className="absolute right-0 items-center justify-center bg-white rounded-full bottom-2 size-10">
              <View className="rounded-full bg-rose-500 size-8">
                <ExclamationCircleIcon color="#FECDD3" width={32} height={32} />
              </View>
            </View>
          </View>
          <Text className="text-xl leading-6 tracking-tighter text-slate-900 font-sans-bold">
            Camera access needed
          </Text>
          <Text className="mt-2 font-sans text-sm text-center text-slate-500 max-w-80">
            Please enable camera access{"\n"}in your settings to continue.
          </Text>
        </View>

        <Container className="gap-3 p-4 bg-white border-t border-slate-200">
          <Button onPress={handleOpenSettings}>Open settings</Button>
        </Container>
      </ModalScreen>
    )
  }

  return (
    <ModalScreen dark fullHeight>
      {hasPermission && (
        <CameraView
          onBarcodeScanned={scanned ? undefined : onBarcodeScanned}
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
