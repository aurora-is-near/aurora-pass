import { Button } from "react-native"
import { createNativeStackNavigator } from "@react-navigation/native-stack"
import { SessionTypes, SignClientTypes } from "@walletconnect/types"
import { useAuth } from "../hooks/useAuth"
import { navigationRef } from "../utils/RootNavigation"
import Wallet from "../screens/Wallet"
import WalletConnect from "../screens/WalletConnect"
import Proposal from "../screens/Proposal"
import Request from "../screens/Request"
import Login from "../screens/Login"
import WalletCreated from "../screens/WalletCreated"
import Intro from "../screens/mnemonic/Intro"
import Phrase from "../screens/mnemonic/Phrase"
import Test from "../screens/mnemonic/Test"
import Complete from "../screens/mnemonic/Complete"

export type RootStackParamList = {
  WalletCreated: undefined
  Login: undefined
  Wallet: undefined
  WalletConnect: undefined
  Mnemonic: undefined
  Connection: undefined
  Request: {
    requestEvent: SignClientTypes.EventArguments["session_request"]
    requestSession: SessionTypes.Struct
  }
}

type MnemonicStackView = {
  MnemonicIntro: undefined
  MnemonicPhrase: undefined
  MnemonicTest: undefined
  MnemonicComplete: undefined
}

export type ConnectionStackView = {
  WalletConnect: undefined
  Proposal: { proposal: SignClientTypes.EventArguments["session_proposal"] }
}

const RootStack = createNativeStackNavigator<RootStackParamList>()
const MnemonicStack = createNativeStackNavigator<MnemonicStackView>()
const ConnectionStack = createNativeStackNavigator<ConnectionStackView>()

const MnemonicStackView = () => (
  <MnemonicStack.Navigator
    screenOptions={{
      headerTitle: "Backup Phrase",
    }}
  >
    <MnemonicStack.Screen
      name="MnemonicIntro"
      component={Intro}
      options={{
        presentation: "modal",
        headerLeft: () => (
          <Button onPress={navigationRef.goBack} title="Cancel" />
        ),
      }}
    />
    <MnemonicStack.Screen
      name="MnemonicPhrase"
      component={Phrase}
      options={{
        presentation: "card",
      }}
    />
    <MnemonicStack.Screen
      name="MnemonicTest"
      component={Test}
      options={{
        presentation: "card",
      }}
    />
    <MnemonicStack.Screen
      name="MnemonicComplete"
      component={Complete}
      options={{
        presentation: "card",
        headerShown: false,
      }}
    />
  </MnemonicStack.Navigator>
)

const ConnectionStackView = () => (
  <ConnectionStack.Navigator
    screenOptions={{
      headerShown: false,
    }}
  >
    <ConnectionStack.Screen
      name="WalletConnect"
      component={WalletConnect}
      options={{
        presentation: "modal",
      }}
    />
    <ConnectionStack.Screen
      name="Proposal"
      component={Proposal}
      options={{
        presentation: "card",
      }}
    />
  </ConnectionStack.Navigator>
)

const Screens = () => {
  const { authenticated } = useAuth()

  return (
    <RootStack.Navigator>
      {authenticated ? (
        <RootStack.Group
          screenOptions={{
            headerShown: false,
          }}
        >
          <RootStack.Screen name="Wallet" component={Wallet} />
          {/* <RootStack.Screen name="Proposal" component={Proposal} /> */}
          <RootStack.Screen name="Request" component={Request} />
        </RootStack.Group>
      ) : (
        <RootStack.Screen name="Login" component={Login} />
      )}
      <RootStack.Group
        screenOptions={{ presentation: "modal", headerShown: false }}
      >
        <RootStack.Screen name="WalletCreated" component={WalletCreated} />
        {/* <RootStack.Screen name="WalletConnect" component={WalletConnect} /> */}
      </RootStack.Group>
      <RootStack.Screen
        name="Connection"
        component={ConnectionStackView}
        options={{ presentation: "modal", headerShown: false }}
      />
      <RootStack.Screen
        name="Mnemonic"
        component={MnemonicStackView}
        options={{
          presentation: "modal",
          headerShown: false,
        }}
      />
    </RootStack.Navigator>
  )
}

export default Screens
