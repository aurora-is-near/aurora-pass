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

const SettingsButton = ({
  children,
  showBorder,
  onPress,
  type,
}: {
  children: string
  showBorder?: boolean
  onPress: () => void
  type?: 'default' | 'destructive'
}) => (
  <Pressable
    onPress={onPress}
    style={[
      styles.button,
      showBorder && { borderBottomWidth: 1, borderColor: COLORS.gray[300] },
    ]}
  >
    <Text
      style={[
        styles.buttonText, type === 'destructive' && styles.destructiveButtonText
      ]}>
        {children}
      </Text>
    <ChevronRightIcon
      color={COLORS.gray[900]}
      style={{ width: SIZES.md, height: SIZES.md }}
    />
  </Pressable>
)

const Settings = () => {
  const { user, endSession } = useSession()
  const { deleteUserProfile } = useUserProfile()
  const { getItem } = useSecureUserStorage()
  const { showAlertModal } = useAlertModal()

  if (!user) return null

  const version = Constants.manifest?.version

  const deleteAccount = async () => {
    const backupDone = await getItem(BACKUP_DONE)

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
          onPress: () => { navigate("Mnemonic") },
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
      "Your wallet, accounts and assets will be removed from this app permanently. This cannot be undone.",
      [
        {
          text: "Continue",
          style: 'destructive',
          onPress: () => {
            deleteUserProfile()
          },
        },
        {
          text: "Cancel",
          style: "cancel",
        },
      ]
    )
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
          </View>

          <Text style={styles.subheading}>Find out more</Text>
          <View style={[styles.buttonContainer, { marginTop: SIZES.md }]}>
            <SettingsButton
              onPress={() => Linking.openURL("https://aurora.dev/")}
              showBorder
            >
              Visit Aurora.dev
            </SettingsButton>
          </View>

          <View style={[styles.buttonContainer, { marginTop: SIZES.md }]}>
            <SettingsButton
              type="destructive"
              onPress={deleteAccount}>
              Delete account
            </SettingsButton>
          </View>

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
  iconContainer: {
    height: 80,
    width: 80,
    borderRadius: SIZES.full,
    backgroundColor: COLORS.white,
    padding: SIZES.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  emailText: {
    ...FONTS.lg,
    fontWeight: FONTWEIGHTS.normal,
    marginTop: SIZES.xl,
  },
  buttonContainer: {
    borderRadius: SIZES.lg,
    overflow: "hidden",
    width: "100%",
  },
  smallButtonContainer: {
    borderRadius: SIZES["4xl"],
    overflow: "hidden",
    borderColor: COLORS.gray[300],
  },
  button: {
    backgroundColor: COLORS.white,
    padding: SIZES.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  buttonText: {
    ...FONTS.lg,
    fontWeight: FONTWEIGHTS.normal,
    lineHeight: FONTS.lg.fontSize,
  },
  destructiveButtonText: {
    color: COLORS.red['600']
  },
  subheading: {
    ...FONTS.md,
    fontWeight: FONTWEIGHTS.normal,
    width: "100%",
    marginTop: SIZES["2xl"],
    paddingLeft: SIZES.md,
    color: COLORS.gray[900],
  },
})

export default Settings
