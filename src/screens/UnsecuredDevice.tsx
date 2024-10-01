import { SafeAreaView } from "react-native-safe-area-context"
import { useCallback } from "react"
import { navigationRef } from "../utils/RootNavigation"
import Container from "../components/Container"
import ErrorScreen from "../components/ErrorScreen"

const UnsecuredDevice = () => {
  const onContinuePress = useCallback(() => {
    navigationRef.navigate("WalletCreation", { screen: "CreateWallet" })
  }, [])

  return (
    <SafeAreaView className="flex-grow">
      <Container className="flex-1">
        <ErrorScreen
          heading="Unsecured device detected"
          subHeading="For security purposes please note that you must enable a password or biometric authentication (fingerprint or face ID) on your device in order to access all Aurora Pass features."
          onContinue={onContinuePress}
          onContinueText="Continue"
        />
      </Container>
    </SafeAreaView>
  )
}

export default UnsecuredDevice
