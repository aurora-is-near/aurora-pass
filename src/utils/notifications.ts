import * as Notifications from "expo-notifications"
import { featureFlags } from "../feature-flags";

export const allowsNotifications = async (): Promise<{
  granted: boolean,
  canAskAgain: boolean
}> => {
  if (!featureFlags.getAsBoolean('notifications_enabled')) {
    return { granted: false, canAskAgain: false };
  }

  const settings = await Notifications.getPermissionsAsync()

  return {
    granted:
      settings.granted ||
      settings.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL,
    canAskAgain: settings.canAskAgain,
  }
}

export const requestNotificationsPermission = async () => {
  if (!featureFlags.getAsBoolean('notifications_enabled')) {
    return false;
  }

  await Notifications.requestPermissionsAsync({
    ios: {
      allowAlert: true,
      allowBadge: true,
      allowSound: true,
      allowAnnouncements: true,
    },
  })
}
