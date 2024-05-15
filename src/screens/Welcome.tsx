import { Text, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { useState } from "react"
import clsx from "clsx"
import AsyncStorage from "@react-native-async-storage/async-storage"
import Container from "../components/Container"
import AuroraTriangleGradient from "../icons/AuroraTriangleGradient"
import ButtonNew from "../components/ButtonNew"
import { WELCOME_SHOWN } from "../utils/constants"
import { navigate } from "../utils/RootNavigation"

const texts = [
  {
    heading: "Welcome to Aurora Pass",
    paragraph:
      "With Aurora Pass, you can send and receive digital assets, connect to decentralized applications and sign transactions easily and securely.",
  },
  {
    heading: "No transaction fees",
    paragraph:
      "Enjoy 50 free transaction per month. Explore our ecosystem and invest fee-free.",
  },
  {
    heading: "Rich ecosystem of apps",
    paragraph:
      "Explore apps on Aurora network, connect and sign transactions with ease and security.",
  },
  {
    heading: "Security guaranteed",
    paragraph: "Export your private phrase whenever.",
  },
]

const lastStep = texts.length - 1

const Welcome = () => {
  const [step, setStep] = useState(0)

  const next = async () => {
    if (step < lastStep) {
      setStep(step + 1)
    } else {
      await AsyncStorage.setItem(WELCOME_SHOWN, "true")
      navigate("Login")
    }
  }
  return (
    <SafeAreaView className="bg-green-950 flex-1">
      <Container className="items-center flex-1 pt-6 pb-2 justify-between">
        <AuroraTriangleGradient height={40} width={40} />
        <View className="items-center mt-12 flex-1">
          <View className="bg-black/20 w-64 h-64 rounded-full" />

          <Text className="mt-12 font-sans-bold text-white text-2xl leading-7 tracking-tighter text-center">
            {texts[step].heading}
          </Text>
          <Text className="mt-3 font-sans-medium text-white/80 text-center text-base">
            {texts[step].paragraph}
          </Text>
        </View>
        <View className="w-full">
          <View className="flex-row gap-x-2 w-72 mx-auto">
            {texts.map((_, index) => (
              <View
                key={index}
                className={clsx(
                  "flex-1 h-1 rounded-full",
                  index === step ? "bg-white" : "bg-white/50"
                )}
              />
            ))}
          </View>
          <ButtonNew className="mt-10 w-full" onPress={next}>
            {step === lastStep ? "Get started" : "Next"}
          </ButtonNew>
        </View>
      </Container>
    </SafeAreaView>
  )
}

export default Welcome
