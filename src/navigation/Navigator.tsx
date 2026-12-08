import { createNativeStackNavigator } from "@react-navigation/native-stack"
import SignModal from "../screens/SignModal"
import SendTransaction from "../screens/SendTransaction"
import Transaction from "../screens/Transaction"
import { AuthCallback } from "../screens/AuthCallback"
import DeeplinkConnection from "../screens/DeeplinkConnection"
import TokenModal from "../screens/TokenModal"
import { OnboardingStack } from "./OnboardingStack"
import { WalletCreationStack } from "./WalletCreationStack"
import { MnemonicStack } from "./MnemonicStack"
import ReceiveAssets from "../screens/receive/ReceiveAssets"
import { ConnectionStack } from "./ConnectionStack"
import { SendStack } from "./SendStack"
import { SettingsStack } from "./SettingsStack"
import { HomeTabs } from "./HomeTabs"
import { RootStackParamList } from "../types/navigation"

const Stack = createNativeStackNavigator<RootStackParamList>()

/**
 * Treat each WalletConnect request as its own screen, so that navigating to a
 * different request never reuses (and overwrites) one that is already open.
 */
const getRequestId = ({
  params,
}: {
  params: RootStackParamList["SignModal" | "SendTransaction"]
}) => String(params.requestEvent.id)

type ScreenProps = {
  initialRouteName?: keyof RootStackParamList
}

export const Navigator = ({ initialRouteName }: ScreenProps) => (
  <Stack.Navigator
    initialRouteName={initialRouteName}
    screenOptions={{ headerShown: false }}
  >
    <Stack.Screen name="Onboarding" component={OnboardingStack} />
    <Stack.Screen name="WalletCreation" component={WalletCreationStack} />
    <Stack.Screen name="HomeTabs" component={HomeTabs} />

    <Stack.Group screenOptions={{ presentation: "modal", headerShown: false }}>
      <Stack.Screen
        name="SendTransaction"
        component={SendTransaction}
        getId={getRequestId}
      />
      <Stack.Screen name="Connection" component={ConnectionStack} />
      <Stack.Screen name="Mnemonic" component={MnemonicStack} />
      <Stack.Screen
        name="SignModal"
        component={SignModal}
        getId={getRequestId}
      />
      <Stack.Screen name="ReceiveAssets" component={ReceiveAssets} />
      <Stack.Screen name="TokenModal" component={TokenModal} />
      <Stack.Screen name="SendModal" component={SendStack} />
      <Stack.Screen name="Transaction" component={Transaction} />
      <Stack.Screen name="DeeplinkConnection" component={DeeplinkConnection} />
    </Stack.Group>

    <Stack.Screen name="Settings" component={SettingsStack} />
    <Stack.Screen
      name="AuthCallback"
      component={AuthCallback}
      options={{ animation: "none" }}
    />
  </Stack.Navigator>
)
