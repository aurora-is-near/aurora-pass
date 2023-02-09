import { Button } from "react-native"
import { createNativeStackNavigator } from "@react-navigation/native-stack"
import { SessionTypes, SignClientTypes } from "@walletconnect/types"
import { useAuth } from "../hooks/useAuth"
import { navigationRef } from "../utils/RootNavigation"
import Wallet from "../screens/Wallet"
import WalletConnect from "../screens/WalletConnect"
import Proposal from "../screens/Proposal"
import SignModal from "../screens/SignModal"
import Login from "../screens/Login"
import WalletCreated from "../screens/WalletCreated"
import Intro from "../screens/mnemonic/Intro"
import Phrase from "../screens/mnemonic/Phrase"
import Test from "../screens/mnemonic/Test"
import Complete from "../screens/mnemonic/Complete"
import SendTransactionModal from "../screens/SendTransactionModal"
import Notifications from "../screens/Notifications"
import { COLORS } from "../constants/theme"
import EmailSent from "../screens/EmailSent"
import ImportWallet from "../screens/ImportWallet"
import Settings from "../screens/Settings"

type SessionRequestParams = {
  requestEvent: SignClientTypes.EventArguments["session_request"]
  requestSession: SessionTypes.Struct
}

export type RootStackParamList = {
  WalletCreated: undefined
  Notifications: undefined
  Login: undefined
  EmailSent: { email: string }
  Wallet: { backupDone?: boolean }
  WalletConnect: undefined
  Mnemonic: undefined
  Connection: undefined
  SignModal: SessionRequestParams
  SendTransactionModal: SessionRequestParams
  ImportWallet: undefined
  Settings: undefined
}

export type MnemonicStackParamList = {
  MnemonicIntro: undefined
  MnemonicPhrase: undefined
  MnemonicTest: undefined
  MnemonicComplete: undefined
}

export type ConnectionStackParamList = {
  WalletConnect: undefined
  Proposal: { proposal: SignClientTypes.EventArguments["session_proposal"] }
}

const RootStack = createNativeStackNavigator<RootStackParamList>()
const MnemonicStack = createNativeStackNavigator<MnemonicStackParamList>()
const ConnectionStack = createNativeStackNavigator<ConnectionStackParamList>()

const MnemonicStackView = () => (
  <MnemonicStack.Navigator
    screenOptions={{
      headerTitle: "Backup Phrase",
      headerShadowVisible: false,
      headerStyle: {
        backgroundColor: COLORS.gray.light,
      },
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
  const { user, unlocked } = useAuth()

  return (
    <RootStack.Navigator>
      {user && unlocked ? (
        <RootStack.Screen
          name="Wallet"
          component={Wallet}
          options={{ headerShown: false }}
        />
      ) : (
        <RootStack.Group screenOptions={{ headerShown: false }}>
          <RootStack.Screen name="Login" component={Login} />
          <RootStack.Screen name="EmailSent" component={EmailSent} />
        </RootStack.Group>
      )}
      <RootStack.Group
        screenOptions={{ presentation: "modal", headerShown: false }}
      >
        <RootStack.Screen name="WalletCreated" component={WalletCreated} />
        <RootStack.Screen name="Notifications" component={Notifications} />
        <RootStack.Screen name="SignModal" component={SignModal} />
        <RootStack.Screen name="ImportWallet" component={ImportWallet} />
        <RootStack.Screen name="Settings" component={Settings} />
      </RootStack.Group>
      <RootStack.Screen
        name="SendTransactionModal"
        component={SendTransactionModal}
        options={{ headerShown: false }}
      />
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
