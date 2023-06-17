import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native"
import Constants from 'expo-constants';
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import ChevronRightIcon from "../icons/ChevronRightIcon"
import ProfileIcon from "../icons/ProfileIcon"
import { navigate } from "../utils/RootNavigation"
import { BACKUP_DONE } from "../utils/constants"
import * as Linking from "expo-linking"
import Logo from "../components/Logo"
import { useSession } from "../providers/SessionProvider"
import { useSecureUserStorage } from "../hooks/useSecureUserStorage"
import { useAlertModal } from "../providers/AlertModalProvider"
import { useUserProfile } from "../hooks/useUserProfile";
import { BaseContainer } from "../components/BaseContainer";
import { SettingsButton } from "../components/SettingsButton";
import { useAuroraPassApi } from "../hooks/useAuroraPassApi";
import { useCallback } from "react";

const DevSettings = () => {
  const { purchaseTransactionPack } = useAuroraPassApi()

  const onPurchaseTransactionPackPress = useCallback(() => {
    purchaseTransactionPack('transactions_500')
  }, [])

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      alwaysBounceVertical={false}
    >
      <BaseContainer style={styles.innerContainer} size="large">
        <View style={[styles.buttonContainer]}>
          <SettingsButton onPress={onPurchaseTransactionPackPress}>
            Purchase transaction pack
          </SettingsButton>
        </View>
      </BaseContainer>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: COLORS.gray[100],
    paddingTop: SIZES["4xl"],
    paddingBottom: 60,
  },
  innerContainer: {
    flexGrow: 1,
    alignItems: "center",
  },
  buttonContainer: {
    borderRadius: SIZES.lg,
    overflow: "hidden",
    width: "100%",
  },
})

export default DevSettings
