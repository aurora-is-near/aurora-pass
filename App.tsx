import "@walletconnect/react-native-compat"
import "react-native-get-random-values"
import "@ethersproject/shims"
import { NavigationContainer } from "@react-navigation/native"
import { UseWalletConnectProvider } from "./hooks/useWalletConnect"
import { navigationRef } from "./utils/RootNavigation"
import Screens from "./components/Screens"
import { UseAuthProvider } from "./hooks/useAuth"
import { SafeAreaProvider } from "react-native-safe-area-context"
import { UseWalletProvider } from "./hooks/useWallet"

const App = () => (
  <SafeAreaProvider>
    <NavigationContainer ref={navigationRef}>
      <UseAuthProvider>
        <UseWalletProvider>
          <UseWalletConnectProvider>
            <Screens />
          </UseWalletConnectProvider>
        </UseWalletProvider>
      </UseAuthProvider>
    </NavigationContainer>
  </SafeAreaProvider>
)

export default App
