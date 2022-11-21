import * as LocalAuthentication from "expo-local-authentication"
import { StyleSheet, Text, View } from "react-native"
import { useAuth } from "../hooks/useAuth"
import Button from "./Button"

const Welcome = () => {
  const { setAuthenticated } = useAuth()

  const authenticate = async () => {
    const { success } = await LocalAuthentication.authenticateAsync()
    setAuthenticated(success)
  }

  return (
    <View style={styles.container}>
      <Button onPress={authenticate}>Open Aurora Pass</Button>
    </View>
  )
}

export default Welcome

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
