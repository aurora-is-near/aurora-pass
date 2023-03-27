import { useEffect, useState } from "react"
import { StyleSheet, Text, View } from "react-native"
import { Gesture, GestureDetector } from "react-native-gesture-handler"
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated"
import ArrowRightIcon from "../assets/icons/ArrowRightIcon"
import { COLORS, FONTS } from "../constants/theme"
import Spinner from "./Spinner"
import usePrevious from "../hooks/usePrevious"

export const BUTTON_WIDTH = 64

const SwipeConfirm = ({
  disabled,
  prompt,
  onComplete,
  onError,
}: {
  disabled?: boolean
  prompt: string
  onComplete: () => Promise<void>
  onError: () => void
}) => {
  const [width, setWidth] = useState(0)
  const [swiped, setSwiped] = useState(false)
  const prevSwiped = usePrevious(swiped)
  const position = useSharedValue(0)

  const gesture = Gesture.Pan()
    .runOnJS(true)
    .onUpdate((e) => {
      if (!disabled) {
        position.value = e.translationX
      }
    })
    .onEnd(() => {
      if (position.value > width - BUTTON_WIDTH) {
        setSwiped(true)
      } else {
        position.value = withTiming(0)
      }
    })

  useEffect(() => {
    if (!prevSwiped && swiped) {
      ;(async () => {
        try {
          await onComplete()
        } catch (error: any) {
          setSwiped(false)
          position.value = withTiming(0)
          onError()
          if (error.message?.includes("Authentication needed")) {
            // TODO reset the swipe when user didn't authenticate.
          }
        }
      })()
    }
  }, [swiped])

  const animatedStyle = useAnimatedStyle(() => ({
    width: Math.min(
      Math.max(BUTTON_WIDTH + position.value, BUTTON_WIDTH),
      width
    ),
  }))

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: swiped ? COLORS.green.auroraDark : COLORS.gray.mid },
        disabled && { opacity: 0.5 },
      ]}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
    >
      {swiped ? (
        <Spinner color={COLORS.white} />
      ) : (
        <>
          <View>
            <Text style={FONTS.xl}>{prompt}</Text>
          </View>
          <GestureDetector gesture={gesture}>
            <Animated.View style={[styles.circle, animatedStyle]}>
              <View style={styles.iconContainer}>
                <ArrowRightIcon color={COLORS.white} style={styles.icon} />
              </View>
            </Animated.View>
          </GestureDetector>
        </>
      )}
    </View>
  )
}

export default SwipeConfirm

const styles = StyleSheet.create({
  container: {
    width: "100%",
    height: BUTTON_WIDTH,
    borderRadius: 9999,
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
  },
  circle: {
    position: "absolute",
    left: 0,
    width: BUTTON_WIDTH,
    height: BUTTON_WIDTH,
    backgroundColor: COLORS.green.auroraDark,
    borderRadius: 9999,
    alignItems: "flex-end",
  },
  iconContainer: {
    width: BUTTON_WIDTH,
    height: BUTTON_WIDTH,
    alignItems: "center",
    justifyContent: "center",
  },
  icon: {
    height: 20,
    width: 20,
  },
})
