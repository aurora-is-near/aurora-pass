import { useEffect } from "react"
import { AppState, NativeEventSubscription, Platform } from "react-native"

export const useAppVisibilityListener = (
  onVisibilityChangeListener: (isVisible: boolean) => void
) => {
  useEffect(() => {
    // On Android it seems the `change` event is not fired when we might expect.
    // Android considers the state to be changed if, for example, an Alert
    // appears. So we use the focus and blur events instead.
    let changeSubscription: NativeEventSubscription
    let blurSubscription: NativeEventSubscription
    let focusSubscription: NativeEventSubscription

    if (Platform.OS === "ios") {
      changeSubscription = AppState.addEventListener("change", (nextState) => {
        onVisibilityChangeListener(nextState === "active")
      })
    }

    if (Platform.OS === "android") {
      blurSubscription = AppState.addEventListener("blur", () => {
        onVisibilityChangeListener(false)
      })

      focusSubscription = AppState.addEventListener("focus", () => {
        onVisibilityChangeListener(true)
      })
    }

    return () => {
      if (Platform.OS === "ios") {
        changeSubscription.remove()
      }

      if (Platform.OS === "android") {
        blurSubscription.remove()
        focusSubscription.remove()
      }
    }
  }, [onVisibilityChangeListener])
}
