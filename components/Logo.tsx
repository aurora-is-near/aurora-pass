import { cloneElement } from "react"
import { View, Image, ViewStyle } from "react-native"
import { COLORS } from "../constants/theme"

const Logo = ({
  size = 110,
  color = "green",
  children,
  style,
}: {
  size?: number
  color?: "green" | "gray"
  children?: JSX.Element
  style?: ViewStyle
}) => (
  <View
    style={{
      alignItems: "center",
      justifyContent: "center",
      height: size,
      width: size,
      backgroundColor: color === "green" ? "#013F2D" : COLORS.gray.mid,
      borderRadius: size / 4,
      ...style,
    }}
  >
    {children ? (
      cloneElement(
        children,
        {
          style: {
            height: size / 2,
            width: size / 2,
          },
        },
        children
      )
    ) : (
      <Image
        source={require("../assets/AuroraTriangleGradient.png")}
        style={{
          height: size / 2,
          width: size / 2,
          resizeMode: "contain",
        }}
      />
    )}
  </View>
)

export default Logo
