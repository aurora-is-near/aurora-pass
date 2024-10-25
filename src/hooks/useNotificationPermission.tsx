import { useCallback, useEffect } from "react"
import AsyncStorage from "@react-native-async-storage/async-storage"
import useTheme from "./useTheme"
import {
  allowsNotifications,
  requestNotificationsPermission,
} from "../utils/notifications"
import { NOTIFICATIONS_LAST_ASKED } from "../utils/constants"
import NotificationsBellIcon from "../icons/NotificationsBellIcon"
import {
  BottomSheetHeading,
  BottomSheetText,
  useBottomSheet,
} from "../providers/BottomSheetProvider"
import Button from "../components/Button"

const ONE_DAY = 60 * 60 * 24 * 1000

const useNotificationPermission = () => {
  const { colors } = useTheme()
  const { showBottomSheet, hideBottomSheet } = useBottomSheet()

  const handleAllow = useCallback(async () => {
    await requestNotificationsPermission()
    hideBottomSheet()
  }, [hideBottomSheet])

  useEffect(() => {
    ;(async () => {
      // Wait 5 seconds before asking
      await new Promise((r) => {
        setTimeout(r, 5000)
      })

      const { granted, canAskAgain } = await allowsNotifications()

      if (granted || !canAskAgain) {
        return
      }

      const lastAsked = await AsyncStorage.getItem(NOTIFICATIONS_LAST_ASKED)

      if (Date.now() - Number(lastAsked) > ONE_DAY) {
        // Set new last asked date and show prompt
        await AsyncStorage.setItem(
          NOTIFICATIONS_LAST_ASKED,
          Date.now().toString()
        )

        showBottomSheet({
          content: (
            <>
              <NotificationsBellIcon
                height={80}
                width={80}
                color={colors.slate[300]}
              />
              <BottomSheetHeading className="mt-3">
                Don’t miss these alerts
              </BottomSheetHeading>
              <BottomSheetText className="mt-2">
                Enable push notifications so you can get important updates about
                your wallet.
              </BottomSheetText>
            </>
          ),
          buttons: [
            <Button type="secondary" onPress={hideBottomSheet}>
              Dismiss
            </Button>,
            <Button onPress={handleAllow}>Enable</Button>,
          ],
        })
      }
    })()
  }, [showBottomSheet, hideBottomSheet, handleAllow, colors])
}

export default useNotificationPermission
