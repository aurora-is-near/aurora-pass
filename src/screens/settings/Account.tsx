import { ScrollView, Text, View } from "react-native"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { SafeAreaView } from "react-native-safe-area-context"
import { useAlertModal } from "../../providers/AlertModalProvider"
import { BACKUP_DONE } from "../../utils/constants"
import { navigate } from "../../utils/RootNavigation"
import { useUserProfile } from "../../hooks/useUserProfile"
import useWalletConnect from "../../hooks/useWalletConnect"
import useWallet from "../../hooks/useWallet"
import { useSession } from "../../providers/SessionProvider"
import Container from "../../components/Container"
import AvatarIcon from "../../icons/AvatarIcon"
import SettingsButton from "../../components/SettingsButton"

const Account = () => {
  const { showAlertModal } = useAlertModal()
  const { userProfile, deleteUserProfile } = useUserProfile()
  const { disconnectAllDApps } = useWalletConnect()
  const { deleteWallet } = useWallet()
  const { endSession } = useSession()

  const deleteAccount = async () => {
    const backupDone = await AsyncStorage.getItem(BACKUP_DONE)

    if (backupDone) {
      showDeleteAlert()

      return
    }

    showAlertModal({
      title: "Wallet not backed up!",
      message:
        "You can only recover your wallet with your Secret Recovery Phrase. Aurora Pass does not have your Secret Recovery Phrase.",
      buttons: [
        {
          text: "Continue",
          style: "destructive",
          onPress: showDeleteAlert,
        },
        {
          text: "Backup wallet",
          onPress: () => {
            navigate("Mnemonic")
          },
        },
        { text: "Cancel", style: "cancel" },
      ],
    })
  }

  const showDeleteAlert = () => {
    showAlertModal({
      title: "Are you sure you want to delete your account?",
      message:
        "Your wallet, accounts and assets will be removed from this app permanently. This cannot be undone. You can only recover your wallet with your Secret Recovery Phrase backup.",
      buttons: [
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
      ],
    })
  }

  return (
    <ScrollView
      className="bg-slate-50"
      contentContainerClassName="flex-grow pt-4"
      alwaysBounceVertical={false}
    >
      <SafeAreaView edges={["bottom", "left", "right"]}>
        <Container className="gap-y-4">
          <View className="relative h-44 bg-slate-100 rounded-[20] overflow-hidden items-center justify-center p-4">
            <AvatarIcon height={56} width={56} />
            <Text className="mt-3 text-base leading-none text-center text-slate-900 font-sans-medium">
              {userProfile?.email}
            </Text>
          </View>

          <View className="bg-white shadow-light rounded-xl">
            <View className="overflow-hidden rounded-xl">
              <SettingsButton
                onPress={() => navigate("Settings", { screen: "ChangeEmail" })}
                showBorder
              >
                Change email
              </SettingsButton>
              <SettingsButton
                // onPress={() => navigate("Settings", { screen })}
                destructive
              >
                Delete account
              </SettingsButton>
            </View>
          </View>
        </Container>
      </SafeAreaView>
    </ScrollView>
  )
}

export default Account
