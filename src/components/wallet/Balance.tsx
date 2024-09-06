import { Pressable, Text, View } from "react-native"
import { useEffect, useState } from "react"
import * as Clipboard from "expo-clipboard"
import Animated from "react-native-reanimated"
import clsx from "clsx"
import { COLORS } from "../../constants/theme"
import useBalances from "../../hooks/useBalances"
import { navigate } from "../../utils/RootNavigation"
import { useUserProfile } from "../../hooks/useUserProfile"
import Container from "../Container"
import { midTruncate } from "../../utils/helpers"
import AvatarIcon from "../../icons/AvatarIcon"
import CopyIcon from "../../icons/CopyIcon"
import QRCodeIcon from "../../icons/QRCodeIcon"
import useWallet from "../../hooks/useWallet"
import { useAnalytics } from "../../hooks/useAnalytics"
import CheckIconSm from "../../icons/CheckIconSm"
import NumberEasing from "../NumberEasing"
import ArrowDownIconSm from "../../icons/ArrowDownIconSm"
import ArrowUpRightIconSm from "../../icons/ArrowUpRightIconSm"
import usePulseAnimation from "../../hooks/usePulseAnimation"
import useOpenSendModal from "../../hooks/useOpenSendModal"
import useOpenReceiveModal from "../../hooks/useOpenReceiveModal"

export const COPY_ADDRESS_TEXT = "Copy address"

const Balance = () => {
  const { userProfile } = useUserProfile()
  const { walletAddress: address } = useWallet()
  const { portfolioValue, portfolioValueLoading } = useBalances()
  const analytics = useAnalytics()
  const [didCopy, setDidCopy] = useState(false)
  const openSendModal = useOpenSendModal()
  const openReceiveModal = useOpenReceiveModal()

  const animatedStyles = usePulseAnimation(portfolioValueLoading)

  useEffect(() => {
    if (didCopy) {
      const timeout = setTimeout(() => setDidCopy(false), 1000)
      return () => clearTimeout(timeout)
    }
  }, [didCopy])

  const copyAddress = async () => {
    if (!address) {
      return
    }

    analytics.logEvent("button_click", { click_text: COPY_ADDRESS_TEXT })
    await Clipboard.setStringAsync(address)
    setDidCopy(true)
  }

  return (
    <Container className="pb-6">
      <View className="pt-2 pb-3">
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-x-2.5">
            <Pressable
              onPress={() => navigate("Settings")}
              accessibilityLabel="Open settings"
            >
              <AvatarIcon height={32} width={32} />
            </Pressable>
            <View>
              <Text className="text-sm leading-none text-white font-sans-medium">
                {userProfile?.email}
              </Text>
              <Text className="text-xs leading-none mt-1.5 text-white/80 font-sans-medium">
                {midTruncate(address)}
              </Text>
            </View>
          </View>
          <View className="gap-x-2.5 flex-row">
            <Pressable
              onPress={copyAddress}
              className={clsx(
                "items-center justify-center w-8 h-8 rounded-lg",
                didCopy ? "bg-green-900" : "bg-slate-50/15"
              )}
              accessibilityLabel={COPY_ADDRESS_TEXT}
            >
              {didCopy ? (
                <CheckIconSm height={18} width={18} color={COLORS.slate[50]} />
              ) : (
                <CopyIcon height={16} width={16} color={COLORS.slate[50]} />
              )}
            </Pressable>
            <Pressable
              onPress={() => openReceiveModal({ screen: "ReceiveAssets" })}
              className="items-center justify-center w-8 h-8 rounded-lg bg-slate-50/15"
              accessibilityLabel="Open WalletConnect"
            >
              <QRCodeIcon height={16} width={16} color={COLORS.slate[50]} />
            </Pressable>
          </View>
        </View>
      </View>

      <View className="items-center justify-center mt-8">
        <Animated.Text
          className="text-center text-5xl tracking-[-2] font-sans-bold text-white"
          style={animatedStyles}
        >
          $<NumberEasing value={portfolioValue} />
        </Animated.Text>
        <Text className="mt-2 text-sm leading-none text-center text-white/80 font-sans-medium">
          Total balance &middot; USD
        </Text>
      </View>

      <View className="flex-row justify-center items-center gap-x-4 w-[296px] mx-auto mt-10">
        <Pressable
          onPress={() =>
            openSendModal({
              screen: "ChooseToken",
            })
          }
          className="flex-row items-center justify-center px-2.5 rounded-full h-11 border-[1.5px] gap-2.5 flex-1 border-white/50"
        >
          <ArrowUpRightIconSm height={24} width={24} color={COLORS.white} />
          <Text className="text-base leading-6 text-white font-sans-medium">
            Send
          </Text>
        </Pressable>
        <Pressable
          onPress={() => openReceiveModal({ screen: "ReceiveAssets" })}
          className="flex-row items-center justify-center px-2.5 rounded-full h-11 border-[1.5px] gap-2.5 flex-1 border-white/50"
        >
          <ArrowDownIconSm height={24} width={24} color={COLORS.white} />
          <Text className="text-base leading-6 text-white font-sans-medium">
            Receive
          </Text>
        </Pressable>
      </View>
    </Container>
  )
}

export default Balance
