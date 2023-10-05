import { Pressable, StyleSheet, Text } from "react-native"
import { ReactNode } from "react"
import ChevronRightIcon from "../icons/ChevronRightIcon"
import { COLORS, FONTS, FONTWEIGHTS, SIZES } from "../constants/theme"

export const SettingsButton = ({
  children,
  showBorder,
  onPress,
  type,
}: {
  children: ReactNode
  showBorder?: boolean
  onPress: () => void
  type?: "default" | "destructive"
}) => (
  <Pressable
    onPress={onPress}
    style={[
      styles.button,
      showBorder && { borderBottomWidth: 1, borderColor: COLORS.gray[300] },
    ]}
  >
    <Text
      style={[
        styles.buttonText,
        type === "destructive" && styles.destructiveButtonText,
      ]}
    >
      {children}
    </Text>
    <ChevronRightIcon
      color={COLORS.gray[900]}
      style={{ width: SIZES.md, height: SIZES.md }}
    />
  </Pressable>
)

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    backgroundColor: COLORS.white,
    flexDirection: "row",
    justifyContent: "space-between",
    padding: SIZES.lg,
  },
  buttonText: {
    ...FONTS.lg,
    fontWeight: FONTWEIGHTS.normal,
    lineHeight: FONTS.lg.fontSize,
  },
  destructiveButtonText: {
    color: COLORS.red["600"],
  },
})
