import { Text, View } from "react-native"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { useFocusEffect } from "@react-navigation/native"
import { useCallback, useState } from "react"
import { BACKUP_DISMISSED, BACKUP_DONE, ONE_DAY } from "../utils/constants"
import { navigate } from "../utils/RootNavigation"
import Button from "./Button"
import {
  BottomSheetHeading,
  BottomSheetText,
  useBottomSheet,
} from "../providers/BottomSheetProvider"
import { DismissibleBanner } from "./DismissableBanner"

const BackupPrompt = () => {
  const [show, setShow] = useState(false)
  const { showBottomSheet, hideBottomSheet } = useBottomSheet()

  const dismissBackupPrompt = async () => {
    await AsyncStorage.setItem(BACKUP_DISMISSED, Date.now().toString())
  }

  const showBackupIntro = () => {
    showBottomSheet({
      content: (
        <>
          <BottomSheetHeading>Your recovery phrase</BottomSheetHeading>
          <BottomSheetText className="mt-2">
            The recovery phrase is a readable version of your private key which
            enables wallet recovery and gives full access to your digital
            assets. Keep it private, write it down, and store securely.
          </BottomSheetText>
        </>
      ),
      buttons: [
        <Button
          onPress={() => {
            hideBottomSheet()
            navigate("Mnemonic")
          }}
        >
          Continue
        </Button>,
      ],
    })
  }

  useFocusEffect(
    useCallback(() => {
      const fetchBackupStatus = async () => {
        const [backupDone, backupDismissed] = await Promise.all([
          AsyncStorage.getItem(BACKUP_DONE),
          AsyncStorage.getItem(BACKUP_DISMISSED),
        ])

        if (backupDone === "true") {
          return
        }

        setShow(Date.now() - Number(backupDismissed) > ONE_DAY)
      }

      fetchBackupStatus()
    }, [])
  )

  if (!show) {
    return null
  }

  return (
    <DismissibleBanner
      title="Backup your wallet"
      onClose={dismissBackupPrompt}
      backgroundColor="orange"
    >
      <Text className="mt-1 font-sans text-sm leading-5 text-slate-500">
        Record your recovery phrase so you can {"\n"}restore your wallet in the
        future.
      </Text>
      <View className="items-start mt-2">
        <Button type="dark" size="xs" onPress={() => showBackupIntro()}>
          Backup now
        </Button>
      </View>
    </DismissibleBanner>
  )
}

export default BackupPrompt
