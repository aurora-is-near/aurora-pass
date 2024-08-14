import { ScrollView, Text, View } from "react-native"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { SafeAreaView } from "react-native-safe-area-context"
import { BACKUP_DONE } from "../../utils/constants"
import { navigate } from "../../utils/RootNavigation"
import { useUserProfile } from "../../hooks/useUserProfile"
import useWalletConnect from "../../hooks/useWalletConnect"
import useWallet from "../../hooks/useWallet"
import { useSession } from "../../providers/SessionProvider"
import Container from "../../components/Container"
import AvatarIcon from "../../icons/AvatarIcon"
import SettingsButton from "../../components/SettingsButton"
import { useBottomSheet } from "../../providers/BottomSheetProvider"
import DeleteWalletIcon from "../../icons/DeleteWalletIcon"
import ButtonNew from "../../components/ButtonNew"

const Account = () => {
  const { userProfile, deleteUserProfile } = useUserProfile()
  const { disconnectAllDApps } = useWalletConnect()
  const { deleteWallet } = useWallet()
  const { endSession } = useSession()
  const { showBottomSheet, hideBottomSheet } = useBottomSheet()

  const deleteAccount = async () => {
    const backupDone = await AsyncStorage.getItem(BACKUP_DONE)

    if (backupDone) {
      showDeleteBottomSheet()

      return
    }

    showBottomSheet({
      content: (
        <>
          <DeleteWalletIcon height={80} width={100} />
          <Text className="mt-3 text-xl leading-6 tracking-tighter text-center font-sans-bold text-slate-900">
            Wallet not backed up!
          </Text>
          <Text className="mt-2 font-sans text-sm text-center text-slate-500 max-w-72">
            You can only recover your wallet with your Secret Recovery Phrase.
            Aurora Pass does not have your Secret Recovery Phrase.
          </Text>
        </>
      ),
      buttons: [
        <ButtonNew
          type="secondary"
          onPress={() => {
            hideBottomSheet()
            navigate("Mnemonic")
          }}
        >
          Backup wallet
        </ButtonNew>,
        <ButtonNew type="destructive" onPress={showDeleteBottomSheet}>
          Continue
        </ButtonNew>,
      ],
    })
  }

  const showDeleteBottomSheet = () => {
    showBottomSheet({
      content: (
        <>
          <DeleteWalletIcon height={80} width={100} />
          <Text className="mt-3 text-xl leading-6 tracking-tighter text-center font-sans-bold text-slate-900">
            Delete account?
          </Text>
          <Text className="mt-2 font-sans text-sm text-center text-slate-500 max-w-72">
            Your wallet and its assets will be removed from this app
            permanently. This cannot be undone. You can only recover your wallet
            with your secret recovery phrase.
          </Text>
        </>
      ),
      buttons: [
        <ButtonNew type="secondary" onPress={hideBottomSheet}>
          Cancel
        </ButtonNew>,
        <ButtonNew
          type="destructive"
          onPress={() => {
            deleteUserProfile(undefined, {
              onSuccess: () => {
                disconnectAllDApps()
                deleteWallet()
                endSession()
                hideBottomSheet()
              },
            })
          }}
        >
          Delete
        </ButtonNew>,
      ],
    })
  }

  return (
    <>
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
                  onPress={() =>
                    navigate("Settings", { screen: "ChangeEmail" })
                  }
                  showBorder
                >
                  Change email
                </SettingsButton>
                <SettingsButton onPress={deleteAccount} destructive>
                  Delete account
                </SettingsButton>
              </View>
            </View>
          </Container>
        </SafeAreaView>
      </ScrollView>
    </>
  )
}

export default Account
