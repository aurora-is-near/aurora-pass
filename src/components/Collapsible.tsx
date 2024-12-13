import { type PropsWithChildren, useCallback, useEffect, useState } from "react"
import { type LayoutChangeEvent, View, type ViewStyle } from "react-native"
import Animated, {
  Easing,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated"
import clsx from "clsx"
import { ANIMATION_DURATION_MEDIUM } from "../utils/constants"

type CollapsibleProps = PropsWithChildren<{
  collapsed: boolean
  style?: ViewStyle
  className?: string
  testID?: string
  collapsedHeight?: number
  renderChildrenCollapsed?: boolean
  onAnimationComplete?: (isCollapsed: boolean) => void
}>

const ANIMATION_CONFIG = {
  duration: ANIMATION_DURATION_MEDIUM,
  easing: Easing.bezier(0.4, 0.0, 0.2, 1),
}

export const Collapsible = ({
  collapsed,
  children,
  style,
  className,
  testID,
  collapsedHeight,
  renderChildrenCollapsed = true,
  onAnimationComplete,
}: CollapsibleProps) => {
  const sharedValue = useSharedValue(0)
  const [bodySectionHeight, setBodySectionHeight] = useState<null | number>(
    null
  )

  const [showChildren, setShowChildren] = useState(true)
  const initialHeight = collapsedHeight ?? 0

  const bodyHeight = useAnimatedStyle(() => ({
    height: interpolate(
      sharedValue.value,
      [initialHeight, 1],
      [initialHeight, bodySectionHeight ?? initialHeight]
    ),
  }))

  const onAnimationEnd = useCallback(
    (didFinish?: boolean) => {
      "worklet"

      if (!didFinish) {
        return
      }

      if (collapsed && !renderChildrenCollapsed) {
        runOnJS(setShowChildren)(false)
      }

      onAnimationComplete?.(collapsed)
    },
    [collapsed, onAnimationComplete, renderChildrenCollapsed]
  )

  const toggleCollapsed = useCallback(
    (isCollapsed: CollapsibleProps["collapsed"]) => {
      const nextValue = isCollapsed ? initialHeight : 1

      if (!isCollapsed && !showChildren) {
        setShowChildren(true)
      }

      sharedValue.value = withTiming(
        nextValue,
        ANIMATION_CONFIG,
        onAnimationEnd
      )
    },
    [initialHeight, showChildren, sharedValue, onAnimationEnd]
  )

  const handleLayout = useCallback(
    (event: LayoutChangeEvent) => {
      if (bodySectionHeight !== null) {
        return
      }

      setBodySectionHeight(event.nativeEvent.layout.height)
    },
    [bodySectionHeight]
  )

  useEffect(() => {
    toggleCollapsed(collapsed)
  }, [collapsed, toggleCollapsed])

  return (
    <Animated.View
      testID={testID}
      className={clsx("overflow-hidden", className)}
      style={bodyHeight}
    >
      <View
        className="absolute left-0 top-0 right-0"
        style={style}
        onLayout={handleLayout}
      >
        {showChildren && children}
      </View>
    </Animated.View>
  )
}
