import { useEffect, useState } from "react"
import { Text, View } from "react-native"
import { Gesture, GestureDetector } from "react-native-gesture-handler"
import * as LocalAuthentication from "expo-local-authentication"
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated"
import ArrowRight from "../assets/icons/ArrowRight"
import { COLORS, FONTS } from "../constants/theme"
import Spinner from "./Spinner"
import usePrevious from "../hooks/usePrevious"

const SLIDER_WIDTH = 300
const BUTTON_WIDTH = 64

const SwipeConfirm = ({
  prompt,
  onComplete,
}: {
  prompt: string
  onComplete: () => Promise<void>
}) => {
  const [swiped, setSwiped] = useState(false)
  const position = useSharedValue(0)

  const prevSwiped = usePrevious(swiped)

  const gesture = Gesture.Pan()
    .runOnJS(true)
    .onUpdate((e) => {
      position.value = e.translationX
    })
    .onEnd(async () => {
      if (position.value > SLIDER_WIDTH - BUTTON_WIDTH) {
        setSwiped(true)
      } else {
        position.value = withTiming(0)
      }
    })

  useEffect(() => {
    if (!prevSwiped && swiped) {
      ;(async () => {
        const { success } = await LocalAuthentication.authenticateAsync()
        if (success) onComplete()
      })()
    }
  }, [swiped])

  const animatedStyle = useAnimatedStyle(() => {
    return {
      width: Math.min(
        Math.max(BUTTON_WIDTH + position.value, BUTTON_WIDTH),
        300
      ),
    }
  })

  return (
    <View
      style={{
        width: SLIDER_WIDTH,
        height: BUTTON_WIDTH,
        borderRadius: 9999,
        backgroundColor: swiped ? COLORS.green.aurora : COLORS.gray.mid,
        position: "relative",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {swiped ? (
        <Spinner color={COLORS.white} />
      ) : (
        <>
          <View>
            <Text
              style={{
                ...FONTS.lg,
                fontWeight: "400",
              }}
            >
              {prompt}
            </Text>
          </View>
          <GestureDetector gesture={gesture}>
            <Animated.View
              style={[
                {
                  position: "absolute",
                  left: 0,
                  width: BUTTON_WIDTH,
                  height: BUTTON_WIDTH,
                  backgroundColor: COLORS.green.aurora,
                  borderRadius: 9999,
                  alignItems: "flex-end",
                },
                animatedStyle,
              ]}
            >
              <View
                style={{
                  width: BUTTON_WIDTH,
                  height: BUTTON_WIDTH,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <ArrowRight
                  style={{
                    height: 20,
                    width: 20,
                    stroke: COLORS.white,
                  }}
                />
              </View>
            </Animated.View>
          </GestureDetector>
        </>
      )}
    </View>
  )
}

export default SwipeConfirm
