import { StyleSheet, Text, View } from "react-native"
import { navigate } from "../utils/RootNavigation"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import useWallet from "../hooks/useWallet"
import Button from "../components/Button"
import Logo from "../components/Logo"

const WalletCreated = () => {
  const { walletAddress: address } = useWallet()

  if (!address) return null

  const half1 = address.substring(0, address.length / 2)
  const half2 = address.substring(address.length / 2)

  return (
    <View style={styles.container}>
      <View />
      <View style={{ alignItems: "center" }}>
        <Logo />
        <Text style={styles.heading}>Wallet created!</Text>
        <Text style={styles.paragraph}>{half1}</Text>
        <Text style={styles.paragraph}>{half2}</Text>
      </View>

      <View style={{ width: "100%" }}>
        <Button onPress={() => navigate("Wallet")}>Continue</Button>
        <Button
          type="transparent"
          style={{ marginTop: SIZES.spacing.sm }}
          onPress={() => navigate("Mnemonic")}
        >
          Back up Recovery Phrase
        </Button>
      </View>
    </View>
  )
}

export default WalletCreated

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: COLORS.gray.light,
    paddingHorizontal: SIZES.spacing.xl,
    paddingVertical: 50,
  },
  heading: {
    ...FONTS["2xl"],
    marginTop: SIZES.spacing.xl,
    marginBottom: SIZES.spacing.md,
    fontWeight: FONTWEIGHTS.normal,
    textAlign: "center",
  },
  paragraph: {
    ...FONTS.lg,
    fontWeight: FONTWEIGHTS.light,
    textAlign: "center",
    color: COLORS.gray.text,
    maxWidth: 250,
  },
})
