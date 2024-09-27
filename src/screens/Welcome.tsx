import { useCallback } from "react"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { Carousel } from "../components/Carousel"
import { navigate } from "../utils/RootNavigation"
import { WELCOME_SHOWN } from "../utils/constants"

const Welcome = () => {
  const onContinueButtonPress = useCallback(async () => {
    await AsyncStorage.setItem(WELCOME_SHOWN, "true")
    navigate("Onboarding", { screen: "Login" })
  }, [])

  return (
    <Carousel
      showAuroraLogo
      continueButtonText="Get started"
      onContinueButtonPress={onContinueButtonPress}
      backgroundVideoSource={require("../../assets/videos/aurora-borealis-background-blurred.mp4")}
      items={[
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
      ]}
    />
  )
}

export default Welcome
