import { createNativeStackNavigator } from "@react-navigation/native-stack"
import { useCallback, useEffect, useMemo, useState } from "react"
import * as LocalAuthentication from "expo-local-authentication"
import WalletCreated from "../screens/WalletCreated"
import ImportWallet from "../screens/ImportWallet"
import CreateWallet from "../screens/CreateWallet"
import UnsecuredDevice from "../screens/UnsecuredDevice"
import ScreenHeader from "../components/ScreenHeader"
import WalletImported from "../screens/WalletImported"
import { Loader } from "../components/Loader"

export type WalletCreationStackParamList = {
  UnsecuredDevice: undefined
  CreateWallet: undefined
  ImportWallet: undefined
  WalletCreated: undefined
  WalletImported: undefined
}

const Stack = createNativeStackNavigator<WalletCreationStackParamList>()

export const WalletCreationStack = () => {
  const [isUnsecureDevice, setIsUnsecureDevice] = useState(false)
  const [wasBootstrapped, setWasBootstrapped] = useState(false)

  const bootstrap = useCallback(async () => {
    const securityLevel = await LocalAuthentication.getEnrolledLevelAsync()

    setWasBootstrapped(true)
    setIsUnsecureDevice(
      securityLevel === LocalAuthentication.SecurityLevel.NONE
    )
  }, [])

  useEffect(() => {
    void bootstrap()
  }, [bootstrap])

  const initialRouteName = useMemo(() => {
    if (isUnsecureDevice) {
      return "UnsecuredDevice"
    }

    return "CreateWallet"
  }, [isUnsecureDevice])

  if (!wasBootstrapped) {
    return <Loader />
  }

  return (
    <Stack.Navigator initialRouteName={initialRouteName}>
      <Stack.Screen name="UnsecuredDevice" component={UnsecuredDevice} />
      <Stack.Screen
        name="CreateWallet"
        component={CreateWallet}
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="ImportWallet"
        component={ImportWallet}
        options={{
          header: ScreenHeader,
          title: "Import wallet",
        }}
      />
      <Stack.Screen
        name="WalletCreated"
        component={WalletCreated}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="WalletImported"
        component={WalletImported}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  )
}
