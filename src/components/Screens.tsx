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
import { useEffect, useState } from "react"
import { NavigatorScreenParams } from "@react-navigation/native"
import AsyncStorage from "@react-native-async-storage/async-storage"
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
import CreateWallet from "../screens/CreateWallet"
import ReceiveAssets from "../screens/receive/ReceiveAssets"
import SendToken from "../screens/send/SendToken"
import ChooseToken from "../screens/send/ChooseToken"
import CustomToken from "../screens/send/CustomToken"
import { Token } from "../types/custom"
import ReadAddress from "../screens/send/ReadAddress"
import Transaction from "../screens/Transaction"
import { useUserProfile } from "../hooks/useUserProfile"
import ChangeEmail from "../screens/ChangeEmail"
import Welcome from "../screens/Welcome"
import { WELCOME_SHOWN } from "../utils/constants"
import AppDetails from "../screens/AppDetails"
import SendIntro from "../screens/send/SendIntro"
import ReceiveIntro from "../screens/receive/ReceiveIntro"
import IapProducts from "../screens/IapProducts"
import TransactionsExplainer from "../screens/TransactionsExplainer"
import DevSettings from "../screens/DevSettings"
import { useAuroraPassApi } from "../hooks/useAuroraPassApi"

type SessionRequestParams = {
  requestEvent: SignClientTypes.EventArguments["session_request"]
  requestSession?: SessionTypes.Struct
}

export type RootStackParamList = {
  WalletCreated: undefined
  Notifications: undefined
  Login: undefined
  EmailSent: { email: string }
  Wallet?: { backupDone?: boolean }
  WalletConnect: undefined
  Mnemonic: NavigatorScreenParams<MnemonicStackParamList>
  Connection: NavigatorScreenParams<ConnectionStackParamList>
  SignModal: SessionRequestParams
  SendTransaction: SessionRequestParams
  Transaction: { hash: string }
  CreateWallet: undefined
  ImportWallet: undefined
  Settings: undefined
  DevSettings: undefined
  ReceiveModal:
    | NavigatorScreenParams<ReceiveStackParamList>
    | { showIntro: boolean }
  SendModal: NavigatorScreenParams<SendStackParamList> | { showIntro: boolean }
  ChangeEmail: undefined
  AppDetails: { pairing: PairingTypes.Struct }
  Welcome: { hideWelcome: () => Promise<void> }
  IapProducts: undefined
  TransactionsExplainer: undefined
}

export type ReceiveStackParamList = {
  ReceiveIntro: undefined
  ReceiveAssets: undefined
}

export type SendStackParamList = {
  SendIntro: undefined
  ChooseToken?: { toAddress?: string }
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
const ReceiveStack = createNativeStackNavigator<ReceiveStackParamList>()
const SendStack = createNativeStackNavigator<SendStackParamList>()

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
      <SendStack.Screen name="SendToken" component={SendToken} />
      <SendStack.Screen
        name="CustomToken"
        component={CustomToken}
        options={{
          headerShown: true,
          headerTitle: "Add custom token",
          headerShadowVisible: false,
          headerStyle: {
            backgroundColor: COLORS.gray[100],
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
}

const Screens = () => {
  const { walletAddress } = useWallet()
  const { isUserProfileComplete, userProfile } = useUserProfile()
  const { initialiseUser } = useAuroraPassApi()
  const [showWelcome, setShowWelcome] = useState(false)

  useEffect(() => {
    ;(async () => {
      const welcomeShown = JSON.parse(
        (await AsyncStorage.getItem(WELCOME_SHOWN)) ?? "false"
      )

      setShowWelcome(!welcomeShown)
    })()
  }, [])

  useEffect(() => {
    if (!userProfile) {
      return
    }

    void initialiseUser()
  }, [userProfile, initialiseUser])

  const hideWelcome = async () => {
    await AsyncStorage.setItem(WELCOME_SHOWN, "true")
    setShowWelcome(false)
  }

  return (
    <RootStack.Navigator>
      {showWelcome ? (
        <RootStack.Screen
          name="Welcome"
          component={Welcome}
          initialParams={{ hideWelcome }}
          options={{ headerShown: false }}
        />
      ) : !isUserProfileComplete ? (
        <RootStack.Group screenOptions={{ headerShown: false }}>
          <RootStack.Screen name="Login" component={Login} />
          <RootStack.Screen name="EmailSent" component={EmailSent} />
        </RootStack.Group>
      ) : !walletAddress ? (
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
      ) : (
        <>
          <RootStack.Group screenOptions={{ headerShown: false }}>
            <RootStack.Screen name="Wallet" component={Wallet} />
            <RootStack.Screen
              name="SendTransaction"
              component={SendTransaction}
            />
          </RootStack.Group>

          <RootStack.Screen name="Settings" component={Settings} />
          <RootStack.Screen name="DevSettings" component={DevSettings} />
          <RootStack.Screen
            name="ChangeEmail"
            component={ChangeEmail}
            options={{ title: "Change email" }}
          />

          <RootStack.Group
            screenOptions={{ presentation: "modal", headerShown: false }}
          >
            <RootStack.Screen
              name="Connection"
              component={ConnectionStackView}
            />
            <RootStack.Screen name="Mnemonic" component={MnemonicStackView} />
            <RootStack.Screen name="Notifications" component={Notifications} />
            <RootStack.Screen name="SignModal" component={SignModal} />
            <RootStack.Screen
              name="ReceiveModal"
              component={ReceiveStackView}
            />
            <RootStack.Screen name="SendModal" component={SendStackView} />
            <RootStack.Screen name="Transaction" component={Transaction} />
            <RootStack.Screen name="AppDetails" component={AppDetails} />
            <RootStack.Screen name="IapProducts" component={IapProducts} />
            <RootStack.Screen
              name="TransactionsExplainer"
              component={TransactionsExplainer}
            />
          </RootStack.Group>
        </>
      )}
      <RootStack.Screen
        name="WalletCreated"
        component={WalletCreated}
        options={{ headerShown: false }}
      />
    </RootStack.Navigator>
  )
}

export default Screens
