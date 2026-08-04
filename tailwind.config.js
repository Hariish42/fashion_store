/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        maroon: { DEFAULT: "#7A1E2B", dark: "#5A1520", light: "#9C2C3B" },
        gold: { DEFAULT: "#C9A227", light: "#E6C965" },
        cream: "#FBF6EE",
      },
      fontFamily: {
        display: ['"Playfair Display"', "serif"],
        sans: ["Inter", "sans-serif"],
      },
    },
  },
  plugins: [],
};
