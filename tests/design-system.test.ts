import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";

/**
 * Design-system foundation scan (Orbit-adapted, DESIGN-SYSTEM.md).
 * File-scoped on purpose: it only reads the foundation files, so it passes
 * before (and while) other screens migrate onto the blocks.
 */
const read = (f: string) => readFileSync(f, "utf8");
const globals = read("app/globals.css");
const tailwind = read("tailwind.config.ts");
const ui = read("components/ui.tsx");
const modal = read("components/Modal.tsx");

function block(css: string, selector: string): string {
  const start = css.indexOf(`${selector} {`);
  expect(start, selector).toBeGreaterThanOrEqual(0);
  return css.slice(start, css.indexOf("\n}", start));
}
const light = block(globals, ":root");
const dark = block(globals, ".dark");

function triplet(cssBlock: string, token: string): [number, number, number] {
  const m = cssBlock.match(new RegExp(`--${token}:\\s*(\\d+)\\s+(\\d+)\\s+(\\d+)`));
  expect(m, `--${token}`).not.toBeNull();
  return [Number(m![1]), Number(m![2]), Number(m![3])];
}
function luminance([r, g, b]: [number, number, number]): number {
  const c = [r, g, b].map((v) => v / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
function contrast(a: [number, number, number], b: [number, number, number]): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const COLOR_TOKENS = [
  "canvas", "surface", "surface-2", "control", "control-hover", "line",
  "ink", "ink-2", "muted", "primary", "on-primary", "accent", "accent-ink",
  "ok", "ok-dot", "ok-tint", "warn", "warn-dot", "warn-tint",
  "bad", "bad-dot", "bad-tint",
];

describe("tokens", () => {
  it("every color token exists in both themes", () => {
    for (const token of COLOR_TOKENS) {
      expect(light, `light --${token}`).toContain(`--${token}:`);
      expect(dark, `dark --${token}`).toContain(`--${token}:`);
    }
  });

  it("surface steps match the Orbit values", () => {
    expect(triplet(dark, "canvas")).toEqual([14, 14, 16]); // #0e0e10
    expect(triplet(dark, "surface")).toEqual([22, 22, 24]); // #161618
    expect(triplet(dark, "surface-2")).toEqual([32, 32, 35]); // #202023
    expect(triplet(dark, "control")).toEqual([38, 38, 42]); // #26262a
    expect(triplet(dark, "ink")).toEqual([242, 242, 244]); // #f2f2f4
    expect(triplet(light, "canvas")).toEqual([242, 242, 244]); // #f2f2f4
    expect(triplet(light, "surface")).toEqual([255, 255, 255]);
    expect(triplet(light, "surface-2")).toEqual([242, 242, 244]);
    expect(triplet(light, "control")).toEqual([232, 232, 236]); // #e8e8ec
  });

  it("muted meta text is readable (>= 4.5:1) on surface and surface-2", () => {
    for (const theme of [light, dark]) {
      expect(contrast(triplet(theme, "muted"), triplet(theme, "surface"))).toBeGreaterThanOrEqual(4.5);
      expect(contrast(triplet(theme, "muted"), triplet(theme, "surface-2"))).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("legacy aliases map onto the new tokens in both themes", () => {
    for (const theme of [light, dark]) {
      expect(theme).toContain("--cream: var(--canvas)");
      expect(theme).toContain("--paper: var(--surface)");
      expect(theme).toContain("--bubble: var(--surface-2)");
      expect(theme).toContain("--leafdark: var(--ok)");
    }
  });

  it("radius and spacing tokens exist", () => {
    for (const decl of [
      "--r-sm: 12px", "--r: 12px", "--r-lg: 16px", "--r-xl: 24px",
      "--r-sheet: 28px", "--pill: 999px",
      "--space-1: 4px", "--space-2: 8px", "--space-4: 16px", "--space-9: 48px",
    ]) {
      expect(globals).toContain(decl);
    }
  });

  it("body is plain canvas, no radial gradients anywhere", () => {
    expect(globals).not.toContain("radial-gradient");
    expect(globals).toMatch(/body \{\s*\n\s*background: rgb\(var\(--canvas\)\);/);
  });

  it("type scale classes exist and weights cap at 600", () => {
    for (const cls of [".t-page", ".t-panel", ".t-row", ".t-body", ".t-meta", ".t-figure"]) {
      expect(globals).toContain(`${cls} {`);
    }
    expect(globals).toMatch(/\.font-extrabold[\s\S]*?font-weight: 600 !important/);
  });

  it("focus ring uses the accent; animations and contrast fixes stay", () => {
    expect(globals).toContain("outline: 2px solid rgb(var(--accent))");
    for (const kept of [
      ".anim-pop", ".anim-slide-up", ".anim-shake", ".confetti-piece",
      ".flip-inner", ".anim-heart-burst", "prefers-reduced-motion",
      "::placeholder", ".dark .chunk-ink", "@media print",
    ]) {
      expect(globals, kept).toContain(kept);
    }
  });

  it(".btn-chunky is a pill with a press shadow at weight 600 (soul feel)", () => {
    expect(globals).toMatch(/@layer components \{\s*\.btn-chunky \{ color: inherit; \}/);
    expect(globals).toContain(".btn-chunky { border-radius: var(--pill); }");
    const rule = globals.match(/\n\.btn-chunky \{([^}]*)\}/);
    expect(rule).not.toBeNull();
    expect(rule![1]).toContain("box-shadow: 0 2px 0"); // physical press depth, collapses on :active
    expect(rule![1]).toContain("font-weight: 600");
  });
});

describe("tailwind mapping", () => {
  it("exposes token colors, legacy aliases and moment colors", () => {
    for (const name of [
      "canvas", "surface", "surface2", "control", "controlHover", "line",
      "ink2", "muted", "primary", "onPrimary", "accent", "accentInk",
      "ok", "warn", "bad", "cream", "paper", "ink", "bubble", "leafdark",
      "leaf", "sun", "coral", "sky2", "grape",
    ]) {
      expect(tailwind, name).toMatch(new RegExp(`\\b${name}:`));
    }
  });

  it("shadow-card/chunky are none, shadow-float exists for floating things", () => {
    expect(tailwind).toContain('card: "none"');
    expect(tailwind).toContain('chunky: "none"');
    expect(tailwind).toMatch(/float: "0 /);
  });

  it("radius scale maps to the tokens", () => {
    for (const decl of [
      'sm: "var(--r-sm)"', 'r: "var(--r)"', 'lg: "var(--r-lg)"',
      'xl: "var(--r-xl)"', 'sheet: "var(--r-sheet)"', 'pill: "var(--pill)"',
    ]) {
      expect(tailwind).toContain(decl);
    }
  });
});

describe("ui blocks", () => {
  it("exports exactly the block set", () => {
    for (const name of [
      "Sheet", "Panel", "PanelTitle", "Card", "Row", "Figure", "Progress",
      "Meta", "Pill", "CountPill", "Btn", "Tabs", "Empty", "Field",
      "Segmented", "Heading",
    ]) {
      expect(ui, name).toMatch(new RegExp(`export function ${name}\\b`));
    }
  });

  it("keeps the legacy exports working", () => {
    for (const name of [
      "ChunkyButton", "GhostButton", "Stars", "Mascot", "Confetti",
      "FeedbackBanner", "SkeletonCards",
    ]) {
      expect(ui, name).toMatch(new RegExp(`export function ${name}\\b`));
    }
    expect(ui).toContain("export const ProgressBar = Progress");
    // Mascot bubble is neutral with no shadow; banner is tint + primary.
    expect(ui).toContain("bg-surface2 text-ink rounded-lg");
    expect(ui).not.toContain("shadow-card");
  });

  it("Btn variants and Pill tones are the documented set", () => {
    for (const variant of ["primary", "secondary", "outline", "small", "link", "danger", "icon"]) {
      expect(ui, variant).toContain(`"${variant}"`);
    }
    for (const tone of ["ok", "warning", "error", "neutral", "sky", "accent"]) {
      expect(ui, tone).toContain(`"${tone}"`);
      expect(globals, `.tone-${tone}`).toContain(`.tone-${tone} {`);
    }
  });
});

describe("modal + design page + doc", () => {
  it("modal uses tokens: surface, sheet radius, shadow-float only", () => {
    expect(modal).toContain('surfaceClassName = "bg-surface text-ink"');
    expect(modal).toContain("rounded-t-sheet sm:rounded-sheet");
    expect(modal).toContain("shadow-float");
    expect(modal).not.toContain("shadow-card");
    // Behaviour is untouched (full coverage in tests/ui-modal.test.ts).
    expect(modal).toContain("createPortal(");
    expect(modal).toContain('e.key === "Escape"');
  });

  it("/design exists, showcases blocks, toggles the layout theme key", () => {
    expect(existsSync("app/design/page.tsx")).toBe(true);
    const page = read("app/design/page.tsx");
    for (const name of [
      "Sheet", "Panel", "PanelTitle", "Card", "Row", "Figure", "Progress",
      "Meta", "Pill", "CountPill", "Btn", "Tabs", "Empty", "Field",
      "Segmented", "Heading", "Modal",
    ]) {
      expect(page, name).toContain(name);
    }
    expect(page).toContain('localStorage.setItem("frenchy-theme"');
    expect(page).toContain('classList.toggle("dark"');
    // Real Frenchy content, not lorem ipsum.
    expect(page).toContain("Start Today");
    expect(page).toContain("Passé composé");
  });

  it("DESIGN-SYSTEM.md documents direction, moments and migration", () => {
    expect(existsSync("DESIGN-SYSTEM.md")).toBe(true);
    const doc = read("DESIGN-SYSTEM.md");
    for (const phrase of [
      "Quiet chrome, rich moments", "Moments (the exception)",
      "Depth from steps, not shadows", "Migration notes", "/design",
    ]) {
      expect(doc, phrase).toContain(phrase);
    }
  });
});
