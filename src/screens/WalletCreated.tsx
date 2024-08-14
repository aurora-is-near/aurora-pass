import { useEffect, useState } from "react"
import { Pressable, Text, View } from "react-native"
import * as Clipboard from "expo-clipboard"
import { SafeAreaView } from "react-native-safe-area-context"
import { navigate } from "../utils/RootNavigation"
import { COLORS } from "../constants/theme"
import useWallet from "../hooks/useWallet"
import Logo from "../components/Logo"
import CheckIcon from "../icons/CheckIcon"
import CopyIcon from "../icons/CopyIcon"
import Container from "../components/Container"
import ButtonNew from "../components/ButtonNew"

const WalletCreated = () => {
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

  if (!address) {
    return null
  }

  const half1 = address.substring(0, address.length / 2)
  const half2 = address.substring(address.length / 2)

  return (
    <SafeAreaView className="flex-1 bg-white">
      <Container className="justify-between flex-1 py-4">
        <View />
        <View className="items-center">
          <Logo size={80} />
          <Text className="mt-4 text-xl leading-6 tracking-tight text-center font-sans-bold text-slate-900">
            Wallet created!
          </Text>
          <Text className="mt-2 font-sans text-sm text-center text-slate-500 max-w-72">
            Your wallet address is your public identifier. It is used to receive
            digital assets and to connect to decentralized applications.
          </Text>

          <Pressable
            onPress={copyAddress}
            className="flex-row items-center justify-center px-6 py-4 mt-4 bg-slate-100 rounded-xl gap-x-4"
          >
            <View>
              <Text className="text-base leading-5 text-center text-slate-900 font-sans-medium">
                {half1}
              </Text>
              <Text className="text-base leading-5 text-center text-slate-900 font-sans-medium">
                {half2}
              </Text>
            </View>
            <View className="items-center justify-center w-5 h-5">
              {didCopy ? (
                <CheckIcon color={COLORS.green[600]} height={18} width={18} />
              ) : (
                <CopyIcon color={COLORS.slate[600]} height={22} width={22} />
              )}
            </View>
          </Pressable>
        </View>

        <View className="w-full">
          <ButtonNew onPress={() => navigate("HomeTabs")}>Continue</ButtonNew>
          <ButtonNew
            type="secondary"
            className="mt-3"
            onPress={() => navigate("Mnemonic")}
          >
            Back up Recovery Phrase
          </ButtonNew>
        </View>
      </Container>
    </SafeAreaView>
  )
}

export default WalletCreated
