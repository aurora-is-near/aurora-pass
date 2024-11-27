import { type ReactNode, useCallback, useState } from "react"
import { Pressable, Text, View } from "react-native"
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated"
import { Collapsible } from "./Collapsible"
import { ANIMATION_DURATION_MEDIUM } from "../utils/constants"
import XIcon from "../icons/XIcon"
import useTheme from "../hooks/useTheme"

type DismissibleBannerProps = {
  title: string
  children: ReactNode
  testID?: string
  onClose?: () => void
}

export const DismissibleBanner = ({
  title,
  children,
  testID,
  onClose,
}: DismissibleBannerProps) => {
  const opacity = useSharedValue(1)
  const { colors } = useTheme()
  const [isCollapsed, setIsCollapsed] = useState(false)

  const onDismissPress = useCallback(() => {
    onClose?.()
    opacity.value = withTiming(
      0,
      {
        duration: ANIMATION_DURATION_MEDIUM,
      },
      () => {
        runOnJS(setIsCollapsed)(true)
      }
    )
  }, [opacity, onClose])

  const style = useAnimatedStyle(
    () => ({
      opacity: isCollapsed ? 0 : opacity.value,
    }),
    [opacity]
  )

  return (
    <Collapsible collapsed={isCollapsed}>
      <Animated.View
        className="relative p-4 bg-orange-100 border border-orange-200 rounded-xl"
        testID={testID}
        style={style}
      >
        <View className="flex-row justify-between">
          <Text className="text-sm leading-5 font-sans-medium text-slate-900">
            {title}
          </Text>
          <Pressable
            onPress={onDismissPress}
            accessibilityLabel="Dismiss banner"
            hitSlop={28}
          >
            <XIcon color={colors.slate[900]} size={12} />
          </Pressable>
        </View>
        {children}
      </Animated.View>
    </Collapsible>
  )
}
