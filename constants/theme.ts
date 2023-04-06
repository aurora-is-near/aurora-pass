export const COLORS = {
  black: "#000",
  white: "#fff",
  aurora: "#5DEB5A",
  auroraDark: "#1BC917",
  transparent: {
    100: "rgba(0,0,0,0.1)",
    200: "rgba(0,0,0,0.2)",
    300: "rgba(0,0,0,0.3)",
    400: "rgba(0,0,0,0.4)",
    500: "rgba(0,0,0,0.5)",
    600: "rgba(0,0,0,0.6)",
    700: "rgba(0,0,0,0.7)",
    800: "rgba(0,0,0,0.8)",
    900: "rgba(0,0,0,0.9)",
  },
  gray: {
    400: "#F3F6F6",
    500: "#E2E9E9",
    600: "#7F7F7F",
    700: "#585858",
  },
  green: {
    400: "#D2F5C6",
    500: "#025442",
    600: "#013F2D",
    700: "#012A1F",
  },
  red: {
    400: "#EB5A5A",
    500: "#F63D3D",
  },
  yellow: {
    400: "#FFE2A1",
    500: "#FFD370",
    600: "#7A5600",
  },
} as const

export const SIZES = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  "2xl": 30,
  full: 9999,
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
