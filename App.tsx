import "@walletconnect/react-native-compat"
import "react-native-get-random-values"
import "@ethersproject/shims"
import { SessionTypes, SignClientTypes } from "@walletconnect/types"
import { NavigationContainer } from "@react-navigation/native"
import { createNativeStackNavigator } from "@react-navigation/native-stack"
import { UseClientProvider } from "./hooks/useClient"
import { navigationRef } from "./utils/RootNavigation"
import Wallet from "./screens/Wallet"
import WalletConnect from "./screens/WalletConnect"
import Proposal from "./screens/Proposal"
import Request from "./screens/Request"
import Layout from "./components/Layout"

export type RootStackParamList = {
  Wallet: undefined
  WalletConnect: undefined
  Proposal: { proposal: SignClientTypes.EventArguments["session_proposal"] }
  Request: {
    requestEvent: SignClientTypes.EventArguments["session_request"]
    requestSession: SessionTypes.Struct
  }
}

const Stack = createNativeStackNavigator<RootStackParamList>()

const App = () => (
  <NavigationContainer ref={navigationRef}>
    <UseClientProvider>
      <Layout>
        <Stack.Navigator>
          <Stack.Screen name="Wallet" component={Wallet} />
          <Stack.Screen name="WalletConnect" component={WalletConnect} />
          <Stack.Screen name="Proposal" component={Proposal} />
          <Stack.Screen name="Request" component={Request} />
        </Stack.Navigator>
      </Layout>
    </UseClientProvider>
  </NavigationContainer>
)

export default App
