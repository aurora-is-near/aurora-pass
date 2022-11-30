import { TextStyle, StyleSheet, Text as RNText } from "react-native"

type Props = {
  children?: string | number
  align?: "left" | "center" | "right"
  size?: "xl" | "lg" | "md" | "sm" | "xs"
  color?:
    | "primary"
    | "secondary"
    | "highlight"
    | "reversed"
    | "success"
    | "destructive"
  weight?: "100" | "200" | "300" | "400" | "500" | "600" | "700" | "800" | "900"
  style?: TextStyle
  [rest: string]: any
}

const Text = ({
  children,
  size = "md",
  color = "primary",
  align = "left",
  weight = "500",
  style,
  ...rest
}: Props) => (
  <RNText
    style={{
      fontWeight: weight,
      textAlign: align,
      ...styles[size],
      ...styles[color],
      ...style,
    }}
    {...rest}
  >
    {children}
  </RNText>
)

export default Text

const styles = StyleSheet.create({
  xl: {
    fontSize: 24,
  },
  lg: {
    fontSize: 18,
  },
  md: {
    fontSize: 16,
  },
  sm: {
    fontSize: 14,
  },
  xs: {
    fontSize: 12,
  },
  primary: {
    color: "#fff",
  },
  secondary: {
    color: "#97B9A2",
  },
  highlight: {
    color: "#06B6D4",
  },
  reversed: {
    color: "#000",
  },
  success: {
    color: "#14532D",
  },
  destructive: {
    color: "#EB5A5A",
  },
})
