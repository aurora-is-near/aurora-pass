import { StyleSheet, Text, View } from "react-native"
import { RouteProp, useRoute } from "@react-navigation/native"
import { useCallback, useEffect } from "react"
import * as Linking from "expo-linking"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import Icon from "../components/Icon"
import ModalScreen from "../components/ModalScreen"
import Button from "../components/Button"
import Logo from "../components/Logo"
import ArrowsLeftRight from "../icons/ArrowsLeftRight"
import { navigate } from "../utils/RootNavigation"
import QRCodeIcon from "../icons/QRCodeIcon"
import { RootStackParamList } from "../components/Screens"
import { logger } from "../logger"

type DeeplinkConnectionRouteProp = RouteProp<
  RootStackParamList,
  "DeeplinkConnection"
>

const APP_DETAILS: Record<
  string,
  {
    name: string
    url: string
    iconUrl: string
  }
> = {
  pipeflare: {
    name: "Pipeflare",
    url: "https://pipeflare.io",
    iconUrl: "https://statics.pipeflare.io/assets/favicons/favicon_128x128.png",
  },
}

const DeeplinkConnection = () => {
  const { params } = useRoute<DeeplinkConnectionRouteProp>()
  const appDetails = APP_DETAILS[params.appId]

  // Handle an unknown app ID being passed in
  useEffect(() => {
    if (!appDetails) {
      logger.error(`No app was associated with app ID: ${params.appId}`)
      navigate("Wallet")
    }
  }, [appDetails, params.appId])

  const onOpenAppPress = useCallback(() => {
    Linking.openURL(appDetails.url)
  }, [appDetails.url])

  if (!appDetails) {
    return null
  }

  return (
    <ModalScreen>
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
            onPress={() => navigate("Connection")}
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
