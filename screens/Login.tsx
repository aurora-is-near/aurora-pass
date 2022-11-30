import * as LocalAuthentication from "expo-local-authentication"
import { Image, StyleSheet, View } from "react-native"
import { useEffect } from "react"
import { useAuth } from "../hooks/useAuth"

const Login = () => {
  const { setAuthenticated } = useAuth()

  useEffect(() => {
    ;(async () => {
      const { success } = await LocalAuthentication.authenticateAsync()
      if (success) setAuthenticated(true)
    })()
  }, [])

  return (
    <View style={styles.container}>
      <Image
        source={require("../assets/AuroraLogo.png")}
        style={{
          height: 30,
          width: 135,
          resizeMode: "contain",
          flex: 1,
        }}
      />
    </View>
  )
}

export default Login

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    alignItems: "center",
    justifyContent: "center",
    padding: 10,
  },
})
