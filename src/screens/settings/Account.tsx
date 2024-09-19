import { ScrollView, Text, View } from "react-native"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { SafeAreaView } from "react-native-safe-area-context"
import { useCallback } from "react"
import Toast from "react-native-toast-message"
import {
  ALERT_MODAL_ANIMATION_DURATION,
  BACKUP_DONE,
} from "../../utils/constants"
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
import Button from "../../components/Button"
import { featureFlags } from "../../feature-flags"
import { useRequiredContext } from "../../hooks/useRequiredContext"
import { LocalAuthContext } from "../../providers/LocalAuthProvider"
import { useAlertModal } from "../../providers/AlertModalProvider"

const Account = () => {
  const { userProfile, deleteUserProfile } = useUserProfile()
  const { disconnectAllDApps } = useWalletConnect()
  const { deleteWallet } = useWallet()
  const { user, endSession } = useSession()
  const { showAlertModal } = useAlertModal()
  const { showBottomSheet, hideBottomSheet } = useBottomSheet()
  const { isLocalAuthDisabled, toggleLocalAuth } =
    useRequiredContext(LocalAuthContext)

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
        <Button
          type="secondary"
          onPress={() => {
            hideBottomSheet()
            navigate("Mnemonic")
          }}
        >
          Backup wallet
        </Button>,
        <Button type="destructive" onPress={showDeleteBottomSheet}>
          Continue
        </Button>,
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
        <Button type="secondary" onPress={hideBottomSheet}>
          Cancel
        </Button>,
        <Button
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
        </Button>,
      ],
    })
  }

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

            <View
              className="bg-white shadow-light rounded-xl"
              style={{
                elevation: 10,
              }}
            >
              <View className="overflow-hidden rounded-xl">
                <SettingsButton
                  onPress={() =>
                    navigate("Settings", { screen: "ChangeEmail" })
                  }
                  showBorder
                >
                  Change email
                </SettingsButton>
                {/* Show change email button unless social OAuth was used to sign in. */}
                {user?.app_metadata?.provider === "email" && (
                  <SettingsButton
                    onPress={() =>
                      navigate("Settings", { screen: "EmailPreferences" })
                    }
                    showBorder
                  >
                    Email preferences
                  </SettingsButton>
                )}
                {featureFlags.getAsBoolean("disable_local_auth_setting") && (
                  <SettingsButton
                    onPress={toggleLocalAuthentication}
                    showBorder
                  >
                    {isLocalAuthDisabled ? "Enable" : "Disable"} local
                    authentication
                  </SettingsButton>
                )}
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
