import "@walletconnect/react-native-compat"
import "react-native-get-random-values"
import "@ethersproject/shims"
import { SessionTypes, SignClientTypes } from "@walletconnect/types"
import { NavigationContainer } from "@react-navigation/native"
import { createNativeStackNavigator } from "@react-navigation/native-stack"
import { useState } from "react"
import { UseWalletConnectProvider } from "./hooks/useWalletConnect"
import { navigationRef } from "./utils/RootNavigation"
import { AuthContext } from "./hooks/useAuth"
import Wallet from "./screens/Wallet"
import WalletConnect from "./screens/WalletConnect"
import Proposal from "./screens/Proposal"
import Request from "./screens/Request"
import Welcome from "./components/Welcome"

export type RootStackParamList = {
  Welcome: undefined
  Wallet: undefined
  WalletConnect: undefined
  Proposal: { proposal: SignClientTypes.EventArguments["session_proposal"] }
  Request: {
    requestEvent: SignClientTypes.EventArguments["session_request"]
    requestSession: SessionTypes.Struct
  }
}

const Stack = createNativeStackNavigator<RootStackParamList>()

const App = () => {
  const [authenticated, setAuthenticated] = useState(false)

  return (
    <NavigationContainer ref={navigationRef}>
      <AuthContext.Provider value={{ authenticated, setAuthenticated }}>
        <UseWalletConnectProvider>
          <Stack.Navigator>
            {authenticated ? (
              <>
                <Stack.Screen name="Wallet" component={Wallet} />
                <Stack.Screen name="WalletConnect" component={WalletConnect} />
                <Stack.Screen name="Proposal" component={Proposal} />
                <Stack.Screen name="Request" component={Request} />
              </>
            ) : (
              <>
                <Stack.Screen name="Welcome" component={Welcome} />
              </>
            )}
          </Stack.Navigator>
        </UseWalletConnectProvider>
      </AuthContext.Provider>
    </NavigationContainer>
  )
}

export default App
