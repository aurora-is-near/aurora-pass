import { Alert, Image, StyleSheet, Text, View } from "react-native"
import * as WebBrowser from "expo-web-browser"
import * as Linking from "expo-linking"
import { getRefreshTokenFromUrl } from "../utils/helpers"
import { AURORA_PLUS_API_URL } from "@env"
import useWallet, { getSignerWallet } from "../hooks/useWallet"
import { useAuth } from "../hooks/useAuth"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import Button from "../components/Button"
import { SafeAreaView } from "react-native-safe-area-context"
import { useState } from "react"

const RefreshSession = () => {
  const [loading, setLoading] = useState(false)
  const { walletAddress } = useWallet()
  const { signIn } = useAuth()

  const refreshSession = async () => {
    try {
      setLoading(true)

      if (!walletAddress) throw new Error("No wallet address.")

      // Create app URL to redirect to after login
      const redirectUrl = Linking.createURL("")

      // Get nonce from API
      const nonceRes = await fetch(`${AURORA_PLUS_API_URL}/ap/get-nonce`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          address: walletAddress,
        }),
      })

      const { nonce } = await nonceRes.json()
      if (!nonce) throw new Error("Failed to get nonce.")

      const wallet = await getSignerWallet(walletAddress)
      if (!wallet) throw new Error("Failed to get wallet.")

      // Sign message
      const signedMessage = await wallet.signMessage(
        `Sign in to Aurora Pass. \n\nSecurity code: ${nonce}.`
      )

      // Get login link from API
      const response = await fetch(`${AURORA_PLUS_API_URL}/ap/log-in`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          address: walletAddress,
          signedMessage,
          redirectUrl,
        }),
      })

      const { link } = await response.json()
      if (!link) throw new Error("Failed to get link.")

      // Ask to sign in with in-app browser
      const result = await WebBrowser.openAuthSessionAsync(link)
      if (result.type !== "success") throw new Error("Authentication failed.")

      // Parse refresh token from URL
      const refreshToken = getRefreshTokenFromUrl(result.url)
      if (!refreshToken) throw new Error("Failed to get refresh token.")

      // Sign in with refresh token
      const { error } = await signIn(refreshToken)
      if (error) throw new Error("Sign in failed.")
    } catch (error) {
      setLoading(false)
      console.log(error)
      Alert.alert("Sign in failed.")
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.textContainer}>
        <View style={styles.logoContainer}>
          <Image
            source={require("../assets/AuroraTriangleGradient.png")}
            style={{
              height: 55,
              width: 55,
              resizeMode: "contain",
            }}
          />
        </View>
        <Text style={styles.heading}>You have been signed out.</Text>
      </View>
      <Button loading={loading} disabled={loading} onPress={refreshSession}>
        Sign in
      </Button>
    </SafeAreaView>
  )
}

export default RefreshSession

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.gray.light,
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SIZES.spacing.xl,
    paddingVertical: 50,
  },
  textContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  logoContainer: {
    height: 110,
    width: 110,
    borderRadius: SIZES.radius["2xl"],
    backgroundColor: "#013F2D",
    alignItems: "center",
    justifyContent: "center",
  },
  heading: {
    ...FONTS["2xl"],
    marginTop: SIZES.spacing.xl,
    fontWeight: FONTWEIGHTS.normal,
    textAlign: "center",
  },
})
