import { StyleSheet, View, Alert } from "react-native"
import { useState } from "react"
import { SafeAreaView } from "react-native-safe-area-context"
import { navigate } from "../utils/RootNavigation"
import Button from "../components/Button"
import useWallet from "../hooks/useWallet"
import { COLORS, SIZES } from "../constants/theme"
import Logo from "../components/Logo"

const CreateWallet = () => {
  const [loading, setLoading] = useState(false)
  const { createWallet } = useWallet()

  const handleCreateWallet = async () => {
    try {
      setLoading(true)

      await createWallet()
      setLoading(false)
      navigate("WalletCreated")
    } catch {
      Alert.alert("Something went wrong.", "Wallet could not be created.")
      setLoading(false)
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <View />
      <Logo />
      <View
        style={{
          width: "100%",
        }}
      >
        <Button
          disabled={loading}
          loading={loading}
          onPress={handleCreateWallet}
        >
          Create new wallet
        </Button>
        <Button
          type="transparent"
          onPress={() => navigate("ImportWallet")}
          style={{
            marginTop: SIZES.spacing.md,
          }}
        >
          Import wallet
        </Button>
      </View>
    </SafeAreaView>
  )
}

export default CreateWallet

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.gray.light,
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SIZES.spacing.xl,
    paddingVertical: 50,
  },
})
