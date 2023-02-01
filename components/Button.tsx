import { ReactNode } from "react"
import { Pressable, StyleSheet, Text, ViewStyle } from "react-native"
import { SIZES, COLORS, FONTS, FONTWEIGHTS } from "../constants/theme"

type Props = {
  children: string
  icon?: ReactNode
  size?: "sm" | "md"
  fontSize?: "sm" | "md" | "lg"
  type?: "primary" | "secondary" | "black" | "transparent"
  onPress: () => void
  disabled?: boolean
  style?: ViewStyle
}

const Button = ({
  children,
  icon,
  size = "md",
  fontSize = "lg",
  type = "primary",
  onPress,
  style,
  disabled,
}: Props) => (
  <Pressable
    style={[
      styles.button,
      disabled && { opacity: 0.5 },
      size === "sm" && {
        borderRadius: SIZES.radius.sm,
        paddingVertical: SIZES.spacing.sm,
        paddingHorizontal: SIZES.spacing.md,
      },
      size === "md" && {
        borderRadius: SIZES.radius.lg,
        padding: SIZES.spacing.xl,
        width: "100%",
      },
      type === "transparent" && { backgroundColor: "transparent" },
      type === "primary" && { backgroundColor: COLORS.green.auroraDark },
      type === "secondary" && { backgroundColor: COLORS.gray.mid },
      type === "black" && { backgroundColor: COLORS.black },
      style,
    ]}
    disabled={disabled}
    onPress={onPress}
  >
    {icon}
    <Text
      style={[
        FONTS[fontSize as keyof typeof FONTS],
        { fontWeight: FONTWEIGHTS.normal },
        ["primary", "black"].includes(type)
          ? { color: COLORS.white }
          : { color: COLORS.black },
        icon ? { marginLeft: SIZES.spacing.sm } : null,
      ]}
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
  },
})
