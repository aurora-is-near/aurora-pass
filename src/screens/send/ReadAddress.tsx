import { Alert } from "react-native"
import { NativeStackScreenProps } from "@react-navigation/native-stack"
import { SendStackParamList } from "../../components/Screens"
import { navigate } from "../../utils/RootNavigation"
import QRReader from "../QRReader"
import { extractEOAAddress } from "../../utils/helpers"

type Props = NativeStackScreenProps<SendStackParamList, "ReadAddress">

const ReadAddress = ({ route }: Props) => {
  const { token } = route.params

  const handleQrRead = async (value: string) => {
    const address = extractEOAAddress(value)

    if (!address) {
      Alert.alert("Scan failed, no address found.")
      return navigate("SendModal", {
        screen: "SendToken",
        params: { token, toAddress: "" },
      })
    }

    navigate("SendModal", {
      screen: "SendToken",
      params: { token, toAddress: address },
    })
  }

  return <QRReader onSuccess={handleQrRead} />
}

export default ReadAddress
