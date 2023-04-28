import { NativeStackScreenProps } from "@react-navigation/native-stack"
import { StyleSheet } from "react-native"
import { SendStackParamList } from "../../components/Screens"
import { navigate } from "../../utils/RootNavigation"
import QRReader from "../QRReader"

type Props = NativeStackScreenProps<SendStackParamList, "ReadAddress">

const ReadAddress = ({ route }: Props) => {
  const { token } = route.params

  const handleQrRead = async (value: string) =>
    navigate("SendModal", {
      screen: "SendToken",
      params: { token, toAddress: value },
    })

  return <QRReader onSuccess={handleQrRead} />
}

export default ReadAddress

const styles = StyleSheet.create({})
