import {
  NavigationProp,
  RouteProp,
  useNavigation,
  useRoute,
} from "@react-navigation/native"
import { useCallback, useEffect, useState } from "react"
import * as Linking from "expo-linking"
import { StyleSheet, Text, View } from "react-native"
import { RootStackParamList } from "../components/Screens"
import { logger } from "../logger"
import { FullScreenSpinner } from "../components/FullScreenSpinner"
import ModalScreen from "../components/ModalScreen"
import Logo from "../components/Logo"
import ArrowsLeftRight from "../icons/ArrowsLeftRight"
import Icon from "../components/Icon"
import Button from "../components/Button"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import QRCodeIcon from "../icons/QRCodeIcon"
import { useEffectWithNavigation } from "../hooks/useEffectWithNavigation"
import { useOnboardingRouteName } from "../hooks/useOnboardingRouteName"
import { navigate } from "../utils/RootNavigation"
import { useDeepLinkConnection } from "../hooks/useDeepLinkConnection"
import { getDappIconFromWebpage } from "../utils/icons"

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
    return <FullScreenSpinner />
  }

  return (
    <ModalScreen
      // TODO: Add a way to close modal
      // alwaysShowCloseIcon={!navigation.canGoBack()}
      onClosePress={onCloseModalPress}
    >
      <View style={styles.container}>
        <View style={styles.iconsContainer}>
          <Logo size={80} />
          <ArrowsLeftRight style={styles.icon} color={COLORS.gray[600]} />
          <Icon style={styles.appIcon} url={iconUrl} />
        </View>

        <View style={styles.contentContainer}>
          <Text style={styles.headingText}>You're almost set!</Text>
          <Text style={styles.descriptionText}>
            You can now complete your connection to {appDetails.name}.
          </Text>
          <Text style={styles.descriptionText}>
            Simply go back to {appDetails.url}, select Aurora Pass in the list
            of suggested wallets and confirm the connection request on Aurora
            Pass.
          </Text>
          <Button onPress={onOpenAppPress} style={{ marginTop: SIZES["2xl"] }}>
            Open {appDetails.name}
          </Button>
          <View style={styles.divider} />
          <Text style={styles.smallText}>
            <Text style={{ fontWeight: FONTWEIGHTS.medium }}>On desktop?</Text>{" "}
            Scan the Wallet Connect QR code with Aurora Pass.
          </Text>
          <Button
            icon={<QRCodeIcon color="black" style={styles.buttonIcon} />}
            type="secondary"
            style={{ marginTop: SIZES.xl }}
            onPress={onScanQrCodePress}
          >
            Scan QR code
          </Button>
        </View>
      </View>
    </ModalScreen>
  )
}

export default DeeplinkConnection

const styles = StyleSheet.create({
  appIcon: { borderRadius: SIZES.xl, height: 80, width: 80 },
  buttonIcon: {
    height: 16,
    marginRight: 4,
    width: 16,
  },
  container: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
    width: "100%",
  },
  contentContainer: {
    alignItems: "center",
    marginTop: SIZES["2xl"],
    width: "100%",
  },
  descriptionText: {
    ...FONTS.lg,
    marginTop: SIZES.md,
    maxWidth: 300,
    textAlign: "center",
  },
  divider: {
    backgroundColor: COLORS.gray[400],
    height: 1,
    marginVertical: SIZES["3xl"],
    width: "100%",
  },
  headingText: {
    ...FONTS.xl,
    fontWeight: FONTWEIGHTS.medium,
    textAlign: "center",
  },
  icon: {
    height: 32,
    width: 32,
  },
  iconsContainer: {
    alignItems: "center",
    flexDirection: "row",
    gap: SIZES.lg,
  },
  smallText: {
    ...FONTS.md,
    maxWidth: 300,
    textAlign: "center",
  },
})
