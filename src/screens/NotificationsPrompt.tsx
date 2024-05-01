import { useCallback, useEffect, useRef } from "react"
import { StyleSheet, Text } from "react-native"
import AsyncStorage from "@react-native-async-storage/async-storage"
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetView,
} from "@gorhom/bottom-sheet"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { COLORS } from "../constants/theme"
import {
  allowsNotifications,
  requestNotificationsPermission,
} from "../utils/notifications"
import { NOTIFICATIONS_LAST_ASKED } from "../utils/constants"
import ButtonNew from "../components/ButtonNew"
import Container from "../components/Container"
import NotificationsBellIcon from "../icons/NotificationsBellIcon"

const ONE_DAY = 60 * 60 * 24 * 1000

const NotificationsPrompt = () => {
  const { bottom } = useSafeAreaInsets()
  const bottomSheetRef = useRef<BottomSheet>(null)

  const handleExpandPress = useCallback(() => {
    bottomSheetRef.current?.expand()
  }, [])
  const handleClosePress = useCallback(() => {
    bottomSheetRef.current?.close()
  }, [])

  const handleAllow = async () => {
    await requestNotificationsPermission()
    handleClosePress()
  }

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

          handleExpandPress()
        }
      }
    })()
  }, [handleExpandPress])

  return (
    <BottomSheet
      ref={bottomSheetRef}
      index={-1}
      enableDynamicSizing
      backdropComponent={(props) => (
        <BottomSheetBackdrop
          {...props}
          appearsOnIndex={0}
          disappearsOnIndex={-1}
          opacity={0.7}
          style={[
            { backgroundColor: COLORS.slate[900] },
            StyleSheet.absoluteFillObject,
          ]}
        />
      )}
    >
      <BottomSheetView
        className="flex-none min-h-24"
        style={{
          paddingBottom: bottom,
        }}
      >
        <Container className="items-center pt-2 pb-6">
          <NotificationsBellIcon
            height={80}
            width={80}
            color={COLORS.slate[300]}
          />
          <Text className="mt-3 text-xl leading-6 tracking-tighter text-center font-sans-bold text-slate-900">
            Don’t miss these alerts
          </Text>
          <Text className="mt-2 text-sm text-center text-slate-500 max-w-72">
            Enable push notifications so you can get important updates about
            your wallet.
          </Text>
        </Container>
        <Container className="border-t border-slate-300 pt-3 gap-2.5 flex-row">
          <ButtonNew
            className="flex-1"
            type="secondary"
            onPress={() => handleClosePress()}
          >
            Dismiss
          </ButtonNew>
          <ButtonNew className="flex-1" onPress={handleAllow}>
            Enable
          </ButtonNew>
        </Container>
      </BottomSheetView>
    </BottomSheet>
  )
}

export default NotificationsPrompt
