const { COLORS } = require("./src/constants/theme")

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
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
        light: "0 4px 8px 0 rgba(0, 0, 0, 0.04)",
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
