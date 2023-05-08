import { createNavigationContainerRef } from '@react-navigation/native';
import {
  ConnectionStackParamList,
  MnemonicStackParamList,
  RootStackParamList,
} from '../components/Screens';

export const navigationRef = createNavigationContainerRef<any>();

export const navigate = (
  name:
    | keyof RootStackParamList
    | keyof MnemonicStackParamList
    | keyof ConnectionStackParamList,
  params?: any,
) =>
  navigationRef.isReady() ? navigationRef.navigate(name, params) : undefined;
