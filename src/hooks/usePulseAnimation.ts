import { useEffect } from "react"
import {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated"

const usePulseAnimation = (isLoading: boolean) => {
  const opacity = useSharedValue(0.7)

  const animatedStyles = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }))

  useEffect(() => {
    if (isLoading) {
      opacity.value = withRepeat(
        withTiming(0.3, { duration: 500, easing: Easing.inOut(Easing.ease) }),
        -1,
        true
      )
    } else {
      opacity.value = withTiming(1, { duration: 500 })
    }
  }, [isLoading, opacity])

  return animatedStyles
}

export default usePulseAnimation
