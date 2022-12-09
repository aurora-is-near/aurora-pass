import { setItemAsync } from "expo-secure-store"
import { useEffect } from "react"
import { StyleSheet, View } from "react-native"
import Button from "../components/Button"
import Spacer from "../components/Spacer"
import Text from "../components/Text"
import { requestNotificationsPermission } from "../utils/notifications"
import { navigate } from "../utils/RootNavigation"

const Notifications = () => {
  useEffect(() => {
    ;(async () => {
      await setItemAsync("notificationsLastAsked", Date.now().toString())
    })()
  }, [])

  const handleAllow = async () => {
    await requestNotificationsPermission()
    navigate("Wallet")
  }

  return (
    <View style={styles.container}>
      <Spacer />
      <Text size="xl" weight="700">
        Get important updates
      </Text>
      <Spacer />
      <Text align="center">
        Aurora Pass will notify you when a new request is received
      </Text>

      <Spacer />
      <Spacer />
      <Button onPress={handleAllow}>Allow notifications</Button>
      <Spacer />
      <Button style="transparent" onPress={() => navigate("Wallet")}>
        Maybe later
      </Button>
    </View>
  )
}

export default Notifications

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    alignItems: "center",
    padding: 20,
  },
})
