import Svg, { Path } from "react-native-svg"
import Animated, {
  Easing,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated"

const Spinner = ({
  color,
  sizeClassName = "size-5",
}: {
  color: string
  sizeClassName?: string
}) => {
  const style = useAnimatedStyle(() => {
    return {
      transform: [
        {
          rotate: withRepeat(
            withSequence(
              withTiming(`${360}deg`, {
                duration: 0,
              }),
              withTiming(`${0}deg`, { duration: 1000, easing: Easing.linear })
            ),
            -1,
            false
          ),
        },
      ],
    }
  })

  return (
    <Animated.View style={style} className={sizeClassName}>
      <Svg
        viewBox="0 0 22 22"
        style={{
          height: "100%",
          width: "100%",
        }}
      >
        <Path
          d="M1 11c0 5.523 4.477 10 10 10s10-4.477 10-10S16.523 1 11 1"
          stroke={color}
          strokeWidth="2"
          fill="none"
          fillRule="evenodd"
        />
      </Svg>
    </Animated.View>
  )
}

export default Spinner
