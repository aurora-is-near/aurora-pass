import { StyleSheet, Text, View } from "react-native"
import { RouteProp, useNavigation, useRoute } from "@react-navigation/native"
import * as Linking from "expo-linking"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import { RootStackParamList } from "../components/Screens"
import Icon from "../components/Icon"
import ModalScreen from "../components/ModalScreen"
import Button from "../components/Button"
import useWalletConnect from "../hooks/useWalletConnect"
import { useAnalytics } from "../hooks/useAnalytics"
import { getDappIcon } from "../utils/icons"

type AppDetailsRouteProp = RouteProp<RootStackParamList, "AppDetails">

const OPEN_APP_TEXT = "Open app"
const DISCONNECT_TEXT = "Disconnect"

const AppDetails = () => {
  const route = useRoute<AppDetailsRouteProp>()
  const { pairing } = route.params
  const { disconnectDApp } = useWalletConnect()
  const navigation = useNavigation()
  const { logEvent } = useAnalytics()

  if (!pairing) {
    return null
  }

  const onOpenPress = () => {
    if (!pairing.peerMetadata?.url) {
      return
    }

    Linking.openURL(pairing.peerMetadata.url)
    logEvent("button_click", {
      click_text: OPEN_APP_TEXT,
      click_url: pairing.peerMetadata.url,
    })
  }

  const disconnect = async () => {
    navigation.goBack()
    logEvent("button_click", { click_text: DISCONNECT_TEXT })
    // Duplicate parings of a dApp are not displayed, so disconnect all pairings
    // when user disconnects from the dApp.
    await disconnectDApp(pairing.peerMetadata?.url)
  }

  return (
    <ModalScreen>
      <View style={styles.header}>
        {!!pairing.peerMetadata?.icons.length && (
          <View style={styles.iconContainer}>
            <Icon
              className="flex-shrink-0 h-[72] w-[72] rounded-2xl"
              bgClassName="bg-slate-200"
              url={getDappIcon(pairing.peerMetadata)}
              iconSize={50}
            />
          </View>
        )}
        <Text style={styles.nameText}>
          {pairing.peerMetadata?.name ?? "Unknown app"}
        </Text>
        {!!pairing.peerMetadata?.description && (
          <Text style={styles.descriptionText}>
            {pairing.peerMetadata.description}
          </Text>
        )}
      </View>
      <View style={styles.buttonContainer}>
        <Button onPress={onOpenPress}>{OPEN_APP_TEXT}</Button>
        <Button
          style={{ marginTop: SIZES.md }}
          onPress={disconnect}
          type="transparent"
        >
          {DISCONNECT_TEXT}
        </Button>
      </View>
    </ModalScreen>
  )
}

export default AppDetails

const styles = StyleSheet.create({
  buttonContainer: {
    marginTop: "auto",
    width: "100%",
  },
  descriptionText: {
    ...FONTS.md,
    color: COLORS.gray[900],
    fontWeight: FONTWEIGHTS.light,
    marginTop: SIZES.lg,
    textAlign: "center",
  },
  header: {
    alignItems: "center",
  },
  icon: {
    borderRadius: 26,
    height: 100,
    width: 100,
  },
  iconContainer: {
    alignItems: "center",
    height: 100,
    width: 100,
  },
  nameText: {
    ...FONTS.xl,
    fontWeight: FONTWEIGHTS.normal,
    marginTop: SIZES.lg,
  },
})
