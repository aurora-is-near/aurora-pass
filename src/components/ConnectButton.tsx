import { useCallback } from "react"
import { COLORS } from "../constants/theme"
import { useAnalytics } from "../hooks/useAnalytics"
import QRCodeIcon from "../icons/QRCodeIcon"
import Button from "./Button"
import { navigate } from "../utils/RootNavigation"

type ConnectButtonProps = {
  children: string
}

export const ConnectButton = ({ children }: ConnectButtonProps) => {
  const analytics = useAnalytics()

  const onConnectToAppPress = useCallback(() => {
    analytics.logEvent("button_click", { click_text: children })
    navigate("Connection", { screen: "WalletConnect" })
  }, [analytics, children])

  return (
    <Button
      onPress={onConnectToAppPress}
      icon={
        <QRCodeIcon
          color={COLORS.white}
          style={{
            height: 16,
            width: 16,
          }}
        />
      }
    >
      {children}
    </Button>
  )
}
