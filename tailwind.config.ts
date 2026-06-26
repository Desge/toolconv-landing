import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f0f5ff",
          100: "#e0ebff",
          200: "#c7d7fe",
          300: "#a5b8fc",
          400: "#8197f8",
          500: "#4f6ef7",
          600: "#3b5de7",
          700: "#2d4cd4",
          800: "#1e3aa8",
          900: "#162a78",
        },
      },
    },
  },
  plugins: [],
};

export default config;
