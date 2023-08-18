import {
  NavigationProp,
  RouteProp,
  useNavigation,
  useRoute,
} from "@react-navigation/native"
import { useCallback } from "react"
import * as Linking from "expo-linking"
import { StyleSheet, Text, View } from "react-native"
import { RootStackParamList } from "../components/Screens"
import { useSession } from "../providers/SessionProvider"
import { logger } from "../logger"
import useWallet from "../hooks/useWallet"
import { FullScreenSpinner } from "../components/FullScreenSpinner"
import { useUserProfile } from "../hooks/useUserProfile"
import ModalScreen from "../components/ModalScreen"
import Logo from "../components/Logo"
import ArrowsLeftRight from "../icons/ArrowsLeftRight"
import Icon from "../components/Icon"
import Button from "../components/Button"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import QRCodeIcon from "../icons/QRCodeIcon"
import { useEffectWithNavigation } from "../hooks/useEffectWithNavigation"

type DeeplinkConnectionRouteProp = RouteProp<
  RootStackParamList,
  "DeeplinkConnection"
>

type AppDetails = {
  name: string
  url: string
  iconUrl: string
}

const APP_DETAILS: Record<string, AppDetails> = {
  pipeflare: {
    name: "Pipeflare",
    url: "https://pipeflare.io",
    iconUrl: "https://statics.pipeflare.io/assets/favicons/favicon_128x128.png",
  },
}

const DeeplinkConnection = () => {
  const { params } = useRoute<DeeplinkConnectionRouteProp>()
  const { session } = useSession()
  const { hasValidWallet } = useWallet()
  const { isLoadingUserProfile } = useUserProfile()
  const navigation = useNavigation<NavigationProp<RootStackParamList>>()
  const appDetails = APP_DETAILS[params.appId]

  const callback = useCallback(async () => {
    const logMsgPrefix = "Deep Link App Connection:"

    logger.debug(`${logMsgPrefix} Processing app ID "${params?.appId}"`)

    // Login if necessary
    if (!session) {
      logger.debug(`${logMsgPrefix} No session found, navigating to "Login"`)
      navigation.navigate("Login")

      return
    }

    // Wait until the user's profile is loaded
    if (isLoadingUserProfile) {
      logger.debug(`${logMsgPrefix} User profile not loaded yet`)

      return
    }

    // Ensure a wallet has been created
    if (!(await hasValidWallet())) {
      logger.debug(
        `${logMsgPrefix} No wallet found, navigating to "CreateWallet"`
      )
      navigation.navigate("CreateWallet")

      return
    }

    // Navigate to the wallet screen if there are no app details. For example,
    // if the app ID was invalid.
    if (!appDetails) {
      logger.error(
        `${logMsgPrefix} No app details found, navigating to "Wallet"`
      )
      navigation.navigate("Wallet")

      return
    }

    // Reload this screen if all of the above checks were successful
    navigation.navigate("DeeplinkConnection", params)
  }, [
    appDetails,
    hasValidWallet,
    isLoadingUserProfile,
    navigation,
    params,
    session,
  ])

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
    navigation.navigate("Wallet")
  }, [navigation])

  const onScanQrCodePress = useCallback(() => {
    navigation.navigate("Connection", { screen: "WalletConnect" })
  }, [navigation])

  if (!appDetails) {
    return <FullScreenSpinner />
  }

  return (
    <ModalScreen alwaysShowCloseIcon onClosePress={onCloseModalPress}>
      <View style={styles.container}>
        <View style={styles.iconsContainer}>
          <Logo size={80} />
          <ArrowsLeftRight style={styles.icon} color={COLORS.gray[600]} />
          <Icon style={styles.appIcon} url={appDetails.iconUrl} />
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
