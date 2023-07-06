import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native"
import Constants from "expo-constants"
import * as Linking from "expo-linking"
import { useCallback } from "react"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import ProfileIcon from "../icons/ProfileIcon"
import { navigate } from "../utils/RootNavigation"
import { BACKUP_DONE } from "../utils/constants"
import Logo from "../components/Logo"
import { useSession } from "../providers/SessionProvider"
import { useAlertModal } from "../providers/AlertModalProvider"
import { useUserProfile } from "../hooks/useUserProfile"
import { BaseContainer } from "../components/BaseContainer"
import { SettingsButton } from "../components/SettingsButton"
import { featureFlags } from "../feature-flags"
import useWalletConnect from "../hooks/useWalletConnect"
import useWallet from "../hooks/useWallet"

const Settings = () => {
  const { user, endSession } = useSession()
  const { deleteUserProfile } = useUserProfile()
  const { showAlertModal } = useAlertModal()
  const { disconnectAllDApps } = useWalletConnect()
  const { deleteWallet } = useWallet()

  const version = Constants.manifest?.version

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
          <SettingsButton type="destructive" onPress={deleteAccount}>
            Delete account
          </SettingsButton>
        </View>

        <Text style={styles.subheading}>Find out more</Text>
        <View style={[styles.buttonContainer, { marginTop: SIZES.md }]}>
          <SettingsButton
            onPress={() => Linking.openURL("https://auroracloud.dev/")}
            showBorder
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
            Aurora Pass v{version}
          </Text>
          <Text
            style={{
              ...FONTS.sm,
              color: COLORS.gray[900],
              marginTop: SIZES.xs,
              fontWeight: FONTWEIGHTS.normal,
            }}
          >
            &copy; Aurora Labs. All Rights Reserved.
          </Text>
        </Pressable>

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
  logoArea: {
    alignItems: "center",
  },
  smallButtonContainer: {
    borderColor: COLORS.gray[300],
    borderRadius: SIZES["4xl"],
    overflow: "hidden",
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
