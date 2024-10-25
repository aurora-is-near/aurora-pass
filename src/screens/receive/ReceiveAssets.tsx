import { useEffect, useState } from "react"
import { Text, View } from "react-native"
import QRCodeStyled from "react-native-qrcode-styled"
import * as Clipboard from "expo-clipboard"
import useTheme from "../../hooks/useTheme"
import useWallet from "../../hooks/useWallet"
import ShareIcon from "../../icons/ShareIcon"
import CheckIcon from "../../icons/CheckIcon"
import { useAnalytics } from "../../hooks/useAnalytics"
import { useShare } from "../../hooks/useShare"
import ModalScreen from "../../components/ModalScreen"
import Button from "../../components/Button"
import CopyIconSolid from "../../icons/CopyIconSolid"
import Container from "../../components/Container"
import { AURORA_PROTOCOL } from "../../utils/constants"
import { COPY_ADDRESS_TEXT } from "../../components/wallet/Balance"

const ReceiveAssets = () => {
  const { colors } = useTheme()
  const [didCopy, setDidCopy] = useState(false)
  const { walletAddress: address } = useWallet()
  const analytics = useAnalytics()
  const { share } = useShare()

  useEffect(() => {
    if (didCopy) {
      const timeout = setTimeout(() => setDidCopy(false), 1000)

      return () => clearTimeout(timeout)
    }
  }, [didCopy])

  if (!address) {
    return null
  }

  const half1 = address.substring(0, address.length / 2)
  const half2 = address.substring(address.length / 2)

  const copyAddress = async () => {
    analytics.logEvent("button_click", { click_text: COPY_ADDRESS_TEXT })
    await Clipboard.setStringAsync(address)
    setDidCopy(true)
  }

  const shareAddress = async () => {
    share({ url: address })
  }
  return (
    <ModalScreen className="pt-8">
      <View className="justify-between flex-1">
        <Container className="justify-between flex-1">
          <View>
            <Text className="text-xl leading-6 tracking-tighter text-center text-slate-900 font-sans-bold">
              Receive assets
            </Text>
            <Text className="mt-2 font-sans text-sm text-center text-slate-500">
              This is your unique account address.{"\n"} Share it with someone
              to receive tokens.
            </Text>
          </View>

          <View className="items-center">
            <QRCodeStyled
              data={`${AURORA_PROTOCOL}${address}`}
              pieceSize={6.5}
              pieceBorderRadius={3}
              isPiecesGlued
              color={colors.slate[900]}
              outerEyesOptions={{
                borderRadius: 10,
              }}
              innerEyesOptions={{
                borderRadius: 3,
              }}
            />
            <Text className="mt-6 text-base leading-5 text-center text-slate-500 font-sans-medium">
              {half1}
              {"\n"}
              {half2}
            </Text>
          </View>
          <View />
        </Container>

        <Container className="gap-3 p-4 border-t border-slate-200">
          <Button onPress={copyAddress}>
            {didCopy ? (
              <CheckIcon color={colors.slate[900]} width={18} height={18} />
            ) : (
              <CopyIconSolid color={colors.slate[900]} width={24} height={24} />
            )}
            {didCopy ? "Copied!" : COPY_ADDRESS_TEXT}
          </Button>
          <Button type="outline" onPress={shareAddress}>
            <ShareIcon color={colors.slate[900]} width={24} height={24} />
            Share
          </Button>
        </Container>
      </View>
    </ModalScreen>
  )
}

export default ReceiveAssets
