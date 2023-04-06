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
    backgroundColor: COLORS.gray.light,
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SIZES.spacing.xl,
    position: "relative",
    paddingVertical: 50,
  },
})
