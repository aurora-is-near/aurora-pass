import { type ReactNode, useCallback, useState } from "react"
import { Pressable, Text, View } from "react-native"
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated"
import { LinearGradient, type LinearGradientProps } from "expo-linear-gradient"
import clsx from "clsx"
import { Collapsible } from "./Collapsible"
import { ANIMATION_DURATION_MEDIUM } from "../utils/constants"
import XCircleIconSm from "../icons/XCircleIconSm"
import useTheme from "../hooks/useTheme"

type DismissibleBannerProps = {
  title: string
  children: ReactNode
  testID?: string
  onClose?: () => void
  backgroundColor?: "orange"
  label?: string
  linearGradient?: {
    colors: LinearGradientProps["colors"]
    locations?: LinearGradientProps["locations"]
  }
}

export const DismissibleBanner = ({
  title,
  children,
  testID,
  onClose,
  backgroundColor,
  label,
  linearGradient,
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

  const style = useAnimatedStyle(() => ({
    opacity: isCollapsed ? 0 : opacity.value,
  }))

  return (
    <Collapsible
      className={clsx("rounded-xl", {
        "border border-orange-200": backgroundColor === "orange",
      })}
      collapsed={isCollapsed}
    >
      <Animated.View
        className={clsx("relative z-10", {
          "bg-orange-100": backgroundColor === "orange",
        })}
        testID={testID}
        style={style}
      >
        <View className="p-4">
          {label && (
            <View className="flex flex-shrink mb-2 rounded overflow-hidden bg-black/10 self-start font-bold">
              <Text className="text-[9px] uppercase text-slate-900 px-1 py-0.5">
                {label}
              </Text>
            </View>
          )}
          <Text className="text-sm leading-5 font-sans-medium text-slate-900">
            {title}
          </Text>
          {children}
        </View>
        <Pressable
          onPress={onDismissPress}
          accessibilityLabel="Dismiss banner"
          hitSlop={20}
          className="absolute top-0 right-0 p-1.5"
        >
          <XCircleIconSm color={colors.slate[900]} size={20} />
        </Pressable>
      </Animated.View>
      {linearGradient && (
        <LinearGradient
          className="absolute top-0 right-0 left-0 bottom-0 w-full h-full"
          colors={linearGradient.colors}
          locations={linearGradient.locations}
        />
      )}
    </Collapsible>
  )
}
