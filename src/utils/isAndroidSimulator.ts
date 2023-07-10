import { Platform } from "react-native"
import * as Device from "expo-device"

export const isAndroidSimulator = () =>
  __DEV__ && Platform.OS === "android" && !Device.isDevice
