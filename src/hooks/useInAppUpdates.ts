import { useCallback } from "react"
import InAppUpdates, {
  IAUInstallStatus,
  IAUUpdateKind,
  StartUpdateOptions,
  StatusUpdateEvent,
} from "sp-react-native-in-app-updates"
import Constants from "expo-constants"
import { Alert, Platform } from "react-native"
import Toast from "react-native-toast-message"
import { LAST_PROMPTED_APP_VERSION } from "../utils/constants"
import { isAndroidSimulator } from "../utils/isAndroidSimulator"
import { KeyValueStorage } from "../key-value-storage"

const inAppUpdates = new InAppUpdates(false)
const curVersion = Constants.expoConfig?.version

const statusUpdateListener = (downloadStatus: StatusUpdateEvent) => {
  if (downloadStatus.status === IAUInstallStatus.DOWNLOADING) {
    Toast.show({
      type: "success",
      text1: "Downloading update...",
    })
  }

  if (downloadStatus.status === IAUInstallStatus.DOWNLOADED) {
    inAppUpdates.installUpdate()
    inAppUpdates.removeStatusUpdateListener(statusUpdateListener)
  }
}

export const useInAppUpdates = () => {
  const checkForUpdates = useCallback(async () => {
    if (isAndroidSimulator()) {
      Alert.alert(
        "Play Store Unavailable",
        "In-app updates are not supported on Android simulators."
      )

      return
    }

    return inAppUpdates.checkNeedsUpdate({ curVersion })
  }, [])

  const startUpdate = useCallback(async () => {
    let updateOptions: StartUpdateOptions = {}

    if (Platform.OS === "android") {
      updateOptions = {
        updateType: IAUUpdateKind.FLEXIBLE,
      }

      inAppUpdates.addStatusUpdateListener(statusUpdateListener)
    }

    await inAppUpdates.startUpdate(updateOptions)
  }, [])

  /**
   * Prompt the user to update their app version.
   *
   * This will only prompt the user if they have not already been prompted for
   * the version currently in the store.
   */
  const promptToUpdate = useCallback(async () => {
    if (isAndroidSimulator()) {
      return
    }

    const [result, lastPromptedAppVersion] = await Promise.all([
      checkForUpdates(),
      KeyValueStorage.getItem(LAST_PROMPTED_APP_VERSION),
    ])

    if (!result?.shouldUpdate || !result.storeVersion) {
      return
    }

    if (result.storeVersion === lastPromptedAppVersion) {
      return
    }

    KeyValueStorage.setItem(LAST_PROMPTED_APP_VERSION, result.storeVersion)
    await startUpdate()
  }, [checkForUpdates, startUpdate])

  return { checkForUpdates, startUpdate, promptToUpdate }
}
