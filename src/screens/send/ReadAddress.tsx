import { NativeStackScreenProps } from "@react-navigation/native-stack"
import { useCallback } from "react"
import { NavigationProp, useNavigation } from "@react-navigation/native"
import { SendStackParamList } from "../../components/Screens"
import { ParamList } from "../../utils/RootNavigation"
import QRReader from "../QRReader"
import {
  extractEOAAddress,
  extractEOAAddressFromQrCode,
} from "../../utils/helpers"
import { useAlertModal } from "../../providers/AlertModalProvider"
import { toError } from "../../utils/errors"
import { QrCodeParsingError } from "../../errors"

type Props = NativeStackScreenProps<SendStackParamList, "ReadAddress">

const isQrCodeParsingError = (error: unknown): error is QrCodeParsingError =>
  error instanceof Error && error.name === "QrCodeParsingError"

const ReadAddress = ({ route }: Props) => {
  const { token } = route.params
  const { showAlertModal } = useAlertModal()
  const { navigate } = useNavigation<NavigationProp<ParamList>>()

  const showAlert = useCallback(
    (title: string, message: string | string[]) => {
      showAlertModal({
        title,
        message,
        buttons: [
          {
            text: "OK",
            onPress: () => {
              navigate("SendModal", {
                screen: "SendDetails",
                params: { token },
              })
            },
          },
        ],
      })
    },
    [navigate, showAlertModal, token]
  )

  const onQrCodeRead = useCallback(
    async (value: string) => {
      let address

      try {
        address = extractEOAAddressFromQrCode(value)
      } catch (error) {
        showAlert(
          "Invalid QR code",
          isQrCodeParsingError(error)
            ? [error.message, error.details].filter((x): x is string =>
                Boolean(x)
              )
            : toError(error).message
        )

        return
      }

      navigate("SendModal", {
        screen: "SendDetails",
        params: { token, toAddress: address },
      })
    },
    [navigate, showAlert, token]
  )

  const onPaste = useCallback(
    async (value: string) => {
      const address = extractEOAAddress(value)

      if (!address) {
        showAlert("Invalid address", "That is not a valid Ethereum address.")

        return
      }

      navigate("SendModal", {
        screen: "SendDetails",
        params: { token, toAddress: address },
      })
    },
    [navigate, showAlert, token]
  )

  return <QRReader onQrCodeRead={onQrCodeRead} onPaste={onPaste} />
}

export default ReadAddress
