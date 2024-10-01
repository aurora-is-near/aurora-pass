import { createNativeStackNavigator } from "@react-navigation/native-stack"
import ReceiveIntro from "../screens/receive/ReceiveIntro"
import ReceiveAssets from "../screens/receive/ReceiveAssets"
import { ReceiveStackParamList } from "../types/navigation"

const Stack = createNativeStackNavigator<ReceiveStackParamList>()

export const ReceiveStack = () => (
  <Stack.Navigator
    screenOptions={{
      headerShown: false,
    }}
  >
    <Stack.Screen name="ReceiveIntro" component={ReceiveIntro} />
    <Stack.Screen name="ReceiveAssets" component={ReceiveAssets} />
  </Stack.Navigator>
)
