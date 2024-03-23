import { navigate } from "../../utils/RootNavigation"
import { ChooseToken } from "../../components/ChooseToken"

const ChooseTokenToReceive = () => {
  return (
    <ChooseToken
      onSelectToken={(token) => {
        navigate("ReceiveModal", {
          screen: "ReceiveAssets",
          params: { token },
        })
      }}
    />
  )
}

export default ChooseTokenToReceive
