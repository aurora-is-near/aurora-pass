export const COLORS = {
  black: "#000",
  secondary: "rgba(0,0,0,0.5)",
  white: "#fff",
  gray: {
    border: "#E1E1E1",
    light: "#F3F6F6",
    mid: "#E2E9E9",
    dark: "#7F7F7F",
  },
  green: {
    aurora: "#5DEB5A",
    auroraDark: "#1BC917",
    light: "#D2F5C6",
    mid: "#025442",
    dark: "#012A1F",
    mint: "#D6F8EF",
    darkMint: "#038B67",
  },
  red: "#EB5A5A",
  yellow: "#FFD370",
} as const

export const SIZES = {
  radius: {
    sm: 8,
    md: 12,
    lg: 16,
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
  sm: { fontSize: 13, lineHeight: 18, fontWeight: "500" },
  md: { fontSize: 15, lineHeight: 20, fontWeight: "500" },
  lg: { fontSize: 17, lineHeight: 20, fontWeight: "600" },
  xl: { fontSize: 21, lineHeight: 26, fontWeight: "600" },
  "2xl": { fontSize: 23, lineHeight: 28, fontWeight: "500" },
  "3xl": { fontSize: 30, lineHeight: 37, fontWeight: "500" },
  "4xl": { fontSize: 34, lineHeight: 42, fontWeight: "500" },
} as const

const appTheme = { COLORS, SIZES, FONTS }

export default appTheme
