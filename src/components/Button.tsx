import { ReactNode } from "react"
import { Pressable, StyleSheet, Text, View, ViewStyle } from "react-native"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"
import Spinner from "./Spinner"

type Props = {
  children: string | string[]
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
          borderRadius: SIZES.sm,
          paddingVertical: SIZES.sm,
          paddingHorizontal: SIZES.md,
        },
        size === "md" && {
          borderRadius: SIZES.lg,
          padding: SIZES.xl,
          width: "100%",
        },
        type === "transparent" && { backgroundColor: "transparent" },
        type === "transparent-white" && { backgroundColor: "transparent" },
        type === "primary" && { backgroundColor: COLORS.auroraDark },
        type === "secondary" && { backgroundColor: COLORS.gray[300] },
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
            icon ? { marginLeft: SIZES.sm } : null,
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
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    position: "relative",
  },
  innerContainer: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
  },
  spinnerContainer: {
    position: "absolute",
  },
})
