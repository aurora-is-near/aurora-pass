import { StyleSheet, View } from "react-native"
import Button from "../components/Button"
import Spacer from "../components/Spacer"
import Text from "../components/Text"
import useWallet from "../hooks/useWallet"
import { navigate } from "../utils/RootNavigation"

const WalletCreated = () => {
  const { wallet } = useWallet()

  if (!wallet) return null

  return (
    <View style={styles.container}>
      <Spacer />
      <Text size="xl" weight="700">
        Wallet created!
      </Text>
      <Spacer />
      <View
        style={{
          width: "70%",
        }}
      >
        <Text color="secondary" align="center">
          {wallet.address}
        </Text>
      </View>

      <Spacer />
      <Spacer />
      <Button onPress={() => navigate("Wallet")}>Continue</Button>
      <Spacer />
      <Button style="transparent" onPress={() => navigate("Mnemonic")}>
        Back up Recovery Phrase
      </Button>
    </View>
  )
}

export default WalletCreated

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    alignItems: "center",
    padding: 20,
  },
})
