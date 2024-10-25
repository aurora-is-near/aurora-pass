/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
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
