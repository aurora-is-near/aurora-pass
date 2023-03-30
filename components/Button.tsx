import { ReactNode } from "react"
import { Pressable, StyleSheet, Text, View, ViewStyle } from "react-native"
import { SIZES, COLORS, FONTS, FONTWEIGHTS } from "../constants/theme"
import Spinner from "./Spinner"

type Props = {
  children: string
  icon?: ReactNode
  size?: "sm" | "md"
  fontSize?: "sm" | "md" | "lg"
  type?:
    | "primary"
    | "secondary"
    | "black"
    | "white"
    | "transparent"
    | "transparent-white"
  onPress: () => void
  loading?: boolean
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
  loading,
  disabled,
}: Props) => {
  const textColor = ["primary", "black", "transparent-white"].includes(type)
    ? COLORS.white
    : COLORS.black

  return (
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
        type === "transparent-white" && { backgroundColor: "transparent" },
        type === "primary" && { backgroundColor: COLORS.green.auroraDark },
        type === "secondary" && { backgroundColor: COLORS.gray.mid },
        type === "black" && { backgroundColor: COLORS.black },
        type === "white" && { backgroundColor: COLORS.white },
        style,
      ]}
      disabled={disabled || loading}
      onPress={onPress}
    >
      <View style={[styles.innerContainer, loading && { opacity: 0 }]}>
        {icon}
        <Text
          style={[
            FONTS[fontSize as keyof typeof FONTS],
            { fontWeight: FONTWEIGHTS.normal, color: textColor },
            icon ? { marginLeft: SIZES.spacing.sm } : null,
          ]}
        >
          {children}
        </Text>
      </View>
      {loading && (
        <View style={styles.spinnerContainer}>
          <Spinner color={textColor} />
        </View>
      )}
    </Pressable>
  )
}

export default Button

const styles = StyleSheet.create({
  button: {
    position: "relative",
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  innerContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  spinnerContainer: {
    position: "absolute",
  },
})
