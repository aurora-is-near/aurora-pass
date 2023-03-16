import { Image, StyleSheet, View } from "react-native"
import { COLORS, SIZES } from "../constants/theme"
import { SafeAreaView } from "react-native-safe-area-context"

const Splash = () => (
  <SafeAreaView style={styles.container}>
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
    <View />
  </SafeAreaView>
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
  logoContainer: {
    position: "absolute",
    top: "50%",
    height: 110,
    width: 110,
    borderRadius: SIZES.radius["2xl"],
    backgroundColor: "#013F2D",
    alignItems: "center",
    justifyContent: "center",
  },
})
