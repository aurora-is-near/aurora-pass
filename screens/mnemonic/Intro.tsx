import { StyleSheet, View } from "react-native"
import Button from "../../components/Button"
import Spacer from "../../components/Spacer"
import Text from "../../components/Text"
import { navigate } from "../../utils/RootNavigation"

const Intro = () => {
  return (
    <View style={styles.container}>
      <Text size="xl" weight="700">
        Recovery phrase backup
      </Text>
      <Spacer />
      <Text size="md" weight="400" align="center" color="secondary">
        Find a safe and private place. Get a pen and some paper to write down
        your recovery phrase.
      </Text>
      <Spacer />
      <Spacer />
      <Button onPress={() => navigate("MnemonicPhrase")}>Ready</Button>
    </View>
  )
}

export default Intro

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    alignItems: "center",
    padding: 20,
  },
})
