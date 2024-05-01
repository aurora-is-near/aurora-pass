import { useEffect, useState } from "react"
import { Text, View } from "react-native"
import QRCode from "react-native-qrcode-svg"
import * as Clipboard from "expo-clipboard"
import { COLORS } from "../../constants/theme"
import useWallet from "../../hooks/useWallet"
import ShareIcon from "../../icons/ShareIcon"
import CheckIcon from "../../icons/CheckIcon"
import { useAnalytics } from "../../hooks/useAnalytics"
import { useShare } from "../../hooks/useShare"
import ModalScreen from "../../components/ModalScreen"
import ButtonNew from "../../components/ButtonNew"
import CopyIconSolid from "../../icons/CopyIconSolid"
import Container from "../../components/Container"
import { AURORA_PROTOCOL } from "../../utils/constants"

const COPY_ADDRESS_TEXT = "Copy address"

const ReceiveAssets = () => {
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
            <Text className="mt-2 text-sm text-center text-slate-500">
              This is your unique account address.{"\n"} Share it with someone
              to receive tokens.
            </Text>

            <View className="items-center">
              <QRCode value={`${AURORA_PROTOCOL}${address}`} size={220} />
              <Text className="mt-6 text-base leading-5 text-center text-slate-500 font-sans-medium">
                {half1}
                {"\n"}
                {half2}
              </Text>
            </View>
            <View />
          </View>
        </Container>

        <Container className="gap-3 p-4 border-t border-slate-200">
          <ButtonNew onPress={copyAddress}>
            {didCopy ? (
              <CheckIcon color={COLORS.slate[900]} width={18} height={18} />
            ) : (
              <CopyIconSolid color={COLORS.slate[900]} width={24} height={24} />
            )}
            {didCopy ? "Copied!" : COPY_ADDRESS_TEXT}
          </ButtonNew>
          <ButtonNew type="outline" onPress={shareAddress}>
            <ShareIcon color={COLORS.slate[900]} width={24} height={24} />
            Share
          </ButtonNew>
        </Container>
      </View>
    </ModalScreen>
  )
}

export default ReceiveAssets
