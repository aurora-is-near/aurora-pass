import { Platform } from "react-native"
import ExpoPreviousAppSwitcher from "./src/ExpoPreviousAppSwitcherModule"

export async function switchBack(
  title?: string,
  message?: string
): Promise<void> {
  if (Platform.OS === "ios") {
    return ExpoPreviousAppSwitcher.switchBack(title, message)
  }

  return ExpoPreviousAppSwitcher.switchBack()
}
