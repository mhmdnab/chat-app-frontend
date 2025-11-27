/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        background: {
          DEFAULT: "#0d0d0d",
          soft: "#111111"
        },
        accent: {
          DEFAULT: "#22c55e",
          soft: "#16a34a",
          dark: "#065f46"
        }
      },
      boxShadow: {
        soft: "0 10px 40px rgba(0,0,0,0.35)"
      }
    }
  },
  plugins: []
};
