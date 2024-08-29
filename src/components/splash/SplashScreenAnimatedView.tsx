import Animated, { Keyframe } from "react-native-reanimated"
import AuroraTriangleGradient from "../../icons/AuroraTriangleGradient"

const SplashScreenAnimatedView = () => {
  const keyframe = new Keyframe({
    0: {
      opacity: 1,
    },
    100: {
      opacity: 0,
    },
  })

  return (
    <Animated.View
      className="absolute top-0 bottom-0 left-0 right-0 z-10 items-center justify-center bg-slate-800"
      exiting={keyframe.duration(200)}
    >
      <AuroraTriangleGradient height={40} width={40} />
    </Animated.View>
  )
}

export default SplashScreenAnimatedView
