import { useState, useEffect } from "react"
import { Text, View, StyleSheet } from "react-native"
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
    <View style={styles.container}>
      <View
        style={{
          position: "relative",
          height: "60%",
          width: "100%",
          borderRadius: 10,
          overflow: "hidden",
          backgroundColor: "lightgray",
        }}
      >
        {hasPermission && (
          <BarCodeScanner
            onBarCodeScanned={scanned ? undefined : onSuccess}
            style={StyleSheet.absoluteFillObject}
          />
        )}
      </View>
      <View
        style={{
          position: "relative",
          height: 50,
          justifyContent: "center",
          alignItems: "center",
          width: "100%",
        }}
      >
        <View
          style={{
            height: 2,
            position: "absolute",
            left: "30%",
            right: "30%",
            backgroundColor: "lightgray",
          }}
        />
        <Text
          style={{
            fontWeight: "700",
            fontSize: 16,
            backgroundColor: "white",
            paddingHorizontal: 10,
          }}
        >
          or
        </Text>
      </View>
      <Button onPress={onConnect}>Paste URI</Button>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    padding: 10,
  },
})

export default WalletConnect
