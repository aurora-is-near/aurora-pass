import { useEffect, useState } from "react"
import { Platform, StyleSheet, Text, View } from "react-native"
import { Gesture, GestureDetector } from "react-native-gesture-handler"
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated"
import ArrowRightIcon from "../icons/ArrowRightIcon"
import { COLORS, FONTS } from "../constants/theme"
import Spinner from "./Spinner"
import usePrevious from "../hooks/usePrevious"
import Button from "./Button"
import { logger } from "../logger"

type SwipeConfirmProps = {
  disabled?: boolean
  prompt: string
  onComplete: () => Promise<void>
}

export const BUTTON_WIDTH = 64

const SwipeConfirm = ({ disabled, prompt, onComplete }: SwipeConfirmProps) => {
  const [width, setWidth] = useState(0)
  const [loading, setLoading] = useState(false)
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
        }
      })()
    }
  }, [onComplete, position, prevSwiped, swiped])

  const animatedStyle = useAnimatedStyle(() => ({
    width: Math.min(
      Math.max(BUTTON_WIDTH + position.value, BUTTON_WIDTH),
      width
    ),
  }))

  const handleButtonClick = async () => {
    setLoading(true)

    try {
      await onComplete()
    } catch (error: any) {
      logger.error(error)
    }

    setLoading(false)
  }

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: swiped ? COLORS.auroraDark : COLORS.gray[300],
        },
        disabled && Platform.OS === "ios" && { opacity: 0.5 },
      ]}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
    >
      {swiped ? (
        <Spinner color={COLORS.white} />
      ) : (
        <>
          {/* The swipe gesture doesn't seem to work on Android. For now show a button instead. */}
          {Platform.OS === "android" ? (
            <Button
              onPress={handleButtonClick}
              loading={loading}
              disabled={disabled || loading}
            >
              Send transaction
            </Button>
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
        </>
      )}
    </View>
  )
}

export default SwipeConfirm

const styles = StyleSheet.create({
  circle: {
    alignItems: "flex-end",
    backgroundColor: COLORS.auroraDark,
    borderRadius: 9999,
    height: BUTTON_WIDTH,
    left: 0,
    position: "absolute",
    width: BUTTON_WIDTH,
  },
  container: {
    alignItems: "center",
    borderRadius: 9999,
    height: BUTTON_WIDTH,
    justifyContent: "center",
    position: "relative",
    width: "100%",
  },
  icon: {
    height: 20,
    width: 20,
  },
  iconContainer: {
    alignItems: "center",
    height: BUTTON_WIDTH,
    justifyContent: "center",
    width: BUTTON_WIDTH,
  },
})
