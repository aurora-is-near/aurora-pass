import { createNativeStackNavigator } from "@react-navigation/native-stack"
import { useCallback, useEffect, useMemo, useState } from "react"
import AsyncStorage from "@react-native-async-storage/async-storage"
import Login from "../screens/Login"
import EmailSent from "../screens/EmailSent"
import Welcome from "../screens/Welcome"
import { WELCOME_SHOWN } from "../utils/constants"
import { Loader } from "../components/Loader"

export type OnboardingStackParamList = {
  Welcome: undefined
  Login?: { authErrorMessage?: string }
  EmailSent: { email: string }
}

const Stack = createNativeStackNavigator<OnboardingStackParamList>()

export const OnboardingStack = () => {
  const [welcomeShown, setWelcomeShown] = useState(false)
  const [wasBootstrapped, setWasBootstrapped] = useState(false)

  const bootstrap = useCallback(async () => {
    const welcomeShownJson = await AsyncStorage.getItem(WELCOME_SHOWN)

    setWelcomeShown(JSON.parse(welcomeShownJson ?? "false"))
    setWasBootstrapped(true)
  }, [])

  useEffect(() => {
    void bootstrap()
  }, [bootstrap])

  const initialRouteName = useMemo(() => {
    if (!welcomeShown) {
      return "Welcome"
    }

    return "Login"
  }, [welcomeShown])

  if (!wasBootstrapped) {
    return <Loader />
  }

  return (
    <Stack.Navigator
      screenOptions={{ headerShown: false }}
      initialRouteName={initialRouteName}
    >
      <Stack.Screen name="Welcome" component={Welcome} />
      <Stack.Screen name="Login" component={Login} />
      <Stack.Screen name="EmailSent" component={EmailSent} />
    </Stack.Navigator>
  )
}
