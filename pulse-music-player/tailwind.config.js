/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        bg: "#1d1f23",
        ink: "#bec2c8",
        accent: "#dc0000",
      },
      borderRadius: {
        glass: "24px",
      },
    },
  },
  plugins: [],
};