import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        cream: "#FFF6E5",
        paper: "#FFFFFF",
        ink: "#1E2A32",
        leaf: "#2FBF71",
        leafdark: "#1E9E57",
        sun: "#FFC93C",
        coral: "#FF6B6B",
        sky2: "#3EC1D3",
        grape: "#7C5CBF",
        bubble: "#FFF1D6",
      },
      fontFamily: {
        sans: ["system-ui", "-apple-system", "'Segoe UI'", "Roboto", "'Helvetica Neue'", "sans-serif"],
      },
      boxShadow: {
        card: "0 3px 0 rgba(30,42,50,.10), 0 14px 30px -18px rgba(30,42,50,.45)",
        chunky: "0 4px 0 rgba(30,42,50,.25)",
      },
      borderRadius: { "4xl": "2rem" },
    },
  },
  plugins: [],
} satisfies Config;
