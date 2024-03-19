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
        },
      },
      boxShadow: {
        light: "0 4 8 0 rgba(0, 0, 0, 0.04)",
        card: "0 -10 20 5 rgba(0, 0, 0, 0.15)",
        "card-sm": "0 4 8 0 rgba(0, 0, 0, 0.04)",
      },
      fontFamily: {
        sans: ["Circular-Book"],
        "sans-book-italic": ["Circular-BookItalic"],
        "sans-medium": ["Circular-Medium"],
        "sans-bold": ["Circular-Bold"],
        "sans-black": ["Circular-Black"],
      },
    },
  },
  plugins: [],
}
