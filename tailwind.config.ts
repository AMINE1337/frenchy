import type { Config } from "tailwindcss";

/**
 * Frenchy design tokens (Orbit-adapted, see DESIGN-SYSTEM.md).
 * Quiet neutral chrome, rich moments: chrome colors come from CSS
 * variables in app/globals.css so `.dark` on <html> flips the whole app.
 * Moment colors (leaf/sun/coral/sky2/grape) stay as fixed hex for Scroll,
 * Games, tense highlights and story identity — never for chrome.
 */
const v = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Surfaces in steps + hairlines
        canvas: v("canvas"),
        surface: v("surface"),
        surface2: v("surface-2"),
        control: v("control"),
        controlHover: v("control-hover"),
        line: v("line"),
        // Text: three roles
        ink: v("ink"),
        ink2: v("ink-2"),
        muted: v("muted"),
        // The one main action, and the accent
        primary: v("primary"),
        onPrimary: v("on-primary"),
        accent: v("accent"),
        accentInk: v("accent-ink"),
        // States (bare = text, -dot = fills, -tint = pill/banner bg)
        ok: v("ok"),
        okDot: v("ok-dot"),
        okTint: v("ok-tint"),
        warn: v("warn"),
        warnDot: v("warn-dot"),
        warnTint: v("warn-tint"),
        bad: v("bad"),
        badDot: v("bad-dot"),
        badTint: v("bad-tint"),
        sky: v("sky"),
        skyDot: v("sky-dot"),
        skyTint: v("sky-tint"),
        // Legacy aliases, mapped onto the tokens above so existing
        // classes keep working while screens migrate screen by screen.
        cream: v("canvas"),
        paper: v("surface"),
        bubble: v("surface-2"),
        leafdark: v("ok"),
        // Moment colors only (Scroll/Games/tense/story identity).
        // Hex literals: tests/contrast.test.ts pins white-text contrast.
        leaf: "#178A4C",
        sun: "#FFC93C",
        coral: "#D63A3A",
        sky2: "#12809A",
        grape: "#7C5CBF",
      },
      fontFamily: {
        sans: ["system-ui", "-apple-system", "'Segoe UI'", "Roboto", "'Helvetica Neue'", "sans-serif"],
      },
      boxShadow: {
        // Depth comes from surface steps, not shadows. Legacy shadow
        // utilities become no-ops; only floating things cast shadow-float
        // (modal, toast, feedback banner).
        card: "none",
        chunky: "none",
        float: "0 16px 48px -12px rgba(0,0,0,.35), 0 4px 16px rgba(0,0,0,.18)",
      },
      borderRadius: {
        sm: "var(--r-sm)",
        r: "var(--r)",
        lg: "var(--r-lg)",
        xl: "var(--r-xl)",
        sheet: "var(--r-sheet)",
        pill: "var(--pill)",
        // Legacy card/sheet radius, folded onto the sheet token.
        "4xl": "var(--r-sheet)",
      },
    },
  },
  plugins: [],
} satisfies Config;
