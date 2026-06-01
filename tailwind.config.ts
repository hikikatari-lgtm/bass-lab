import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        gold: {
          DEFAULT: "#d4af37",
          light: "#e8c766",
          dark: "#b8941f",
        },
        ink: {
          DEFAULT: "#0a0a0b",
          card: "#16161a",
          border: "#2a2a30",
        },
        // フレットボードのドット色（度数別）
        degree: {
          root: "#ef4444",
          third: "#d4af37",
          fifth: "#3b82f6",
          seventh: "#22c55e",
          other: "#d1d5db",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
