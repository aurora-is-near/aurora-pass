import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native"
import Constants from "expo-constants"
import * as Linking from "expo-linking"
import { useCallback } from "react"
import AsyncStorage from "@react-native-async-storage/async-storage"
import Toast from "react-native-toast-message"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import ProfileIcon from "../icons/ProfileIcon"
import { navigate } from "../utils/RootNavigation"
import { ALERT_MODAL_ANIMATION_DURATION, BACKUP_DONE } from "../utils/constants"
import Logo from "../components/Logo"
import { useSession } from "../providers/SessionProvider"
import { useAlertModal } from "../providers/AlertModalProvider"
import { useUserProfile } from "../hooks/useUserProfile"
import { BaseContainer } from "../components/BaseContainer"
import { SettingsButton } from "../components/SettingsButton"
import { featureFlags } from "../feature-flags"
import useWalletConnect from "../hooks/useWalletConnect"
import useWallet from "../hooks/useWallet"
import { useInAppUpdates } from "../hooks/useInAppUpdates"
import { LocalAuthContext } from "../providers/LocalAuthProvider"
import { useRequiredContext } from "../hooks/useRequiredContext"

const Settings = () => {
  const { user, endSession } = useSession()
  const { deleteUserProfile } = useUserProfile()
  const { showAlertModal } = useAlertModal()
  const { disconnectAllDApps } = useWalletConnect()
  const { deleteWallet } = useWallet()
  const { checkForUpdates, startUpdate } = useInAppUpdates()
  const { isLocalAuthDisabled, toggleLocalAuth } =
    useRequiredContext(LocalAuthContext)

  const deleteAccount = async () => {
    const backupDone = await AsyncStorage.getItem(BACKUP_DONE)

    if (backupDone) {
      showDeleteAlert()

      return
    }

    showAlertModal(
      "Wallet not backed up!",
      "You can only recover your wallet with your Secret Recovery Phrase. Aurora Pass does not have your Secret Recovery Phrase.",
      [
        {
          text: "Continue",
          style: "destructive",
          onPress: showDeleteAlert,
        },
        {
          text: "Backup wallet",
          style: "default",
          onPress: () => {
            navigate("Mnemonic")
          },
        },
        {
          text: "Cancel",
          style: "cancel",
        },
      ]
    )
  }

  const showDeleteAlert = () => {
    showAlertModal(
      "Are you sure you want to delete your account?",
      "Your wallet, accounts and assets will be removed from this app permanently. This cannot be undone. You can only recover your wallet with your Secret Recovery Phrase backup.",
      [
        {
          text: "Continue",
          style: "destructive",
          onPress: () => {
            deleteUserProfile(undefined, {
              onSuccess: () => {
                disconnectAllDApps()
                deleteWallet()
                endSession()
              },
            })
          },
        },
        {
          text: "Cancel",
          style: "cancel",
        },
      ]
    )
  }

  const openDevSettings = useCallback(() => {
    if (featureFlags.getAsBoolean("dev_settings_enabled")) {
      navigate("DevSettings")
    }
  }, [])

  const onCheckForUpdatesPress = useCallback(async () => {
    const result = await checkForUpdates()

    if (!result?.shouldUpdate) {
      showAlertModal(
        "No updates available",
        `You are using the latest version (${Constants.expoConfig?.version}).`,
        undefined,
        "success"
      )

      return
    }

    await startUpdate()
  }, [checkForUpdates, showAlertModal, startUpdate])

  const toggleLocalAuthentication = useCallback(() => {
    if (isLocalAuthDisabled) {
      toggleLocalAuth()
      Toast.show({
        type: "success",
        text1: "Local authentication enabled",
      })

      return
    }

    showAlertModal(
      "Disable local authentication",
      "Are you sure you want to disable local authentication when approving transactions?",
      [
        {
          text: "Yes",
          onPress: () => {
            setTimeout(() => {
              toggleLocalAuth()
              Toast.show({
                type: "success",
                text1: "Local authentication disabled",
              })
            }, ALERT_MODAL_ANIMATION_DURATION)
          },
        },
        {
          text: "No",
          style: "cancel",
        },
      ]
    )
  }, [isLocalAuthDisabled, showAlertModal, toggleLocalAuth])

  const onGetSupportPress = useCallback(() => {
    navigate("Support")
  }, [])

  if (!user) {
    return null
  }

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      alwaysBounceVertical={false}
    >
      <BaseContainer style={styles.innerContainer} size="large">
        <View style={styles.iconContainer}>
          <ProfileIcon
            color="#AFBFBA"
            style={{
              height: "100%",
              width: "100%",
            }}
          />
        </View>
        <Text style={styles.emailText}>{user.email}</Text>

        <View style={{ marginTop: SIZES.md }} />

        {/* Show change email button unless social OAuth was used to sign in. */}
        {user?.app_metadata?.provider === "email" && (
          <View style={[styles.buttonContainer, { marginTop: SIZES.md }]}>
            <SettingsButton onPress={() => navigate("ChangeEmail")}>
              Change email
            </SettingsButton>
          </View>
        )}

        <View style={[styles.buttonContainer, { marginTop: SIZES.md }]}>
          <SettingsButton onPress={() => navigate("Mnemonic")} showBorder>
            Back up wallet
          </SettingsButton>
          <SettingsButton onPress={onGetSupportPress} showBorder>
            Get support
          </SettingsButton>
          <SettingsButton onPress={onCheckForUpdatesPress} showBorder>
            Check for updates
          </SettingsButton>
          {featureFlags.getAsBoolean("disable_local_auth_setting") && (
            <SettingsButton onPress={toggleLocalAuthentication} showBorder>
              {isLocalAuthDisabled ? "Enable" : "Disable"} local authentication
            </SettingsButton>
          )}
          <SettingsButton type="destructive" onPress={deleteAccount}>
            Delete account
          </SettingsButton>
        </View>

        <Text style={styles.subheading}>Find out more</Text>
        <View style={[styles.buttonContainer, { marginTop: SIZES.md }]}>
          <SettingsButton
            onPress={() => Linking.openURL("https://auroracloud.dev/")}
          >
            Visit Aurora Cloud
          </SettingsButton>
        </View>

        <Pressable style={styles.logoArea} onLongPress={openDevSettings}>
          <Logo size={40} style={{ marginTop: SIZES["4xl"] }} />
          <Text
            style={{
              ...FONTS.sm,
              marginTop: SIZES.lg,
              fontWeight: FONTWEIGHTS.normal,
            }}
          >
            Aurora Pass v{Constants.expoConfig?.version}
          </Text>
          <Text style={styles.smallText}>
            &copy; Aurora Labs. All Rights Reserved.
          </Text>
        </Pressable>

        <View style={styles.linkContainer}>
          <Pressable
            onPress={() =>
              Linking.openURL("https://auroracloud.dev/pass/terms")
            }
          >
            <Text style={styles.smallText}>Terms of Use</Text>
          </Pressable>
          <Pressable
            onPress={() =>
              Linking.openURL("https://auroracloud.dev/pass/privacy")
            }
          >
            <Text style={styles.smallText}>Privacy Policy</Text>
          </Pressable>
        </View>

        <View style={[styles.smallButtonContainer, { marginTop: SIZES.xl }]}>
          <Pressable
            style={[
              styles.button,
              {
                paddingVertical: SIZES.md,
                paddingHorizontal: SIZES.xl,
              },
            ]}
            onPress={endSession}
          >
            <Text>Sign out</Text>
          </Pressable>
        </View>
      </BaseContainer>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    backgroundColor: COLORS.white,
    flexDirection: "row",
    justifyContent: "space-between",
    padding: SIZES.lg,
  },
  buttonContainer: {
    borderRadius: SIZES.lg,
    overflow: "hidden",
    width: "100%",
  },
  container: {
    backgroundColor: COLORS.gray[100],
    flexGrow: 1,
    paddingBottom: 60,
    paddingTop: SIZES["4xl"],
  },
  emailText: {
    ...FONTS.lg,
    fontWeight: FONTWEIGHTS.normal,
    marginTop: SIZES.xl,
  },
  iconContainer: {
    alignItems: "center",
    backgroundColor: COLORS.white,
    borderRadius: SIZES.full,
    height: 80,
    justifyContent: "center",
    padding: SIZES.sm,
    width: 80,
  },
  innerContainer: {
    alignItems: "center",
    flexGrow: 1,
  },
  linkContainer: {
    flexDirection: "row",
    gap: SIZES.lg,
    marginTop: SIZES.xs,
  },
  logoArea: {
    alignItems: "center",
  },
  smallButtonContainer: {
    borderColor: COLORS.gray[300],
    borderRadius: SIZES["4xl"],
    overflow: "hidden",
  },
  smallText: {
    ...FONTS.sm,
    color: COLORS.gray[900],
    fontWeight: FONTWEIGHTS.normal,
    marginTop: SIZES.xs,
  },
  subheading: {
    ...FONTS.md,
    color: COLORS.gray[900],
    fontWeight: FONTWEIGHTS.normal,
    marginTop: SIZES["2xl"],
    paddingLeft: SIZES.md,
    width: "100%",
  },
})

export default Settings
