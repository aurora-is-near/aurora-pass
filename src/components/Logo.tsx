import { Image, View, ViewStyle } from "react-native"
import { COLORS } from "../constants/theme"

const Logo = ({ size = 110, style }: { size?: number; style?: ViewStyle }) => (
  <View
    style={{
      alignItems: "center",
      justifyContent: "center",
      height: size,
      width: size,
      backgroundColor: COLORS.green[600],
      borderRadius: size / 4,
      ...style,
    }}
  >
    <Image
      source={require("../images/AuroraTriangleGradient.png")}
      style={{
        height: size / 2,
        width: size / 2,
        resizeMode: "contain",
      }}
    />
  </View>
)

export default Logo
