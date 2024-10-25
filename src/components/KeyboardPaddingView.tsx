import { useKeyboardHandler } from "react-native-keyboard-controller"
import Animated, {
  useAnimatedStyle,
  useSharedValue,
} from "react-native-reanimated"
import { useSafeAreaInsets } from "react-native-safe-area-context"

const KeyboardPaddingView = () => {
  const safeAreaInsets = useSafeAreaInsets()
  const height = useSharedValue(0)

  useKeyboardHandler(
    {
      onMove: (e) => {
        "worklet"

        height.value = e.height
      },
    },
    []
  )

  const paddingViewStyles = useAnimatedStyle(() => {
    return {
      height: Math.max(0, height.value - safeAreaInsets.bottom),
    }
  })

  return <Animated.View style={paddingViewStyles} className="flex-shrink" />
}

export default KeyboardPaddingView
