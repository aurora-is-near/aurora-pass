import { ReactNode } from "react"
import { Pressable, StyleSheet, ViewStyle } from "react-native"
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
      ...styles.button,
      opacity: disabled ? 0.5 : 1,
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
        ...styles.text,
        color: type === "primary" ? COLORS.white : COLORS.black,
        marginLeft: icon ? SIZES.spacing.sm : 0,
      }}
    >
      {children}
    </Text>
  </Pressable>
)

export default Button

const styles = StyleSheet.create({
  button: {
    position: "relative",
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    overflow: "hidden",
    width: "100%",
    borderRadius: SIZES.radius.lg,
    padding: SIZES.spacing.xl,
  },
  text: {
    fontSize: 17,
    fontWeight: "600",
  },
})
