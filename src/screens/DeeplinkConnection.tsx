import {
  NavigationProp,
  RouteProp,
  useNavigation,
  useRoute,
} from "@react-navigation/native"
import { useCallback, useEffect, useState } from "react"
import * as Linking from "expo-linking"
import { Text, View } from "react-native"
import { RootStackParamList } from "../components/Screens"
import { logger } from "../logger"
import ModalScreen from "../components/ModalScreen"
import Logo from "../components/Logo"
import ArrowsLeftRight from "../icons/ArrowsLeftRight"
import Icon from "../components/Icon"
import { COLORS } from "../constants/theme"
import QRCodeIcon from "../icons/QRCodeIcon"
import { useEffectWithNavigation } from "../hooks/useEffectWithNavigation"
import { useOnboardingRouteName } from "../hooks/useOnboardingRouteName"
import { navigate } from "../utils/RootNavigation"
import { useDeepLinkConnection } from "../hooks/useDeepLinkConnection"
import { getDappIconFromWebpage } from "../utils/icons"
import Container from "../components/Container"
import ButtonNew from "../components/ButtonNew"
import Spinner from "../components/Spinner"

type DeeplinkConnectionRouteProp = RouteProp<
  RootStackParamList,
  "DeeplinkConnection"
>

type AppDetails = {
  name: string
  appsFlyerCampaignName: string
  url: string
}

export const APP_DETAILS: Record<string, AppDetails> = {
  pipeflare: {
    name: "Pipeflare",
    appsFlyerCampaignName: "Pipeflare",
    url: "https://pipeflare.io",
  },
  wordleaurora: {
    name: "Wordle Aurora",
    appsFlyerCampaignName: "Wordle Aurora",
    url: "https://wordleaurora.com",
  },
  aurigami: {
    name: "Aurigami",
    appsFlyerCampaignName: "Aurigami",
    url: "https://app.aurigami.finance",
  },
  streamfi: {
    name: "StreamFi",
    appsFlyerCampaignName: "StreamFi",
    url: "https://www.streamfi.io/",
  },
  "2048": {
    name: "2048",
    appsFlyerCampaignName: "2048",
    url: "https://twenty48.app",
  },
  auroraplus: {
    name: "Aurora+",
    appsFlyerCampaignName: "Aurora Plus",
    url: "https://aurora.plus",
  },
}

const LOG_MSG_PREFIX = "Deep Link App Connection:"

const DeeplinkConnection = () => {
  const { params } = useRoute<DeeplinkConnectionRouteProp>()
  const navigation = useNavigation<NavigationProp<RootStackParamList>>()
  const appDetails = APP_DETAILS[params.appId]
  const [isReady, setIsReady] = useState(false)
  const { setDeepLinkAppId } = useDeepLinkConnection()
  const { getOnboardingRouteName } = useOnboardingRouteName()
  const [iconUrl, setIconUrl] = useState<string>()

  const callback = useCallback(async () => {
    logger.debug(`${LOG_MSG_PREFIX} Processing app ID "${params?.appId}"`)
    setDeepLinkAppId(params.appId)

    const onboardingRouteName = await getOnboardingRouteName()

    if (onboardingRouteName) {
      logger.debug(`${LOG_MSG_PREFIX} Navigating to "${onboardingRouteName}"`)
      navigate(onboardingRouteName)

      return
    }

    // Navigate to the wallet screen if there are no app details. For example,
    // if the app ID was invalid.
    if (!appDetails) {
      logger.error(
        `${LOG_MSG_PREFIX} No app details found, navigating to "HomeTabs"`
      )
      navigation.navigate("HomeTabs", { screen: "Wallet" })

      return
    }

    setIsReady(true)
    setDeepLinkAppId(null)
  }, [appDetails, getOnboardingRouteName, navigation, params, setDeepLinkAppId])

  useEffectWithNavigation(() => {
    void callback()
  }, [callback])

  const onOpenAppPress = useCallback(() => {
    if (!appDetails) {
      logger.error(`No app was associated with app ID: ${params.appId}`)

      return
    }

    Linking.openURL(appDetails.url)
  }, [appDetails, params])

  const onCloseModalPress = useCallback(() => {
    navigation.navigate("HomeTabs")
  }, [navigation])

  const onScanQrCodePress = useCallback(() => {
    navigation.navigate("Connection", { screen: "WalletConnect" })
  }, [navigation])

  useEffect(() => {
    if (!appDetails.url) {
      setIconUrl(undefined)
      return
    }

    getDappIconFromWebpage(appDetails?.url).then(setIconUrl)
  }, [appDetails])

  if (!isReady) {
    return (
      <View className="items-center justify-center flex-grow">
        <Spinner color={COLORS.slate[700]} />
      </View>
    )
  }

  return (
    <ModalScreen onClosePress={onCloseModalPress} className="!pt-10">
      <Container className="items-center justify-center flex-grow">
        <View className="flex-row items-center justify-center gap-4">
          <Logo />
          <ArrowsLeftRight height={32} width={32} color={COLORS.slate[600]} />
          <Icon
            className="h-[72px] w-[72px] rounded-2xl border border-slate-300"
            url={iconUrl}
          />
        </View>
        <Text className="flex mt-4 text-2xl leading-7 tracking-tighter text-center font-sans-bold">
          You're almost set!
        </Text>
        <Text className="mt-2 font-sans text-sm leading-5 text-center text-slate-700">
          You can now complete your connection to {appDetails.name}.
        </Text>
        <Text className="mt-2 font-sans text-sm leading-5 text-center text-slate-700">
          Simply go back to {appDetails.url}, select Aurora Pass in the list of
          suggested wallets and confirm the connection request on Aurora Pass.
        </Text>
      </Container>

      <Container className="gap-3 p-4 bg-white border-t border-slate-200">
        <ButtonNew onPress={onOpenAppPress}>Open {appDetails.name}</ButtonNew>
      </Container>

      <Container className="gap-3 p-4 bg-white border-t border-slate-200">
        <Text className="font-sans text-sm leading-5 text-center text-slate-700">
          <Text className="font-sans-medium text-slate-900">On desktop?</Text>{" "}
          Scan the Wallet Connect QR code with Aurora Pass.
        </Text>
        <ButtonNew type="secondary" onPress={onScanQrCodePress}>
          <QRCodeIcon color={COLORS.slate[700]} height={16} width={16} />
          Scan QR code
        </ButtonNew>
      </Container>
    </ModalScreen>
  )
}

export default DeeplinkConnection
