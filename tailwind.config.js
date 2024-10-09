const { COLORS } = require("./src/constants/theme")

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        slate: {
          50: COLORS.slate[50],
          100: COLORS.slate[100],
          200: COLORS.slate[200],
          300: COLORS.slate[300],
          400: COLORS.slate[400],
          500: COLORS.slate[500],
          600: COLORS.slate[600],
          700: COLORS.slate[700],
          800: COLORS.slate[800],
          900: COLORS.slate[900],
          950: COLORS.slate[950],
        },
        green: {
          50: COLORS.green[50],
          100: COLORS.green[100],
          200: COLORS.green[200],
          300: COLORS.green[300],
          400: COLORS.green[400],
          500: COLORS.green[500],
          600: COLORS.green[600],
          700: COLORS.green[700],
          800: COLORS.green[800],
          900: COLORS.green[900],
          950: COLORS.green[950],
        },
        rose: {
          50: COLORS.rose[50],
          100: COLORS.rose[100],
          200: COLORS.rose[200],
          300: COLORS.rose[300],
          400: COLORS.rose[400],
          500: COLORS.rose[500],
          600: COLORS.rose[600],
          700: COLORS.rose[700],
          800: COLORS.rose[800],
          900: COLORS.rose[900],
          950: COLORS.rose[950],
        },
      },
      boxShadow: {
        light: "0 4 8 0 rgba(0, 0, 0, 0.04)",
        card: "0 -10 20 5 rgba(0, 0, 0, 1)",
      },
      fontFamily: {
        sans: ["CircularStd-Book"],
        "sans-book-italic": ["CircularStd-BookItalic"],
        "sans-medium": ["CircularStd-Medium"],
        "sans-bold": ["CircularStd-Bold"],
        "sans-black": ["CircularStd-Black"],
      },
    },
  },
  plugins: [],
}
