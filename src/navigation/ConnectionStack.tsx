import { createNativeStackNavigator } from "@react-navigation/native-stack"
import WalletConnect from "../screens/WalletConnect"
import Proposal from "../screens/Proposal"
import { ConnectionStackParamList } from "../types/navigation"

const Stack = createNativeStackNavigator<ConnectionStackParamList>()

export const ConnectionStack = () => (
  <Stack.Navigator
    screenOptions={{
      headerShown: false,
    }}
  >
    <Stack.Screen
      name="WalletConnect"
      component={WalletConnect}
      options={{
        presentation: "modal",
      }}
    />
    <Stack.Screen
      name="Proposal"
      component={Proposal}
      options={{
        presentation: "card",
      }}
    />
  </Stack.Navigator>
)
