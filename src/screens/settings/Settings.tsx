import { Pressable, ScrollView, Text, View } from "react-native"
import Constants from "expo-constants"
import * as Linking from "expo-linking"
import { useCallback } from "react"
import { NavigationProp, useNavigation } from "@react-navigation/native"
import { SafeAreaView } from "react-native-safe-area-context"
import useTheme from "../../hooks/useTheme"
import { navigate } from "../../utils/RootNavigation"
import SettingsButton from "../../components/SettingsButton"
import { featureFlags } from "../../feature-flags"
import { useInAppUpdates } from "../../hooks/useInAppUpdates"
import Container from "../../components/Container"
import WalletIcon from "../../icons/WalletIcon"
import UserIcon from "../../icons/UserIcon"
import ChatIcon from "../../icons/ChatIcon"
import { SettingsStackParamList } from "../../types/navigation"
import AuroraTriangleGradient from "../../icons/AuroraTriangleGradient"
import AuroraPlusGradient from "../../icons/AuroraPlusGradient"
import Button from "../../components/Button"
import SignOutIcon from "../../icons/SignOutIcon"
import RefreshIcon from "../../icons/RefreshIcon"
import useMixpanel from "../../hooks/useMixpanel"
import { useSession } from "../../hooks/useSession"
import { useAlertModal } from "../../hooks/useAlertModal"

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
    icon: ChatIcon,
    name: "Get support",
    screen: "Support",
  },
]

const Settings = () => {
  const navigation = useNavigation<NavigationProp<SettingsStackParamList>>()
  const { colors } = useTheme()
  const { user, endSession } = useSession()
  const { showAlertModal } = useAlertModal()
  const { checkForUpdates, startUpdate } = useInAppUpdates()
  const { reset } = useMixpanel()

  const handleSignOut = useCallback(() => {
    reset()
    endSession()
  }, [endSession, reset])

  const openDevSettings = useCallback(() => {
    if (featureFlags.getAsBoolean("dev_settings_enabled")) {
      navigation.navigate("DevSettings")
    }
  }, [navigation])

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
            <View
              className="bg-white shadow-light rounded-xl"
              style={{
                elevation: 10,
              }}
            >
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
                <SettingsButton
                  icon={RefreshIcon}
                  onPress={onCheckForUpdatesPress}
                >
                  Check for updates
                </SettingsButton>
              </View>
            </View>
            <View
              className="bg-white shadow-light rounded-xl"
              style={{
                elevation: 10,
              }}
            >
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
            <Button onPress={handleSignOut} type="outline">
              <SignOutIcon size={24} color={colors.slate[900]} />
              <Text className="text-sm font-sans-medium text-slate-900">
                Sign out
              </Text>
            </Button>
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
                onPress={() => Linking.openURL("https://aurorapass.app/terms")}
              >
                <Text className="font-sans text-xs leading-4 text-center text-slate-900">
                  Terms of Use
                </Text>
              </Pressable>
              <Pressable
                onPress={() =>
                  Linking.openURL("https://aurorapass.app/privacy")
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
}

export default Settings
