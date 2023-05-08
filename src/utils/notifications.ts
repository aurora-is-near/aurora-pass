import * as Notifications from 'expo-notifications';

export const allowsNotifications = async () => {
  const settings = await Notifications.getPermissionsAsync();

  return {
    granted:
      settings.granted ||
      settings.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL,
    canAskAgain: settings.canAskAgain,
  };
};

export const requestNotificationsPermission = async () => {
  await Notifications.requestPermissionsAsync({
    ios: {
      allowAlert: true,
      allowBadge: true,
      allowSound: true,
      allowAnnouncements: true,
    },
  });
};
