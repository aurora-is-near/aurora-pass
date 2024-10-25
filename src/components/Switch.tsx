import { useCallback, useState } from "react"
import { Pressable } from "react-native"
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated"
import tw from "../utils/tw"

const AnimatedPressable = Animated.createAnimatedComponent(Pressable)

const colors = {
  slate: tw.theme.colors.slate[200],
  green: tw.theme.colors.green[600],
}
type Color = (typeof colors)[keyof typeof colors]

const ANIMATION_CONFIG = {
  duration: 200,
  easing: Easing.inOut(Easing.ease),
}

const Switch = ({
  value,
  onValueChange,
}: {
  value: boolean
  onValueChange: (newValue: boolean) => void | Promise<void>
}) => {
  // const theme = useTheme()
  const [isSwitching, setIsSwitching] = useState(false)
  const translateX = useSharedValue(value ? 20 : 0)
  const backgroundColor = useSharedValue<Color>(
    value ? colors.green : colors.slate
  )

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }))
  const animatedBackgroundStyle = useAnimatedStyle(() => ({
    backgroundColor: backgroundColor.value,
  }))

  const animateSwitch = useCallback(
    (on: boolean) => {
      translateX.value = withTiming(on ? 20 : 0, ANIMATION_CONFIG)
      backgroundColor.value = withTiming(
        on ? colors.green : colors.slate,
        ANIMATION_CONFIG
      )
    },
    [translateX, backgroundColor]
  )

  const toggleSwitch = async () => {
    const newValue = !value
    setIsSwitching(true)
    animateSwitch(newValue)

    try {
      await onValueChange(newValue)
    } catch (error) {
      animateSwitch(value)
    }

    setIsSwitching(false)
  }

  return (
    <AnimatedPressable
      onPress={toggleSwitch}
      style={animatedBackgroundStyle}
      disabled={isSwitching}
      className="relative inline-flex flex-shrink-0 h-6 border-2 border-transparent rounded-full w-11"
      aria-label={`${value ? "Disable" : "Enable"} setting`}
    >
      <Animated.View
        aria-hidden
        pointerEvents="none"
        style={animatedStyle}
        className="inline-block w-5 h-5 bg-white rounded-full shadow-sm"
      />
    </AnimatedPressable>
  )
}

export default Switch
