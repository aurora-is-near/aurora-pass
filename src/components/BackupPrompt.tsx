import { Text, TouchableOpacity } from "react-native"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { useFocusEffect } from "@react-navigation/native"
import { useCallback, useState } from "react"
import { BACKUP_DONE, ONE_DAY } from "../utils/constants"
import { navigate } from "../utils/RootNavigation"
import Button from "./Button"
import {
  BottomSheetHeading,
  BottomSheetText,
  useBottomSheet,
} from "../providers/BottomSheetProvider"
import ExclamationCircleIcon from "../icons/ExclamationCircleIcon"
import useTheme from "../hooks/useTheme"

const BackupPrompt = () => {
  const [show, setShow] = useState(false)
  const { showBottomSheet, hideBottomSheet } = useBottomSheet()
  const { colors } = useTheme()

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
        const backupDone = await AsyncStorage.getItem(BACKUP_DONE)

        if (backupDone === "true") {
          return
        }

        setShow(true)
      }

      fetchBackupStatus()
    }, [])
  )

  if (!show) {
    return null
  }

  return (
    <TouchableOpacity
      className="bg-rose-100 py-2 px-4 rounded-xl flex flex-row justify-center"
      onPress={showBackupIntro}
    >
      <ExclamationCircleIcon color={colors.rose[400]} size={20} />
      <Text className="ml-2 text-sm text-rose-900 font-medium text-center">
        Backup your wallet
      </Text>
    </TouchableOpacity>
  )
}

export default BackupPrompt
