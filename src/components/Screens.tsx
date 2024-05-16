import { Button, Platform } from "react-native"
import {
  createNativeStackNavigator,
  NativeStackScreenProps,
} from "@react-navigation/native-stack"
import {
  PairingTypes,
  SessionTypes,
  SignClientTypes,
} from "@walletconnect/types"
import { NavigatorScreenParams } from "@react-navigation/native"
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs"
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
import NotificationsSettings from "../screens/settings/NotificationsSettings"
import { COLORS } from "../constants/theme"
import EmailSent from "../screens/EmailSent"
import ImportWallet from "../screens/ImportWallet"
import Settings from "../screens/settings/Settings"
import CreateWallet from "../screens/CreateWallet"
import ReceiveAssets from "../screens/receive/ReceiveAssets"
import SendToken from "../screens/send/SendToken"
import ChooseToken from "../screens/send/ChooseToken"
import { Token } from "../types/custom"
import ReadAddress from "../screens/send/ReadAddress"
import Transaction from "../screens/Transaction"
import ChangeEmail from "../screens/settings/ChangeEmail"
import AppDetails from "../screens/AppDetails"
import SendIntro from "../screens/send/SendIntro"
import ReceiveIntro from "../screens/receive/ReceiveIntro"
import IapProducts from "../screens/IapProducts"
import TransactionsExplainer from "../screens/TransactionsExplainer"
import DevSettings from "../screens/DevSettings"
import { AuthCallback } from "../screens/AuthCallback"
import DeeplinkConnection from "../screens/DeeplinkConnection"
import UnsecuredDevice from "../screens/UnsecuredDevice"
import Support from "../screens/settings/Support"
import EmailPreferences from "../screens/EmailPreferences"
import TabBar from "./TabBar"
import Portfolio from "../screens/Portfolio"
import History from "../screens/History"
import Explore from "../screens/Explore"
import AuroraTriangle from "../icons/AuroraTriangle"
import WalletIcon from "../icons/WalletIcon"
import ClockIcon from "../icons/ClockIcon"
import SquaresIcon from "../icons/SquaresIcon"
import TokenModal from "../screens/TokenModal"
import ScreenHeader from "./ScreenHeader"
import WalletSettings from "../screens/settings/WalletSettings"
import Account from "../screens/settings/Account"
import Security from "../screens/settings/Security"
import ConnectedApps from "../screens/settings/ConnectedApps"
import Amount from "../screens/send/Amount"
import Welcome from "../screens/Welcome"

type SessionRequestParams = {
  requestEvent: SignClientTypes.EventArguments["session_request"]
  requestSession?: SessionTypes.Struct
}

export type RootStackParamList = {
  HomeTabs: NavigatorScreenParams<HomeTabsParamList>
  WalletCreated: undefined
  Login: undefined
  EmailSent: { email: string }
  WalletConnect: undefined
  Mnemonic: NavigatorScreenParams<MnemonicStackParamList>
  Connection: NavigatorScreenParams<ConnectionStackParamList>
  SignModal: SessionRequestParams
  SendTransaction: SessionRequestParams
  Transaction: { hash: string }
  CreateWallet: undefined
  ImportWallet: undefined
  Settings: NavigatorScreenParams<SettingsStackParamList>
  DevSettings: undefined
  ReceiveModal:
    | NavigatorScreenParams<ReceiveStackParamList>
    | { showIntro: boolean }
  SendModal: NavigatorScreenParams<SendStackParamList> | { showIntro: boolean }
  TokenModal: { token: string }
  AppDetails: { pairing: PairingTypes.Struct }
  Welcome: undefined
  IapProducts: undefined
  TransactionsExplainer: undefined
  AuthCallback: undefined
  DeeplinkConnection: { appId: string }
  UnsecuredDevice: undefined
  EmailPreferences: undefined
}

export type HomeTabsParamList = {
  Wallet?: { backupDone?: boolean }
  Portfolio: undefined
  WalletConnect: undefined
  History: undefined
  Explore: undefined
}

