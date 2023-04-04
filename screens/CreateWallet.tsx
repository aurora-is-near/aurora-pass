import { StyleSheet, Image, View, Alert } from "react-native"
import { useState } from "react"
import { SafeAreaView } from "react-native-safe-area-context"
import { navigate } from "../utils/RootNavigation"
import Button from "../components/Button"
import useWallet from "../hooks/useWallet"
import { COLORS, SIZES } from "../constants/theme"
import { useAuth } from "../hooks/useAuth"

const CreateWallet = () => {
  const { refetchUser } = useAuth()
  const [loading, setLoading] = useState(false)
  const { createWallet } = useWallet()

  const handleCreateWallet = async () => {
    try {
      setLoading(true)

      await createWallet()
      await refetchUser()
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
      <View style={{ alignItems: "center" }}>
        <View style={styles.logoContainer}>
          <Image
            source={require("../assets/AuroraTriangleGradient.png")}
            style={{
              height: 52,
              width: 52,
              resizeMode: "contain",
            }}
          />
        </View>
      </View>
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
  logoContainer: {
    height: 110,
    width: 110,
    borderRadius: SIZES.radius["2xl"],
    backgroundColor: "#013F2D",
    alignItems: "center",
    justifyContent: "center",
  },
})
