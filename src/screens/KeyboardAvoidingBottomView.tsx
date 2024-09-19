import { Keyboard } from "react-native"
import { ReactNode, useEffect } from "react"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import Animated, {
  Easing,
  useSharedValue,
  withTiming,
} from "react-native-reanimated"

const KeyboardAvoidingBottomView = ({ children }: { children: ReactNode }) => {
  const animatedBottom = useSharedValue(0)
  const { bottom } = useSafeAreaInsets()

  useEffect(() => {
    const hideListener = Keyboard.addListener("keyboardWillHide", (e) => {
      animatedBottom.value = withTiming(0, {
        duration: e.duration,
        easing: Easing.bezier(0.17, 0.59, 0.4, 0.77),
      })
    })
    const showListener = Keyboard.addListener("keyboardWillShow", (e) => {
      animatedBottom.value = withTiming(e.endCoordinates.height - bottom, {
        duration: e.duration,
        easing: Easing.bezier(0.17, 0.59, 0.4, 0.77),
      })
    })

    return () => {
      hideListener.remove()
      showListener.remove()
    }
  }, [bottom, animatedBottom])

  return (
    <Animated.View
      className="absolute inset-x-0 bottom-0"
      style={{
        bottom: animatedBottom,
      }}
    >
      {children}
    </Animated.View>
  )
}

export default KeyboardAvoidingBottomView
