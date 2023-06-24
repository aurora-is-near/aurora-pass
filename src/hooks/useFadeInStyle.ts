import { useEffect } from "react"
import {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated"

export const useFadeInStyle = (active: boolean, duration = 300) => {
  const opacity = useSharedValue(0)
  const style = useAnimatedStyle(() => ({ opacity: opacity.value }), [])

  useEffect(() => {
    opacity.value = withTiming(active ? 1 : 0, {
      duration,
      easing: Easing.ease,
    })
  }, [active, duration, opacity])

  return style
}
