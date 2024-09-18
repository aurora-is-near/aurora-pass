import { Text, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { useState } from "react"
import clsx from "clsx"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { Image } from "expo-image"
import Container from "../components/Container"
import AuroraTriangleGradient from "../icons/AuroraTriangleGradient"
import Button from "../components/Button"
import { WELCOME_SHOWN } from "../utils/constants"
import { navigate } from "../utils/RootNavigation"

const content = [
  {
    heading: "Welcome to Aurora Pass",
    paragraph:
      "Aurora Pass makes it simple to send and receive digital assets, connect with dApps, and sign transactions securely.",
    imageSrc: require("../images/onboarding-1.png"),
  },
  {
    heading: "Zero-fee transactions",
    paragraph:
      "Take advantage of 50 free monthly transactions—explore our ecosystem and invest without fees!",
    imageSrc: require("../images/onboarding-2.png"),
  },
  {
    heading: "A rich ecosystem",
    paragraph:
      "Enter the Aurora ecosystem with 200+ dApps and jump into the Web3 experience!",
    imageSrc: require("../images/onboarding-3.png"),
  },
]

const lastStep = content.length - 1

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
    <View className="flex-grow bg-slate-800">
      <View className="relative flex-1">
        <View className="bg-slate-950 rounded-full aspect-square w-[200%] bottom-0 absolute -left-1/2 overflow-hidden">
          <View className="absolute -bottom-24 left-1/2 -translate-x-1/2 w-[263px] h-[424px] border-[10px] border-white/15 rounded-[26px]">
            <Image className="w-full h-full" source={content[step].imageSrc} />
          </View>
        </View>
      </View>

      <SafeAreaView
        edges={["bottom", "left", "right"]}
        className="flex-shrink-0 bg-slate-800"
      >
        <Container className="items-center justify-between flex-grow pb-4 gap-y-10">
          <View className="items-center justify-center flex-shrink-0 w-20 h-20 -mt-10 rounded-full bg-slate-700">
            <AuroraTriangleGradient height={40} width={40} />
          </View>

          <View className="items-center">
            <Text className="text-2xl leading-7 tracking-tighter text-center text-white font-sans-bold">
              {content[step].heading}
            </Text>
            <View className="mt-4 min-h-[72px]">
              <Text className="text-base text-center font-sans-medium text-white/80">
                {content[step].paragraph}
              </Text>
            </View>
          </View>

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

          <Button className="w-full" onPress={next}>
            {step === lastStep ? "Get started" : "Next"}
          </Button>
        </Container>
      </SafeAreaView>
    </View>
  )
}

export default Welcome
