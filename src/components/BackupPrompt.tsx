import { Pressable, Text, View } from "react-native"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { useFocusEffect } from "@react-navigation/native"
import { useCallback, useState } from "react"
import { BACKUP_DISMISSED, BACKUP_DONE } from "../utils/constants"
import useTheme from "../hooks/useTheme"
import XIcon from "../icons/XIcon"
import { navigate } from "../utils/RootNavigation"
import Button from "./Button"
import {
  BottomSheetHeading,
  BottomSheetText,
  useBottomSheet,
} from "../providers/BottomSheetProvider"

const ONE_DAY = 60 * 60 * 24 * 1000

const BackupPrompt = () => {
  const theme = useTheme()
  const [show, setShow] = useState(false)
  const { showBottomSheet, hideBottomSheet } = useBottomSheet()

  const dismissBackupPrompt = async () => {
    await AsyncStorage.setItem(BACKUP_DISMISSED, Date.now().toString())
    setShow(false)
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
      let isActive = true

      const fetchBackupStatus = async () => {
        const backupDone = await AsyncStorage.getItem(BACKUP_DONE)

        if (backupDone === "true") {
          if (isActive) {
            return setShow(false)
          }
        } else {
          const backupDismissed = await AsyncStorage.getItem(BACKUP_DISMISSED)

          if (Date.now() - Number(backupDismissed) > ONE_DAY) {
            if (isActive) {
              return setShow(true)
            }
          }
        }
      }

      fetchBackupStatus()

      return () => {
        isActive = false
      }
    }, [])
  )

  if (!show) {
    return null
  }

  return (
    <View className="relative p-4 bg-orange-100 border border-orange-200 rounded-xl">
      <Text className="text-sm leading-5 font-sans-medium text-slate-900">
        Backup your wallet
      </Text>
      <Pressable
        onPress={dismissBackupPrompt}
        accessibilityLabel="Dismiss backup prompt"
        hitSlop={8}
        className="absolute items-center justify-center w-8 h-8 top-2 right-2"
      >
        <XIcon color={theme.colors.slate[900]} height={12} width={12} />
      </Pressable>
      <Text className="mt-1 font-sans text-sm leading-5 text-slate-500">
        Record your recovery phrase so you can {"\n"}restore your wallet in the
        future.
      </Text>
      <View className="items-start mt-2">
        <Button type="dark" size="xs" onPress={() => showBackupIntro()}>
          Backup now
        </Button>
      </View>
    </View>
  )
}

export default BackupPrompt
