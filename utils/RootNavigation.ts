import { createNavigationContainerRef } from "@react-navigation/native"
import { RootStackParamList } from "../components/Screens"

export const navigationRef = createNavigationContainerRef<RootStackParamList>()

export const navigate = (name: keyof RootStackParamList, params?: any) =>
  navigationRef.isReady() ? navigationRef.navigate(name, params) : undefined
