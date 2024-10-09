type TransparentValue = 0 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900

export const COLORS = {
  black: "#000",
  white: "#fff",
  auroraLight: "#D7FBDA",
  aurora: "#5DEB5A",
  auroraDark: "#1BC917",
  transparentWhite: (opacity: TransparentValue) =>
    `rgba(255, 255, 255, ${opacity / 1000})`,
  transparentBlack: (opacity: TransparentValue) =>
    `rgba(0, 0, 0, ${opacity / 1000})`,
  gray: {
    100: "#F3F6F6",
    200: "#EBF0F0",
    300: "#E2E9E9",
    400: "#CACFCF",
    500: "#B1B4B4",
    600: "#989A9A",
    700: "#7F7F7F",
    800: "#6C6C6C",
    900: "#585858",
  },
  slate: {
    50: "#f8fafc",
    100: "#f1f5f9",
    200: "#e2e8f0",
    300: "#cbd5e1",
    400: "#94a3b8",
    500: "#64748b",
    600: "#475569",
    700: "#334155",
    800: "#1e293b",
    900: "#0f172a",
    950: "#020617",
  },
  green: {
    50: "#F3FEF3",
    100: "#DCFBDC",
    200: "#BAF6B9",
    300: "#8CF18A",
    400: "#5DEB5A",
    500: "#20DE1C",
    600: "#17A615",
    700: "#117C0F",
    800: "#0E680D",
    900: "#0B530A",
    950: "#013F2D",
  },
  rose: {
    50: "#fff1f2",
    100: "#ffe4e6",
    200: "#fecdd3",
    300: "#fda4af",
    400: "#fb7185",
    500: "#f43f5e",
    600: "#e11d48",
    700: "#be123c",
    800: "#9f1239",
    900: "#881337",
    950: "#4c0519",
  },
  yellow: {
    300: "#FFFAEC",
    400: "#FFE2A1",
    500: "#FFD370",
    600: "#7A5600",
    700: "#4A3502",
  },
} as const

export const SIZES = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  "2xl": 30,
  "3xl": 40,
  "4xl": 50,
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
