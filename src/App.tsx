import 'react-native-url-polyfill/auto';
import '@walletconnect/react-native-compat';
import 'react-native-get-random-values';
import '@ethersproject/shims';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as Notifications from 'expo-notifications';
import * as LocalAuthentication from 'expo-local-authentication';
import {
  focusManager,
  onlineManager,
  QueryClient,
  QueryClientProvider,
} from 'react-query';
import NetInfo from '@react-native-community/netinfo';
import { AppState, AppStateStatus, Platform } from 'react-native';
import { useEffect, useRef } from 'react';
import { StatusBar } from 'expo-status-bar';
import useStateRef from './hooks/useStateRef';
import { UseBalancesProvider } from './hooks/useBalances';
import { UseWalletProvider } from './hooks/useWallet';
import { UseAuthProvider } from './hooks/useAuth';
import Screens from './components/Screens';
import { navigationRef } from './utils/RootNavigation';
import { UseWalletConnectProvider } from './hooks/useWalletConnect';
import { SplashScreen } from './components/splash/SplashScreen';

const queryClient = new QueryClient();

onlineManager.setEventListener((setOnline) => {
  return NetInfo.addEventListener((state) => {
    setOnline(state.isConnected ?? false);
  });
});

const onAppStateChange = (status: AppStateStatus) => {
  if (Platform.OS !== 'web') {
    focusManager.setFocused(status === 'active');
  }
};

Notifications.setNotificationHandler({
  handleNotification: async () => {
    return {
      shouldShowAlert: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    };
  },
  handleSuccess: () => console.log('success'),
  handleError: () => console.log('error'),
});

const App = () => {
  const appState = useRef(AppState.currentState);
  const [unlocked, setUnlocked, unlockedRef] = useStateRef(false);

  const unlock = async () => {
    if (unlockedRef.current) {
      return;
    }

    let success;

    setUnlocked(true);

    try {
      ({ success } = await LocalAuthentication.authenticateAsync());
    } catch (err) {
      console.error(err);

      // Local authentication doesn't seem to work on the Android simulator, so
      // for now carry on anyway if in dev mode.
      if (__DEV__) {
        setUnlocked(true);
      }
    }

    if (success) {
      setUnlocked(true);
    }
  };

  useEffect(() => {
    const subscription = AppState.addEventListener('change', onAppStateChange);

    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (unlockedRef.current) {
      return;
    }

    unlock();
  }, []);

  useEffect(() => {
    const subscription = AppState.addEventListener(
      'change',
      async (nextAppState) => {
        if (nextAppState === 'background') {
          // Lock the app when it goes to the background
          setUnlocked(false);
        }

        if (
          appState.current.match(/inactive|background/) &&
          nextAppState === 'active' &&
          !unlockedRef.current
        ) {
          await unlock();
        }

        appState.current = nextAppState;
      },
    );

    return () => subscription.remove();
  }, []);

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <UseAuthProvider>
          <UseWalletProvider>
            <UseBalancesProvider>
              <UseWalletConnectProvider unlocked={unlocked}>
                <SplashScreen hide={unlocked}>
                  {/* eslint-disable-next-line react/style-prop-object */}
                  <StatusBar hidden={!unlocked} style="dark" />
                  <NavigationContainer ref={navigationRef}>
                    <Screens />
                  </NavigationContainer>
                </SplashScreen>
              </UseWalletConnectProvider>
            </UseBalancesProvider>
          </UseWalletProvider>
        </UseAuthProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
};

export default App;
