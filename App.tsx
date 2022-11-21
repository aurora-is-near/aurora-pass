import "@walletconnect/react-native-compat"
import "react-native-get-random-values"
import "@ethersproject/shims"
import { SessionTypes, SignClientTypes } from "@walletconnect/types"
import { NavigationContainer } from "@react-navigation/native"
import { createNativeStackNavigator } from "@react-navigation/native-stack"
import { useEffect, useState } from "react"
import { UseWalletConnectProvider } from "./hooks/useWalletConnect"
import { navigationRef } from "./utils/RootNavigation"
import { AuthContext } from "./hooks/useAuth"
import Wallet from "./screens/Wallet"
import WalletConnect from "./screens/WalletConnect"
import Proposal from "./screens/Proposal"
import Request from "./screens/Request"
import Welcome from "./components/Welcome"
import SignClient from "@walletconnect/sign-client"
import { ClientContext } from "./hooks/useClient"
import { WALLETCONNECT_PROJECT_ID } from "@env"
import useEventsManager from "./hooks/useEventsManager"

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
  const [client, setClient] = useState<SignClient>()
  useEventsManager(client)

  useEffect(() => {
    ;(async () => {
      const client = await SignClient.init({
        // logger: "debug",
        projectId: WALLETCONNECT_PROJECT_ID,
        relayUrl: "wss://relay.walletconnect.com",
        metadata: {
          name: "Test Wallet",
          description: "Test Wallet",
          url: "#",
          icons: ["https://walletconnect.com/walletconnect-logo.png"],
        },
      })

      setClient(client)
    })()
  }, [])

  return (
    <NavigationContainer ref={navigationRef}>
      <AuthContext.Provider value={{ authenticated, setAuthenticated }}>
        <ClientContext.Provider value={{ client }}>
          <UseWalletConnectProvider>
            <Stack.Navigator>
              {authenticated ? (
                <>
                  <Stack.Screen name="Wallet" component={Wallet} />
                  <Stack.Screen
                    name="WalletConnect"
                    component={WalletConnect}
                  />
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
        </ClientContext.Provider>
      </AuthContext.Provider>
    </NavigationContainer>
  )
}

export default App
