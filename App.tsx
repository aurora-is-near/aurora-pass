import "@walletconnect/react-native-compat"
import "react-native-get-random-values"
import "@ethersproject/shims"
import { NavigationContainer } from "@react-navigation/native"
import { UseWalletConnectProvider } from "./hooks/useWalletConnect"
import { navigationRef } from "./utils/RootNavigation"
import Screens from "./components/Screens"
import { UseAuthProvider } from "./hooks/useAuth"
import { SafeAreaProvider } from "react-native-safe-area-context"

const App = () => (
  <SafeAreaProvider>
    <NavigationContainer ref={navigationRef}>
      <UseAuthProvider>
        <UseWalletConnectProvider>
          <Screens />
        </UseWalletConnectProvider>
      </UseAuthProvider>
    </NavigationContainer>
  </SafeAreaProvider>
)

export default App