export type SettingsStackParamList = {
  SettingsHome: undefined
  WalletSettings: undefined
  Account: undefined
  Security: undefined
  NotificationsSettings: undefined
  Support: undefined
  ConnectedApps: undefined
  ChangeEmail: undefined
}

export type ReceiveStackParamList = {
  ReceiveIntro: undefined
  ReceiveAssets: undefined
}

export type SendStackParamList = {
  SendIntro: undefined
  ChooseToken?: { toAddress?: string }
  Amount: { token: Token; toAddress?: string }
  SendToken: { token: Token; toAddress?: string }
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
const ReceiveStack = createNativeStackNavigator<ReceiveStackParamList>()
const SendStack = createNativeStackNavigator<SendStackParamList>()
const SettingsStack = createNativeStackNavigator<SettingsStackParamList>()
const Tab = createBottomTabNavigator<HomeTabsParamList>()

const MnemonicStackView = () => (
  <MnemonicStack.Navigator
    screenOptions={{
      headerTitle: "",
      headerShadowVisible: false,
      headerStyle: {
        backgroundColor: COLORS.gray[100],
      },
    }}
  >
    <MnemonicStack.Screen
      name="MnemonicIntro"
      component={Intro}
      options={{
        presentation: "modal",
        headerLeft:
          Platform.OS === "ios"
            ? () => <Button onPress={navigationRef.goBack} title="Cancel" />
            : undefined,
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
    <RootStack.Screen name="UnsecuredDevice" component={UnsecuredDevice} />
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

const ReceiveStackView = ({
  route,
}: NativeStackScreenProps<RootStackParamList, "ReceiveModal">) => {
  const params = route?.params ?? {}
  const showIntro = "showIntro" in params ? !!params.showIntro : false

  return (
    <ReceiveStack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      {showIntro && (
        <ReceiveStack.Screen name="ReceiveIntro" component={ReceiveIntro} />
      )}
      <ReceiveStack.Screen name="ReceiveAssets" component={ReceiveAssets} />
    </ReceiveStack.Navigator>
  )
}

const SendStackView = ({
  route,
}: NativeStackScreenProps<RootStackParamList, "SendModal">) => {
  const params = route?.params ?? {}
  const showIntro = "showIntro" in params ? !!params.showIntro : false

  return (
    <SendStack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      {showIntro && <SendStack.Screen name="SendIntro" component={SendIntro} />}
      <SendStack.Screen name="ChooseToken" component={ChooseToken} />
      <SendStack.Screen name="Amount" component={Amount} />
      <SendStack.Screen name="SendToken" component={SendToken} />
      <SendStack.Screen
        name="ReadAddress"
        component={ReadAddress}
        options={{
          presentation: "modal",
        }}
      />
    </SendStack.Navigator>
  )
}

const SettingsStackView = () => (
  <SettingsStack.Navigator
    screenOptions={{
      header: (props) => <ScreenHeader {...props} />,
    }}
  >
    <SettingsStack.Screen
      name="SettingsHome"
      component={Settings}
      options={{
        title: "Settings",
      }}
    />
    <SettingsStack.Screen
      name="WalletSettings"
      component={WalletSettings}
      options={{
        title: "Wallet",
      }}
    />
    <SettingsStack.Screen name="Account" component={Account} />
    <SettingsStack.Screen name="Security" component={Security} />
    <SettingsStack.Screen
      name="NotificationsSettings"
      component={NotificationsSettings}
    />
    <SettingsStack.Screen name="Support" component={Support} />
    <SettingsStack.Screen
      name="ConnectedApps"
      component={ConnectedApps}
      options={{
        headerShown: false,
        presentation: "modal",
      }}
    />
    <SettingsStack.Screen
      name="ChangeEmail"
      component={ChangeEmail}
      options={{
        headerShown: false,
        presentation: "modal",
      }}
    />
  </SettingsStack.Navigator>
)

const Placeholder = () => null

const HomeTabs = () => (
  <Tab.Navigator
    initialRouteName="Wallet"
    tabBar={(props) => <TabBar {...props} />}
  >
    <Tab.Screen
      name="Wallet"
      component={Wallet}
      options={{
        tabBarLabel: "Home",
        headerShown: false,
        tabBarIcon: (props) => (
          <AuroraTriangle
            height={props.size}
            width={props.size}
            color={props.color}
          />
        ),
      }}
    />
    <Tab.Screen
      name="Portfolio"
      component={Portfolio}
      options={{
        headerShown: false,
        tabBarIcon: (props) => (
          <WalletIcon
            height={props.size}
            width={props.size}
            color={props.color}
          />
        ),
      }}
    />
    <Tab.Screen name="WalletConnect" component={Placeholder} />
    <Tab.Screen
      name="History"
      component={History}
      options={{
        headerShown: false,
        tabBarIcon: (props) => (
          <ClockIcon
            height={props.size}
            width={props.size}
            color={props.color}
          />
        ),
      }}
    />
    <Tab.Screen
      name="Explore"
      component={Explore}
      options={{
        headerShown: false,
        tabBarIcon: (props) => (
          <SquaresIcon
            height={props.size}
            width={props.size}
            color={props.color}
          />
        ),
      }}
    />
  </Tab.Navigator>
)

type ScreenProps = {
  initialRouteName?: keyof RootStackParamList
}

const Screens = ({ initialRouteName }: ScreenProps) => (
  <RootStack.Navigator initialRouteName={initialRouteName}>
    <RootStack.Screen
      name="HomeTabs"
      component={HomeTabs}
      options={{ headerShown: false }}
    />

    <RootStack.Group screenOptions={{ headerShown: false }}>
      <RootStack.Screen
        name="Welcome"
        component={Welcome}
        options={{ headerShown: false }}
      />
      <RootStack.Screen name="Login" component={Login} />
      <RootStack.Screen name="EmailSent" component={EmailSent} />
      <RootStack.Screen name="UnsecuredDevice" component={UnsecuredDevice} />
      <RootStack.Screen
        name="CreateWallet"
        component={CreateWallet}
        options={{
          headerShown: false,
        }}
      />
      <RootStack.Screen name="SendTransaction" component={SendTransaction} />
    </RootStack.Group>

    <RootStack.Screen
      name="ImportWallet"
      component={ImportWallet}
      options={{
        header: (props) => <ScreenHeader {...props} />,
        title: "Import wallet",
      }}
    />

    {/* <RootStack.Group screenOptions={{ headerShown: false }}>
       <RootStack.Screen name="Wallet" component={Wallet} />
    </RootStack.Group> */}

    <RootStack.Group
      screenOptions={{ presentation: "modal", headerShown: false }}
    >
      <RootStack.Screen name="Connection" component={ConnectionStackView} />
      <RootStack.Screen name="Mnemonic" component={MnemonicStackView} />
      <RootStack.Screen name="SignModal" component={SignModal} />
      <RootStack.Screen name="ReceiveModal" component={ReceiveStackView} />
      <RootStack.Screen name="TokenModal" component={TokenModal} />
      <RootStack.Screen name="SendModal" component={SendStackView} />
      <RootStack.Screen name="Transaction" component={Transaction} />
      <RootStack.Screen name="AppDetails" component={AppDetails} />
      <RootStack.Screen name="IapProducts" component={IapProducts} />
      <RootStack.Screen
        name="TransactionsExplainer"
        component={TransactionsExplainer}
      />
      <RootStack.Screen
        name="DeeplinkConnection"
        component={DeeplinkConnection}
      />
    </RootStack.Group>

    <RootStack.Screen
      name="Settings"
      component={SettingsStackView}
      options={{
        headerShown: false,
      }}
    />
    <RootStack.Screen name="DevSettings" component={DevSettings} />
    <RootStack.Screen
      name="EmailPreferences"
      component={EmailPreferences}
      options={{ title: "Email Preferences" }}
    />
    <RootStack.Screen
      name="WalletCreated"
      component={WalletCreated}
      options={{ headerShown: false }}
    />
    <RootStack.Screen
      name="AuthCallback"
      component={AuthCallback}
      options={{ headerShown: false }}
    />
  </RootStack.Navigator>
)

export default Screens
