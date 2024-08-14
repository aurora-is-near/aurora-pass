import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native"
import Constants from "expo-constants"
import * as Linking from "expo-linking"
import { useCallback } from "react"
import AsyncStorage from "@react-native-async-storage/async-storage"
import Toast from "react-native-toast-message"
import { SafeAreaView } from "react-native-safe-area-context"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../../constants/theme"
import { navigate } from "../../utils/RootNavigation"
import {
  ALERT_MODAL_ANIMATION_DURATION,
  BACKUP_DONE,
} from "../../utils/constants"
import { useSession } from "../../providers/SessionProvider"
import { useAlertModal } from "../../providers/AlertModalProvider"
import { useUserProfile } from "../../hooks/useUserProfile"
import { BaseContainer } from "../../components/BaseContainer"
import SettingsButton from "../../components/SettingsButton"
import { featureFlags } from "../../feature-flags"
import useWalletConnect from "../../hooks/useWalletConnect"
import useWallet from "../../hooks/useWallet"
import { useInAppUpdates } from "../../hooks/useInAppUpdates"
import { LocalAuthContext } from "../../providers/LocalAuthProvider"
import { useRequiredContext } from "../../hooks/useRequiredContext"
import Container from "../../components/Container"
import WalletIcon from "../../icons/WalletIcon"
import UserIcon from "../../icons/UserIcon"
import LockIcon from "../../icons/LockIcon"
import BellIcon from "../../icons/BellIcon"
import ChatIcon from "../../icons/ChatIcon"
import { SettingsStackParamList } from "../../components/Screens"
import AuroraTriangleGradient from "../../icons/AuroraTriangleGradient"
import AuroraPlusGradient from "../../icons/AuroraPlusGradient"
import ButtonNew from "../../components/ButtonNew"
import SignOutIcon from "../../icons/SignOutIcon"

type RouteItem = {
  icon: React.ElementType
  name: string
  screen: keyof SettingsStackParamList
}

const routes: RouteItem[] = [
  {
    icon: WalletIcon,
    name: "Wallet",
    screen: "WalletSettings",
  },
  {
    icon: UserIcon,
    name: "Account",
    screen: "Account",
  },
  {
    icon: LockIcon,
    name: "Security",
    screen: "Security",
  },
  {
    icon: BellIcon,
    name: "Notifications",
    screen: "NotificationsSettings",
  },
  {
    icon: ChatIcon,
    name: "Get support",
    screen: "Support",
  },
]

const Settings = () => {
  const { user, endSession } = useSession()
  const { showAlertModal } = useAlertModal()
  const { checkForUpdates, startUpdate } = useInAppUpdates()
  const { isLocalAuthDisabled, toggleLocalAuth } =
    useRequiredContext(LocalAuthContext)

  const openDevSettings = useCallback(() => {
    if (featureFlags.getAsBoolean("dev_settings_enabled")) {
      navigate("DevSettings")
    }
  }, [])

  const onCheckForUpdatesPress = useCallback(async () => {
    const result = await checkForUpdates()

    if (!result?.shouldUpdate) {
      showAlertModal({
        title: "No updates available",
        message: `You are using the latest version (${Constants.expoConfig?.version}).`,
        type: "success",
      })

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

    showAlertModal({
      title: "Disable local authentication",
      message:
        "Are you sure you want to disable local authentication when approving transactions?",
      buttons: [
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
      ],
    })
  }, [isLocalAuthDisabled, showAlertModal, toggleLocalAuth])

  const onEmailPreferencesPress = useCallback(() => {
    navigate("EmailPreferences")
  }, [])

  if (!user) {
    return null
  }

  return (
    <ScrollView
      className="bg-slate-50"
      contentContainerClassName="flex-grow pt-4"
      alwaysBounceVertical={false}
    >
      <SafeAreaView edges={["bottom", "left", "right"]} className="flex-1">
        <Container className="justify-between flex-1">
          <View className="gap-y-4">
            <View className="bg-white shadow-light rounded-xl">
              <View className="overflow-hidden rounded-xl">
                {routes.map(({ name, screen, icon: Icon }) => (
                  <SettingsButton
                    key={name}
                    icon={Icon}
                    onPress={() => navigate("Settings", { screen })}
                    showBorder
                  >
                    {name}
                  </SettingsButton>
                ))}
              </View>
            </View>
            <View className="bg-white shadow-light rounded-xl">
              <View className="overflow-hidden rounded-xl">
                <SettingsButton
                  icon={AuroraTriangleGradient}
                  onPress={() => Linking.openURL("https://aurora.dev")}
                  isAuroraIcon
                  external
                  showBorder
                >
                  About Aurora
                </SettingsButton>
                <SettingsButton
                  icon={AuroraPlusGradient}
                  onPress={() => Linking.openURL("https://aurora.plus")}
                  isAuroraIcon
                  external
                >
                  Visit Aurora+
                </SettingsButton>
              </View>
            </View>
            <ButtonNew onPress={endSession} type="outline">
              <SignOutIcon height={24} width={24} color={COLORS.slate[900]} />
              <Text className="text-sm font-sans-medium text-slate-900">
                Sign out
              </Text>
            </ButtonNew>
          </View>
          <View className="mt-16 mb-2">
            <Pressable className="items-center" onLongPress={openDevSettings}>
              <Text className="text-xs leading-none text-center text-slate-900 font-sans-medium">
                Aurora Pass v{Constants.expoConfig?.version}
              </Text>
              <Text className="mt-1 font-sans text-xs leading-4 text-center text-slate-500">
                &copy; Aurora Labs. All Rights Reserved.
              </Text>
            </Pressable>
            <View className="flex-row justify-center gap-4 mt-2.5">
              <Pressable
                onPress={() =>
                  Linking.openURL("https://auroracloud.dev/pass/terms")
                }
              >
                <Text className="font-sans text-xs leading-4 text-center text-slate-900">
                  Terms of Use
                </Text>
              </Pressable>
              <Pressable
                onPress={() =>
                  Linking.openURL("https://auroracloud.dev/pass/privacy")
                }
              >
                <Text className="font-sans text-xs leading-4 text-center text-slate-900">
                  Privacy Policy
                </Text>
              </Pressable>
            </View>
          </View>
        </Container>
      </SafeAreaView>
    </ScrollView>
  )

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      alwaysBounceVertical={false}
    >
      <BaseContainer style={styles.innerContainer} size="large">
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

          <SettingsButton onPress={onCheckForUpdatesPress} showBorder>
            Check for updates
          </SettingsButton>
          <SettingsButton onPress={onEmailPreferencesPress} showBorder>
            Email preferences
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
})

export default Settings
