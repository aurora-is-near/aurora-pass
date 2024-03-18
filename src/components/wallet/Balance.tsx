import { Pressable, Text, View } from "react-native"
import { useEffect, useState } from "react"
import * as Clipboard from "expo-clipboard"
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated"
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

const COPY_ADDRESS_TEXT = "Copy address"

const Balance = () => {
  const { userProfile } = useUserProfile()
  const { walletAddress: address } = useWallet()
  const { portfolioValue, portfolioValueLoading } = useBalances()
  const analytics = useAnalytics()
  const [didCopy, setDidCopy] = useState(false)

  const opacity = useSharedValue(0.7)

  const animatedStyles = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }))

  useEffect(() => {
    if (portfolioValueLoading) {
      opacity.value = withRepeat(
        withTiming(0.3, { duration: 500, easing: Easing.inOut(Easing.ease) }),
        -1,
        true
      )
    } else {
      opacity.value = withTiming(1, { duration: 500 })
    }
  }, [portfolioValueLoading, opacity])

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
              <Text className="text-xs leading-none mt-1.5 text-white/80 font-medium-sans">
                {midTruncate(address)}
              </Text>
            </View>
          </View>
          <View className="gap-x-2.5 flex-row">
            <Pressable
              onPress={copyAddress}
              className="items-center justify-center w-8 h-8 rounded-lg bg-slate-50/15"
              accessibilityLabel={COPY_ADDRESS_TEXT}
            >
              {didCopy ? (
                <CheckIconSm height={16} width={16} color={COLORS.slate[50]} />
              ) : (
                <CopyIcon height={16} width={16} color={COLORS.slate[50]} />
              )}
            </Pressable>
            <Pressable
              onPress={() =>
                navigate("Connection", { screen: "WalletConnect" })
              }
              className="items-center justify-center w-8 h-8 rounded-lg bg-slate-50/15"
              accessibilityLabel="Open WalletConnect"
            >
              <QRCodeIcon height={16} width={16} color={COLORS.slate[50]} />
            </Pressable>
          </View>
        </View>
      </View>

      <View className="items-center justify-center my-7">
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

      <View className="flex-row justify-center items-center mt-1.5 gap-x-3">
        <Pressable
          onPress={() => navigate("ReceiveModal")}
          className="items-center justify-center px-2"
        >
          <View className="items-center justify-center w-10 h-10 rounded-full bg-white/20">
            <ArrowDownIconSm height={20} width={20} color={COLORS.white} />
          </View>
          <Text className="mt-1.5 text-xs leading-none text-center text-white font-sans-medium">
            Receive
          </Text>
        </Pressable>
        <Pressable
          onPress={() => navigate("SendModal")}
          className="items-center justify-center px-2"
        >
          <View className="items-center justify-center w-10 h-10 rounded-full bg-white/20">
            <ArrowUpRightIconSm height={20} width={20} color={COLORS.white} />
          </View>
          <Text className="mt-1.5 text-xs leading-none text-center text-white font-sans-medium">
            Send
          </Text>
        </Pressable>
      </View>
    </Container>
  )
}

export default Balance
