/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // BudyEat brand palette — warm, local, appetite-driven
        ember: {
          50: "#fff4ed",
          100: "#ffe4d3",
          400: "#ff8a4c",
          500: "#f5661e",
          600: "#e04f0f",
          700: "#ba3b0c",
        },
        ink: {
          900: "#1a1410",
          800: "#241c16",
          700: "#3a2e24",
        },
        leaf: {
          400: "#7ec488",
          500: "#4f9d5c",
          600: "#3a7c46",
        },
        sand: "#faf5ee",
      },
      fontFamily: {
        display: ["'Fraunces'", "serif"],
        body: ["'Inter'", "sans-serif"],
      },
      borderRadius: {
        blob: "2rem 1rem 2rem 1rem",
      },
    },
  },
  plugins: [],
};
