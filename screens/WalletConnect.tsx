import type { NativeStackScreenProps } from "@react-navigation/native-stack"
import { RootStackParamList } from "../App"
import { useState, useEffect } from "react"
import { Text, View, StyleSheet } from "react-native"
import * as Clipboard from "expo-clipboard"
import { BarCodeScanner } from "expo-barcode-scanner"
import useClient from "../hooks/useClient"
import useEvents from "../hooks/useEvents"
import Button from "../components/Button"

type Props = NativeStackScreenProps<RootStackParamList, "WalletConnect">

const WalletConnect = ({ navigation }: Props) => {
  const { proposal } = useEvents()
  const [hasPermission, setHasPermission] = useState<null | boolean>(null)
  const [scanned, setScanned] = useState(false)
  const { wallet, client } = useClient()

  useEffect(() => {
    if (proposal) {
      navigation.navigate("Proposal")
    }
  }, [client, proposal, wallet])

  useEffect(() => {
    ;(async () => {
      const { status } = await BarCodeScanner.requestPermissionsAsync()
      setHasPermission(status === "granted")
    })()
  }, [])

  const onSuccess = async ({ data }: { data: string }) => {
    if (!client) return

    try {
      setScanned(true)
      await client.core.pairing.pair({ uri: data })
    } catch (error: unknown) {
      alert(error)
    }
  }

  const onConnect = async () => {
    if (!client) return

    try {
      const uri = await Clipboard.getStringAsync()
      await client.core.pairing.pair({ uri })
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
