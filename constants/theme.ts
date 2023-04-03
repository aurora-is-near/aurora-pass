export const COLORS = {
  black: "#000",
  secondary: "rgba(255,255,255,0.5)",
  white: "#fff",
  gray: {
    light: "#F3F6F6",
    mid: "#E2E9E9",
    dark: "#7F7F7F",
    text: "#585858",
  },
  green: {
    aurora: "#5DEB5A",
    auroraDark: "#1BC917",
    light: "#D2F5C6",
    mid: "#025442",
    dark: "#012A1F",
  },
  red: "#EB5A5A",
  yellow: {
    background: "#FFE2A1",
    mid: "#FFD370",
    dark: "#7A5600",
  },
} as const

export const SIZES = {
  radius: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    "2xl": 28,
    full: 9999,
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    "2xl": 30,
  },
} as const

export const FONTS = {
  sm: { fontSize: 13, lineHeight: 18 },
  md: { fontSize: 15, lineHeight: 20 },
  lg: { fontSize: 17, lineHeight: 22 },
  xl: { fontSize: 21, lineHeight: 26 },
  "2xl": { fontSize: 23, lineHeight: 28 },
  "3xl": { fontSize: 30, lineHeight: 37 },
  "4xl": { fontSize: 34, lineHeight: 42 },
} as const

export const FONTWEIGHTS = {
  light: "400",
  normal: "500",
  medium: "600",
  semibold: "700",
  bold: "800",
} as const

const appTheme = { COLORS, SIZES, FONTS, FONTWEIGHTS }

export default appTheme
