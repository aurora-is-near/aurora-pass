import { useEffect, useState } from "react"
import { Text, View } from "react-native"
import { Gesture, GestureDetector } from "react-native-gesture-handler"
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated"
import ArrowRightIcon from "../assets/icons/ArrowRightIcon"
import { COLORS, FONTS, FONTWEIGHTS } from "../constants/theme"
import Spinner from "./Spinner"
import usePrevious from "../hooks/usePrevious"

export const SLIDER_WIDTH = 300
export const BUTTON_WIDTH = 64

const SwipeConfirm = ({
  prompt,
  onComplete,
}: {
  prompt: string
  onComplete: () => Promise<void>
}) => {
  const [swiped, setSwiped] = useState(false)
  const prevSwiped = usePrevious(swiped)
  const position = useSharedValue(0)

  const gesture = Gesture.Pan()
    .runOnJS(true)
    .onUpdate((e) => {
      position.value = e.translationX
    })
    .onEnd(() => {
      if (position.value > SLIDER_WIDTH - BUTTON_WIDTH) {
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
          if (error.message?.includes("Authentication needed")) {
            // TODO reset the swipe when user didn't authenticate.
          }
        }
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
        backgroundColor: swiped ? COLORS.green.auroraDark : COLORS.gray.mid,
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
                ...FONTS.xl,
                fontWeight: FONTWEIGHTS.normal,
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
                  backgroundColor: COLORS.green.auroraDark,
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
                <ArrowRightIcon
                  color={COLORS.white}
                  style={{
                    height: 20,
                    width: 20,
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
