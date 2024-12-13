import type { ImageStyle, TextStyle, ViewStyle } from "react-native"

export const mergeStyles = <T extends {}>(
  styles: T | T[]
): ViewStyle & TextStyle & ImageStyle => {
  if (Array.isArray(styles)) {
    return styles.reduce((acc, entry) => {
      if (Array.isArray(entry)) {
        return { ...acc, ...mergeStyles(entry) }
      }

      if (typeof entry === "object") {
        return { ...acc, ...entry }
      }

      return acc
    }, {})
  }

  return styles
}
