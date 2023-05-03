import type { FC } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import Animated, { Keyframe } from 'react-native-reanimated';

const AnimatedView = Animated.createAnimatedComponent(View);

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
  });

  return (
    <AnimatedView
      style={styles.container}
      exiting={keyframe.duration(200)}>
      <View pointerEvents="none">
        <Image
          style={styles.image}
          source={require('../../../assets/splash.png')}
          fadeDuration={0}
        />
      </View>
    </AnimatedView>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#212F3F',
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
  }
})
