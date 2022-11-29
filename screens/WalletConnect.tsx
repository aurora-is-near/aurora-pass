import { useState, useEffect } from "react"
import { View, StyleSheet } from "react-native"
import * as Clipboard from "expo-clipboard"
import { BarCodeScanner } from "expo-barcode-scanner"
import Button from "../components/Button"
import useWalletConnect from "../hooks/useWalletConnect"
import isValidUri from "../utils/isValidUri"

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
        backgroundColor: "lightgray",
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
          bottom: 50,
          left: "15%",
          right: "15%",
        }}
      >
        <Button size="sm" onPress={onConnect}>
          Press to paste URI
        </Button>
      </View>
    </View>
  )
}

export default WalletConnect
