import { useCallback, useEffect } from "react"
import { Text } from "react-native"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { COLORS } from "../constants/theme"
import {
  allowsNotifications,
  requestNotificationsPermission,
} from "../utils/notifications"
import { NOTIFICATIONS_LAST_ASKED } from "../utils/constants"
import NotificationsBellIcon from "../icons/NotificationsBellIcon"
import { useBottomSheet } from "../providers/BottomSheetProvider"

const ONE_DAY = 60 * 60 * 24 * 1000

const useNotificationPermission = () => {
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

      if (!granted && canAskAgain) {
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
                  color={COLORS.slate[300]}
                />
                <Text className="mt-3 text-xl leading-6 tracking-tighter text-center font-sans-bold text-slate-900">
                  Don’t miss these alerts
                </Text>
                <Text className="mt-2 text-sm text-center text-slate-500 max-w-72">
                  Enable push notifications so you can get important updates
                  about your wallet.
                </Text>
              </>
            ),
            buttons: [
              {
                text: "Dismiss",
                onPress: () => hideBottomSheet(),
                type: "secondary",
              },
              {
                text: "Enable",
                onPress: handleAllow,
              },
            ],
          })
        }
      }
    })()
  }, [showBottomSheet, hideBottomSheet, handleAllow])
}

export default useNotificationPermission
