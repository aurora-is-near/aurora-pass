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
    alignItems: "center",
    backgroundColor: "#212F3F",
    bottom: 0,
    justifyContent: "center",
    left: 0,
    position: "absolute",
    right: 0,
    top: 0,
  },
  image: {
    height: 300,
    width: 300,
  },
})
