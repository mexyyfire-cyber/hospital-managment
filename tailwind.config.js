/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#12211c",
        paper: "#f6f3ec",
        pine: {
          50: "#eef4f1",
          100: "#d6e6dd",
          200: "#adccbb",
          300: "#7fae97",
          400: "#548f73",
          500: "#376e58",
          600: "#2a5745",
          700: "#224539",
          800: "#1b362d",
          900: "#122b23",
        },
        clay: "#c1663f",
        bone: "#e9e2d0",
      },
      fontFamily: {
        display: ["Georgia", "Cambria", "Times New Roman", "serif"],
        body: ["Inter", "Helvetica Neue", "Arial", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      borderRadius: {
        sm: "3px",
      },
    },
  },
  plugins: [],
};
