import { StyleSheet, View } from "react-native"
import Button from "../../components/Button"
import Spacer from "../../components/Spacer"
import Text from "../../components/Text"
import { navigate } from "../../utils/RootNavigation"

const Complete = () => (
  <View style={styles.container}>
    <Spacer />
    <Text size="xl" weight="700">
      You're all done!
    </Text>
    <Spacer />
    <Button onPress={() => navigate("Wallet")}>Done</Button>
  </View>
)

export default Complete

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    padding: 10,
  },
})
