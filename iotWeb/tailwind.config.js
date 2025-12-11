/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Roboto", "Arial", "sans-serif"],
      },
      colors: {
        primary: {
          DEFAULT: "#0072ff",
          light: "#00c6ff",
        },
        danger: "#e74c3c",
        warning: "#f39c12",
        success: "#2ecc71",
        bg: "#f0f2f5",
      },
    },
  },
  plugins: [],
};
