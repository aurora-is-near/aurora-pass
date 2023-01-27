import { ReactNode } from "react"
import { Pressable, ViewStyle } from "react-native"
import { SIZES, COLORS } from "../constants/theme"
import Text from "./Text"

type Props = {
  children: string
  icon?: ReactNode
  type?: "primary" | "transparent"
  onPress: () => void
  disabled?: boolean
  style?: ViewStyle
}

const Button = ({
  children,
  icon,
  type = "primary",
  onPress,
  style,
  disabled,
}: Props) => (
  <Pressable
    style={{
      position: "relative",
      justifyContent: "center",
      alignItems: "center",
      flexDirection: "row",
      overflow: "hidden",
      width: "100%",
      opacity: disabled ? 0.5 : 1,
      borderRadius: SIZES.radius.lg,
      padding: 20,
      backgroundColor:
        type === "transparent" ? "transparent" : COLORS.green.auroraDark,
      ...style,
    }}
    disabled={disabled}
    onPress={onPress}
  >
    {icon}
    <Text
      style={{
        color: COLORS.white,
        fontSize: 17,
        fontWeight: "600",
        marginLeft: icon ? SIZES.spacing.sm : 0,
      }}
    >
      {children}
    </Text>
  </Pressable>
)

export default Button
