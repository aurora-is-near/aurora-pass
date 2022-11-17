import { createNavigationContainerRef } from "@react-navigation/native"
import { NativeStackScreenProps } from "@react-navigation/native-stack"
import { RootStackParamList } from "../App"

export const navigationRef = createNavigationContainerRef<RootStackParamList>()

export const navigate = (
  name: keyof RootStackParamList,
  params?: any
  // params?: NativeStackScreenProps<
  //   RootStackParamList,
  //   typeof name
  // >["route"]["params"]
) =>
  navigationRef.isReady() ? navigationRef.navigate(name, params) : undefined
