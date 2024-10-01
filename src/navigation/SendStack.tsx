import { createNativeStackNavigator } from "@react-navigation/native-stack"
import SendIntro from "../screens/send/SendIntro"
import ChooseToken from "../screens/send/ChooseToken"
import ChooseChain from "../screens/send/ChooseChain"
import SendDetails from "../screens/send/SendDetails"
import SendReview from "../screens/send/SendReview"
import ReadAddress from "../screens/send/ReadAddress"
import { SendStackParamList } from "../types/navigation"

const Stack = createNativeStackNavigator<SendStackParamList>()

export const SendStack = () => (
  <Stack.Navigator
    screenOptions={{
      headerShown: false,
    }}
  >
    <Stack.Screen name="SendIntro" component={SendIntro} />
    <Stack.Screen name="ChooseToken" component={ChooseToken} />
    <Stack.Screen name="ChooseChain" component={ChooseChain} />
    <Stack.Screen name="SendDetails" component={SendDetails} />
    <Stack.Screen name="SendReview" component={SendReview} />
    <Stack.Screen
      name="ReadAddress"
      component={ReadAddress}
      options={{
        presentation: "modal",
      }}
    />
  </Stack.Navigator>
)
