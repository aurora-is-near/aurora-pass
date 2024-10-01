import { createNativeStackNavigator } from "@react-navigation/native-stack"
import Intro from "../screens/mnemonic/Intro"
import Phrase from "../screens/mnemonic/Phrase"
import Test from "../screens/mnemonic/Test"
import Complete from "../screens/mnemonic/Complete"
import { MnemonicStackParamList } from "../types/navigation"

const Stack = createNativeStackNavigator<MnemonicStackParamList>()

export const MnemonicStack = () => (
  <Stack.Navigator
    screenOptions={{
      presentation: "modal",
      headerShown: false,
    }}
  >
    <Stack.Screen name="MnemonicIntro" component={Intro} />
    <Stack.Screen
      name="MnemonicPhrase"
      component={Phrase}
      options={{
        presentation: "card",
      }}
    />
    <Stack.Screen
      name="MnemonicTest"
      component={Test}
      options={{
        presentation: "card",
      }}
    />
    <Stack.Screen
      name="MnemonicComplete"
      component={Complete}
      options={{
        presentation: "card",
      }}
    />
  </Stack.Navigator>
)
