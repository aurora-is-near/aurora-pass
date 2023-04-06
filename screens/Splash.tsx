import { StyleSheet, View } from "react-native"
import { COLORS, SIZES } from "../constants/theme"
import Logo from "../components/Logo"

const Splash = () => (
  <View style={styles.container}>
    <View />
    <Logo />
    <View />
  </View>
)

export default Splash

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.gray[400],
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SIZES.xl,
    position: "relative",
    paddingVertical: SIZES["4xl"],
  },
})
