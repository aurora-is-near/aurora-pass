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
    <SafeAreaView className="bg-white flex-1">
      <Container className="flex-1 justify-between py-4">
        <View />
        <View className="items-center">
          <Logo size={80} />
          <Text className="text-center mt-4 font-sans-bold text-xl leading-6 text-slate-900 tracking-tight">
            Wallet created!
          </Text>
          <Text className="text-center font-sans-medium text-slate-500 text-sm leading-tight mt-2 max-w-72">
            Your wallet address is your public identifier. It is used to receive
            digital assets and to connect to decentralized applications.
          </Text>

          <Pressable
            onPress={copyAddress}
            className="bg-slate-100 flex-row items-center justify-center rounded-xl px-6 py-4 mt-4 gap-x-4"
          >
            <View>
              <Text className="text-slate-900 font-sans-medium text-base leading-none">
                {half1}
              </Text>
              <Text className="text-slate-900 font-sans-medium text-base leading-none">
                {half2}
              </Text>
            </View>
            <View className="justify-center items-center h-5 w-5">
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
