import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Outfit", "Inter", "system-ui", "-apple-system", "sans-serif"],
      },
      colors: {
        ink: "#1E293B",
        brand: {
          DEFAULT: "#16A34A",
          light: "#22C55E",
          dark: "#15803D",
          soft: "#DCFCE7",
        },
        surface: "#F5F5F5",
        mint: "#DCFCE7",
      },
      boxShadow: {
        soft: "0 12px 32px rgba(15, 23, 42, 0.06)",
        card: "0 4px 20px rgba(15, 23, 42, 0.05)",
      },
      keyframes: {
        marqueeScroll: {
          "0%": { transform: "translateX(0%)" },
          "100%": { transform: "translateX(-50%)" },
        },
      },
      animation: {
        marquee: "marqueeScroll 28s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
