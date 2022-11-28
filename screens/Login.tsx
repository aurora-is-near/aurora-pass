import * as LocalAuthentication from "expo-local-authentication"
import { StyleSheet, Text, View } from "react-native"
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
      <Text>Authentication</Text>
    </View>
  )
}

export default Login

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    padding: 10,
  },
  button: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 5,
    padding: 10,
    fontWeight: "600",
  },
})
