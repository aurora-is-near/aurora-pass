import "@walletconnect/react-native-compat"
import "react-native-get-random-values"
import "@ethersproject/shims"
import { NavigationContainer } from "@react-navigation/native"
import { createNativeStackNavigator } from "@react-navigation/native-stack"
import { UseClientProvider } from "./hooks/useClient"
import Wallet from "./screens/Wallet"
import WalletConnect from "./screens/WalletConnect"
import { UseEventsProvider } from "./hooks/useEvents"
import Proposal from "./screens/Proposal"

export type RootStackParamList = {
  Wallet: undefined
  WalletConnect: undefined
  Proposal: undefined
}

const Stack = createNativeStackNavigator<RootStackParamList>()

const App = () => (
  <NavigationContainer>
    <UseClientProvider>
      <UseEventsProvider>
        <Stack.Navigator>
          <Stack.Screen name="Wallet" component={Wallet} />
          <Stack.Screen name="WalletConnect" component={WalletConnect} />
          <Stack.Screen name="Proposal" component={Proposal} />
        </Stack.Navigator>
      </UseEventsProvider>
    </UseClientProvider>
  </NavigationContainer>
)

export default App
