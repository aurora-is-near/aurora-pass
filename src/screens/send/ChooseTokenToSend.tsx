import { NativeStackScreenProps } from "@react-navigation/native-stack"
import { navigate } from "../../utils/RootNavigation"
import { SendStackParamList } from "../../components/Screens"
import { ChooseToken } from "../../components/ChooseToken"

type Props = NativeStackScreenProps<SendStackParamList, "ChooseTokenToSend">

const ChooseTokenToSend = ({ route }: Props) => {
  const { toAddress } = route?.params || {}

  return (
    <ChooseToken
      onSelectToken={(token) => {
        navigate("SendModal", {
          screen: "SendToken",
          params: { token, toAddress },
        })
      }}
    />
  )
}

export default ChooseTokenToSend
