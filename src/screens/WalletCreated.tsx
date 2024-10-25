import { useCallback, useEffect, useState } from "react"
import { Pressable, Text, View } from "react-native"
import * as Clipboard from "expo-clipboard"
import { SafeAreaView } from "react-native-safe-area-context"
import clsx from "clsx"
import { navigate, navigationRef } from "../utils/RootNavigation"
import useTheme from "../hooks/useTheme"
import useWallet from "../hooks/useWallet"
import CheckIcon from "../icons/CheckIcon"
import Container from "../components/Container"
import Button from "../components/Button"
import { midTruncate } from "../utils/helpers"
import SquareTwoStackIcon from "../icons/SquareTwoStackIcon"
import CheckCircleIconSm from "../icons/CheckCircleIconSm"

const WalletCreated = () => {
  const { colors } = useTheme()
  const { walletAddress: address } = useWallet()
  const [didCopy, setDidCopy] = useState(false)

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

    await Clipboard.setStringAsync(address)
    setDidCopy(true)
  }

  const onSecureNowPress = useCallback(() => {
    navigate("Mnemonic")
  }, [])

  const onSkipPress = useCallback(() => {
    navigationRef.reset({ routes: [{ name: "HomeTabs" }] })
  }, [])

  if (!address) {
    return null
  }

  return (
    <SafeAreaView className="flex-1 bg-slate-800">
      <Container className="items-center justify-center flex-1">
        <View className="items-center justify-center w-20 h-20 pt-1 bg-green-800 rounded-full">
          <CheckIcon color={colors.green[400]} height={32} width={32} />
        </View>
        <Text className="mt-4 text-xl tracking-tighter text-center text-white font-sans-bold">
          We have created a wallet for you
        </Text>
        <Text className="mt-2 font-sans text-sm text-center max-w-80 text-slate-300">
          Your wallet address is your public identifier. It is used to receive
          digital assets and to connect to decentralized applications.
        </Text>
        <Pressable
          className={clsx(
            "flex-row items-center mt-5 gap-x-2 px-3.5 py-3 border rounded-lg",
            didCopy ? "bg-green-950 border-green-900" : "border-slate-500"
          )}
          onPress={copyAddress}
        >
          <Text className="text-base text-slate-50 font-sans-medium">
            {midTruncate(address)}
          </Text>
          {didCopy ? (
            <CheckCircleIconSm
              color={colors.green[600]}
              height={24}
              width={24}
            />
          ) : (
            <SquareTwoStackIcon
              color={colors.slate[50]}
              height={24}
              width={24}
            />
          )}
        </Pressable>
      </Container>

      <Container className="gap-3 p-4 border-t border-slate-600">
        <Button onPress={onSecureNowPress}>Secure now</Button>
        <Button onPress={onSkipPress} type="outline-white">
          I‘ll do it later
        </Button>
      </Container>
    </SafeAreaView>
  )
}

export default WalletCreated
