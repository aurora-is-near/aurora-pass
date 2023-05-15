import { FC } from "react"
import { StyleSheet, View } from "react-native"
import Animated, { Keyframe } from "react-native-reanimated"
import LottieView from "lottie-react-native"

const AnimatedView = Animated.createAnimatedComponent(View)

export const SplashScreenAnimatedView: FC = () => {
  const keyframe = new Keyframe({
    0: {
      opacity: 1,
      transform: [{ scale: 1 }],
    },
    100: {
      opacity: 0,
      transform: [{ scale: 1.1 }],
    },
  })

  return (
    <AnimatedView style={styles.container} exiting={keyframe.duration(200)}>
      <View pointerEvents="none">
        <LottieView
          autoPlay
          loop={false}
          style={styles.image}
          source={require("../../../assets/AuroraTri.json")}
        />
      </View>
    </AnimatedView>
  )
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#212F3F",
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
  },
  image: {
    width: 300,
    height: 300,
  },
})
