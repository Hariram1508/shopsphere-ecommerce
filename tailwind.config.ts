import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: { extend: { colors: { ink: "#172033", brand: "#5b55e7", mint: "#dff7ed" }, boxShadow: { soft: "0 12px 40px rgba(23,32,51,.08)" } } },
  plugins: []
};
export default config;
