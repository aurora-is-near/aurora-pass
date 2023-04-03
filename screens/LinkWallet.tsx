import { useState } from "react"
import { Alert, StyleSheet, Text, View } from "react-native"
import { useQueryClient } from "react-query"
import AlertIcon from "../assets/icons/AlertIcon"
import Button from "../components/Button"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import { useAuth } from "../hooks/useAuth"
import useWallet, { getSignerWallet } from "../hooks/useWallet"
import saveAddress from "../utils/saveAddress"
import useWalletConnect from "../hooks/useWalletConnect"

const LinkWallet = () => {
  const [loading, setLoading] = useState(false)
  const { user, signOut } = useAuth()
  const { walletAddress: address, deleteWallet } = useWallet()
  const { deleteAllPairings } = useWalletConnect()
  const queryClient = useQueryClient()

  if (!address || !user) return null

  const half1 = address.substring(0, address.length / 2)
  const half2 = address.substring(address.length / 2)

  const linkAddress = async () => {
    try {
      setLoading(true)

      const wallet = await getSignerWallet({ address })

      if (!wallet) throw "Error getting wallet."

      const status = await saveAddress(wallet, user.nonce, user.id)

      await queryClient.invalidateQueries("user")

      if (status !== 200) throw "Error saving address."

      setLoading(false)
    } catch (error) {
      setLoading(false)
      Alert.alert("Saving address failed.")
    }
  }

  return (
    <View style={styles.container}>
      <View />

      <View style={{ alignItems: "center" }}>
        <View style={styles.iconContainer}>
          <AlertIcon color={COLORS.yellow.dark} style={styles.icon} />
        </View>
        <Text style={styles.heading}>
          Your wallet address is linked to another account.
        </Text>
        <Text style={styles.paragraph}>{half1}</Text>
        <Text style={styles.paragraph}>{half2}</Text>
      </View>

      <View style={{ width: "100%" }}>
        <Button loading={loading} disabled={loading} onPress={linkAddress}>
          Link to this account
        </Button>
        <Button
          type="transparent"
          style={{ marginTop: SIZES.spacing.sm }}
          onPress={() => {
            deleteAllPairings(), deleteWallet()
            signOut()
          }}
        >
          Log out
        </Button>
      </View>
    </View>
  )
}

export default LinkWallet

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.gray.light,
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SIZES.spacing.xl,
    paddingTop: 100,
    paddingBottom: 50,
  },
  iconContainer: {
    height: 110,
    width: 110,
    borderRadius: SIZES.radius["2xl"],
    backgroundColor: COLORS.yellow.mid,
    alignItems: "center",
    justifyContent: "center",
  },
  icon: {
    height: 60,
    width: 60,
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
