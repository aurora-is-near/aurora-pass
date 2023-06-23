import Toast from "react-native-toast-message"
import useWalletConnect from "../hooks/useWalletConnect"
import { isValidUri } from "../utils/validation"
import QRReader from "./QRReader"

const WalletConnect = () => {
  const { client } = useWalletConnect()

  const pair = async (uri: string) => {
    if (!client) {
      return
    }

    if (!isValidUri(uri)) {
      Toast.show({
        type: "error",
        text1: "Invalid URI",
        text2: `"${uri}"`,
      })

      return
    }

    await client.core.pairing.pair({ uri })
  }

  const onSuccess = async (value: string) => {
    if (!client) {
      return
    }

    try {
      await pair(value)
    } catch (error: unknown) {
      alert(error)
    }
  }

  return <QRReader onSuccess={onSuccess} />
}

export default WalletConnect
