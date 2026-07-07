/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#0F1620",
          900: "#151F2C",
          800: "#1E2A3A",
          700: "#2A3A4D",
        },
        ember: {
          50: "#FFF3EE",
          100: "#FFE3D6",
          400: "#FF8F66",
          500: "#F97144",
          600: "#E85A2C",
          700: "#C6461F",
        },
        mist: {
          50: "#F7F9FB",
          100: "#EEF2F6",
          200: "#E2E8F0",
        },
      },
      fontFamily: {
        display: [
          "Segoe UI",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "sans-serif",
        ],
        body: [
          "Inter var",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
      },
      boxShadow: {
        card: "0 1px 2px rgba(15, 22, 32, 0.04), 0 8px 24px -8px rgba(15, 22, 32, 0.10)",
      },
    },
  },
  plugins: [],
};
