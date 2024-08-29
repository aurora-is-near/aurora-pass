import { Text, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { useState } from "react"
import AsyncStorage from "@react-native-async-storage/async-storage"
import clsx from "clsx"
import { NativeStackScreenProps } from "@react-navigation/native-stack"
import { navigate } from "../../utils/RootNavigation"
import { RECEIVE_ASSETS_INTRO_SHOWN } from "../../utils/constants"
import Container from "../../components/Container"
import ButtonNew from "../../components/ButtonNew"
import { ReceiveStackParamList } from "../../components/Screens"

type Props = NativeStackScreenProps<ReceiveStackParamList, "ReceiveIntro">

const content = [
  {
    heading: "Receive assets",
    paragraph:
      "To receive digital assets either share your public address or your QR code.",
  },
  {
    heading: "Wallet restrictions",
    paragraph:
      "Remember that your wallet can only interact with the Aurora networks. If you need to receive assets, ensure that the other party selects the Aurora network when proceeding.",
  },
]

const lastStep = content.length - 1

const ReceiveIntro = ({ route }: Props) => {
  const onComplete =
    route.params?.onComplete ??
    navigate("ReceiveModal", {
      screen: "ReceiveAssets",
    })
  const [step, setStep] = useState<0 | 1>(0)

  const next = async () => {
    if (step === 0) {
      setStep(1)
    } else {
      await AsyncStorage.setItem(RECEIVE_ASSETS_INTRO_SHOWN, "true")
      return onComplete()
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-slate-800">
      <Container className="items-center justify-between flex-1 pt-6 pb-2">
        <View />
        <View className="items-center flex-1 mt-12">
          <View className="w-64 h-64 rounded-full bg-black/20" />

          <Text className="mt-12 text-2xl leading-7 tracking-tighter text-center text-white font-sans-bold">
            {content[step].heading}
          </Text>
          <Text className="mt-3 text-base leading-6 text-center font-sans-medium text-white/80">
            {content[step].paragraph}
          </Text>
        </View>
        <View className="w-full">
          <View className="flex-row mx-auto gap-x-2 w-72">
            {content.map((_, index) => (
              <View
                key={index}
                className={clsx(
                  "flex-1 h-1 rounded-full",
                  index === step ? "bg-white" : "bg-white/50"
                )}
              />
            ))}
          </View>
          <ButtonNew className="w-full mt-10" onPress={next}>
            {step === lastStep ? "Continue" : "Next"}
          </ButtonNew>
        </View>
      </Container>
    </SafeAreaView>
  )
}

export default ReceiveIntro
