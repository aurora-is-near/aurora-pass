import { StyleSheet, Text, View } from "react-native"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import { RouteProp, useNavigation, useRoute } from "@react-navigation/native"
import { RootStackParamList } from "../components/Screens"
import Icon from "../components/Icon"
import ModalScreen from "../components/ModalScreen"
import Button from "../components/Button"
import * as Linking from 'expo-linking';
import { useAnalytics } from "../hooks/useAnalytics"

type AppDetailsRouteProp = RouteProp<RootStackParamList, "AppDetails">

const OPEN_APP_TEXT = 'Open app'
const DISCONNECT_TEXT = 'Disconnect'

const AppDetails = () => {
  const route = useRoute<AppDetailsRouteProp>()
  const { pairing } = route.params;
  const { logEvent } = useAnalytics()

  if (!pairing) {
    return null
  }

  const onOpenPress = () => {
    Linking.openURL(pairing.peer.metadata.url)
    logEvent('button_click', {
      click_text: OPEN_APP_TEXT,
      click_url: pairing.peer.metadata.url,
    })
  }

  return (
    <ModalScreen>
      <View style={styles.header}>
        <View style={styles.iconContainer}>
          <Icon
            style={styles.icon}
            url={pairing.peer.metadata.icons[0]}
            iconSize={50}
          />
        </View>
        <Text style={styles.nameText}>
          {pairing.peer.metadata.name}
        </Text>
        <Text style={styles.descriptionText}>
          {pairing.peer.metadata.description}
        </Text>
      </View>
      <View style={styles.buttonContainer}>
        <Button onPress={onOpenPress}>{OPEN_APP_TEXT}</Button>
      </View>
    </ModalScreen>
  )
}

export default AppDetails

const styles = StyleSheet.create({
  header: {
    alignItems: "center",
  },
  nameText: {
    ...FONTS.xl,
    marginTop: SIZES.lg,
    fontWeight: FONTWEIGHTS.normal,
  },
  descriptionText: {
    ...FONTS.md,
    marginTop: SIZES.lg,
    fontWeight: FONTWEIGHTS.normal,
    color: COLORS.gray[900],
    textAlign: "center",
  },
  iconContainer: {
    alignItems: "center",
    height: 100,
    width: 100,
  },
  icon: {
    height: 100,
    width: 100,
    borderRadius: 26,
  },
  buttonContainer: {
    marginTop: 'auto',
    width: '100%',
  },
})
