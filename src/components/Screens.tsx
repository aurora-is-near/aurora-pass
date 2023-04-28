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
import SendTransaction from "../screens/SendTransaction"
import Notifications from "../screens/Notifications"
import { COLORS } from "../constants/theme"
import EmailSent from "../screens/EmailSent"
import ImportWallet from "../screens/ImportWallet"
import Settings from "../screens/Settings"
import useWallet from "../hooks/useWallet"
import Splash from "../screens/Splash"
import CreateWallet from "../screens/CreateWallet"
import RefreshSession from "../screens/RefreshSession"
import ReceiveModal from "../screens/ReceiveModal"
import SendToken from "../screens/send/SendToken"
import ChooseToken from "../screens/send/ChooseToken"
import CustomToken from "../screens/send/CustomToken"
import { Token } from "../types/custom"
import ReadAddress from "../screens/send/ReadAddress"
import LinkWallet from "../screens/LinkWallet"
import Transaction from "../screens/Transaction"

type SessionRequestParams = {
  requestEvent: SignClientTypes.EventArguments["session_request"]
  requestSession: SessionTypes.Struct
}

export type RootStackParamList = {
  Splash: undefined
  WalletCreated: undefined
  Notifications: undefined
  Login: undefined
  EmailSent: { email: string }
  Wallet: { backupDone?: boolean }
  WalletConnect: undefined
  Mnemonic: undefined
  Connection: undefined
  SignModal: SessionRequestParams
  SendTransaction: SessionRequestParams
  Transaction: { hash: string };
  CreateWallet: undefined
  ImportWallet: undefined
  Settings: undefined
  RefreshSession: undefined
  ReceiveModal: undefined
  SendModal: undefined
  LinkWallet: undefined
}

export type SendStackParamList = {
  ChooseToken: { toAddress?: string }
  SendToken: { token: Token; toAddress?: string }
  CustomToken: undefined
  ReadAddress: { token: Token }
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
const SendStack = createNativeStackNavigator<SendStackParamList>()

const MnemonicStackView = () => (
  <MnemonicStack.Navigator
    screenOptions={{
      headerTitle: "Backup Phrase",
      headerShadowVisible: false,
      headerStyle: {
        backgroundColor: COLORS.gray[400],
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

const SendStackView = () => (
  <SendStack.Navigator
    screenOptions={{
      headerShown: false,
    }}
  >
    <SendStack.Screen name="ChooseToken" component={ChooseToken} />
    <SendStack.Screen name="SendToken" component={SendToken} />
    <SendStack.Screen
      name="CustomToken"
      component={CustomToken}
      options={{
        headerShown: true,
        headerTitle: "Add custom token",
        headerShadowVisible: false,
        headerStyle: {
          backgroundColor: COLORS.gray[400],
        },
      }}
    />
    <SendStack.Screen
      name="ReadAddress"
      component={ReadAddress}
      options={{
        presentation: "modal",
      }}
    />
  </SendStack.Navigator>
)

const Screens = ({ unlocked }: { unlocked: boolean }) => {
  const { walletAddress, creatingWallet } = useWallet()
  const { user } = useAuth()

  const addressLinked = user
    ? user.accounts?.some(
        (a) => a.address.toLowerCase() === walletAddress?.toLowerCase()
      )
    : false

  const loading = user === null && walletAddress === undefined
  const newUser = user === false && walletAddress === null
  const expiredSession = user === false && walletAddress
  const noWallet = (user && walletAddress === null) || creatingWallet
  const unlinkedWallet = user && walletAddress && !addressLinked
  const ready = user && walletAddress && addressLinked

  return (
    <RootStack.Navigator>
      {!unlocked || loading ? (
        <RootStack.Screen
          name="Splash"
          component={Splash}
          options={{
            headerShown: false,
          }}
        />
      ) : newUser ? (
        <RootStack.Group screenOptions={{ headerShown: false }}>
          <RootStack.Screen name="Login" component={Login} />
          <RootStack.Screen name="EmailSent" component={EmailSent} />
        </RootStack.Group>
      ) : noWallet ? (
        <RootStack.Group>
          <RootStack.Screen
            name="CreateWallet"
            component={CreateWallet}
            options={{
              headerShown: false,
            }}
          />
          <RootStack.Screen
            name="ImportWallet"
            component={ImportWallet}
            options={{ headerShown: true, title: "Import wallet" }}
          />
        </RootStack.Group>
      ) : expiredSession ? (
        <RootStack.Screen
          name="RefreshSession"
          component={RefreshSession}
          options={{ headerShown: false }}
        />
      ) : unlinkedWallet ? (
        <RootStack.Screen
          name="LinkWallet"
          component={LinkWallet}
          options={{ headerShown: false }}
        />
      ) : ready ? (
        <>
          <RootStack.Group screenOptions={{ headerShown: false }}>
            <RootStack.Screen name="Wallet" component={Wallet} />
            <RootStack.Screen
              name="SendTransaction"
              component={SendTransaction}
            />
          </RootStack.Group>

          <RootStack.Screen name="Settings" component={Settings} />

          <RootStack.Group
            screenOptions={{ presentation: "modal", headerShown: false }}
          >
            <RootStack.Screen
              name="Connection"
              component={ConnectionStackView}
            />
            <RootStack.Screen name="WalletCreated" component={WalletCreated} />
            <RootStack.Screen name="Mnemonic" component={MnemonicStackView} />
            <RootStack.Screen name="Notifications" component={Notifications} />
            <RootStack.Screen name="SignModal" component={SignModal} />
            <RootStack.Screen name="ReceiveModal" component={ReceiveModal} />
            <RootStack.Screen name="SendModal" component={SendStackView} />
            <RootStack.Screen name="Transaction" component={Transaction} />
          </RootStack.Group>
        </>
      ) : (
        <RootStack.Screen
          name="Splash"
          component={Splash}
          options={{
            headerShown: false,
          }}
        />
      )}
    </RootStack.Navigator>
  )
}

export default Screens
