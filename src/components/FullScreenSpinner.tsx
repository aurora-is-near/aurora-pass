import { StyleSheet, View } from "react-native"
import Spinner from "./Spinner"
import { COLORS } from "../constants/theme"

export const FullScreenSpinner = () => (
  <View style={styles.container}>
    <Spinner color={COLORS.gray[900]} />
  </View>
)

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
  },
})
