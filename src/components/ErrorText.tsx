import { StyleSheet, Text } from "react-native"
import { COLORS, FONTS, FONTWEIGHTS } from "../constants/theme"

type ErrorTextProps = {
  children: string;
}

const ErrorText = ({ children }: ErrorTextProps) => (
  <Text style={styles.text}>{children}</Text>
)

export default ErrorText

const styles = StyleSheet.create({
  text: {
    ...FONTS.md,
    color: COLORS.red[500],
    fontWeight: FONTWEIGHTS.semibold,
  }
})
