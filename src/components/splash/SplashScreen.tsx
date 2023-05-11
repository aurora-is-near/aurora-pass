import { FC, ReactNode, useCallback, useEffect, useState } from 'react';
import * as ExpoSplashScreen from 'expo-splash-screen';
import { SplashScreenAnimatedView } from './SplashScreenAnimatedView';
import { StyleSheet, View } from 'react-native';
import { logger } from '../../logger';

type SplashScreenProps = {
  children: ReactNode;
  hide: boolean;
};

// Keep the splash screen visible while we fetch resources
void ExpoSplashScreen.preventAutoHideAsync().catch(logger.warn);

// A short delay to help prevent a flicker when the real splash screen is hidden
// and the "fake" fade out animation splash screen shown.
const SHOW_DELAY = 300;

export const SplashScreen: FC<SplashScreenProps> = ({
  children,
  hide,
}: SplashScreenProps) => {
  const [showContent, setShowContent] = useState(false);

  const show = useCallback(() => {
    setTimeout(async () => {
      await ExpoSplashScreen.hideAsync();
      setShowContent(true);
    }, SHOW_DELAY);
  }, []);

  useEffect(() => {
    if (hide) {
      void show();
    }
  }, [show, hide]);


  return (
    <View style={styles.container}>
      {showContent ? children : <SplashScreenAnimatedView />}
    </View>
  )
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
  },
})
