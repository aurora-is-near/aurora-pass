import { createNativeStackNavigator } from "@react-navigation/native-stack"
import Account from "../screens/settings/Account"
import Support from "../screens/settings/Support"
import DevSettings from "../screens/DevSettings"
import ConnectedApps from "../screens/settings/ConnectedApps"
import EmailPreferences from "../screens/EmailPreferences"
import ChangeEmail from "../screens/settings/ChangeEmail"
import WalletSettings from "../screens/settings/WalletSettings"
import Settings from "../screens/settings/Settings"
import ScreenHeader from "../components/ScreenHeader"
import { SettingsStackParamList } from "../types/navigation"

const Stack = createNativeStackNavigator<SettingsStackParamList>()

export const SettingsStack = () => (
  <Stack.Navigator
    screenOptions={{
      header: ScreenHeader,
    }}
  >
    <Stack.Screen
      name="SettingsHome"
      component={Settings}
      options={{
        title: "Settings",
      }}
    />
    <Stack.Screen
      name="WalletSettings"
      component={WalletSettings}
      options={{
        title: "Wallet",
      }}
    />
    <Stack.Screen name="Account" component={Account} />
    <Stack.Screen name="Support" component={Support} />
    <Stack.Screen name="DevSettings" component={DevSettings} />
    <Stack.Screen
      name="ConnectedApps"
      component={ConnectedApps}
      options={{
        headerShown: false,
        presentation: "modal",
      }}
    />
    <Stack.Screen
      name="EmailPreferences"
      component={EmailPreferences}
      options={{
        headerShown: false,
        presentation: "modal",
      }}
    />
    <Stack.Screen
      name="ChangeEmail"
      component={ChangeEmail}
      options={{
        headerShown: false,
        presentation: "modal",
      }}
    />
  </Stack.Navigator>
)
