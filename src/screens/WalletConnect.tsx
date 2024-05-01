import Toast from "react-native-toast-message"
import useWalletConnect from "../hooks/useWalletConnect"
import { isValidUri } from "../utils/validation"
import QRReader from "./QRReader"
import { useAlertModal } from "../providers/AlertModalProvider"
import { toError } from "../utils/errors"

const WalletConnect = () => {
  const { client } = useWalletConnect()
  const { showAlertModal } = useAlertModal()

  const pair = async (uri: string) => {
    if (!client) {
      return
    }

    if (!isValidUri(uri)) {
      Toast.show({
        type: "error",
        text1: "Invalid pairing URI",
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
      showAlertModal({
        title: "Pairing failed",
        message: toError(error).message,
      })
    }
  }

  return <QRReader onQrCodeRead={onSuccess} onPaste={onSuccess} />
}

export default WalletConnect
