import type { Config } from "tailwindcss";

export default {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Theme-aware surfaces/text: values live in CSS variables (globals.css)
        // so .dark on <html> flips the whole app.
        cream: "rgb(var(--cream) / <alpha-value>)",
        paper: "rgb(var(--paper) / <alpha-value>)",
        ink: "rgb(var(--ink) / <alpha-value>)",
        bubble: "rgb(var(--bubble) / <alpha-value>)",
        leaf: "#2FBF71",
        leafdark: "#1E9E57",
        sun: "#FFC93C",
        coral: "#FF6B6B",
        sky2: "#3EC1D3",
        grape: "#7C5CBF",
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
