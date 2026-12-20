import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { CARD_GRADIENTS } from "../lib/feed";

/**
 * Dark-mode contrast regression scan.
 * Root bug (Amine screenshot): `bg-white text-ink` — ink flips to near-white
 * in .dark, so white panels got white text. Same for `bg-sun text-ink`.
 * Fixed surfaces must pair an explicit background with an explicit,
 * non-flipping foreground (or theme surface + theme ink together).
 */

function tsxFiles(dir: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...tsxFiles(p));
    else if (name.endsWith(".tsx")) out.push(p);
  }
  return out;
}

const files = [...tsxFiles("app"), ...tsxFiles("components")];
const lines = files.flatMap((f) =>
  readFileSync(f, "utf8").split("\n").map((text, i) => ({ f, n: i + 1, text })),
);

function luminance(hex: string): number {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
function contrastWithWhite(hex: string): number {
  return 1.05 / (luminance(hex) + 0.05);
}

describe("dark mode contrast", () => {
  it("no flipping ink text on fixed light panels (screenshot bug)", () => {
    const bad = lines.filter(({ text }) =>
      /bg-white\s+text-ink|bg-sun(\s|\/70)[^"]*text-ink\b/.test(text) &&
      !text.includes("text-[#1E2A32]"),
    );
    expect(bad.map((b) => `${b.f}:${b.n}`)).toEqual([]);
  });

  it("every solid bg-white with text pairs explicit dark text", () => {
    const bad = lines.filter(({ text }) =>
      /\bbg-white\b/.test(text) &&
      !/bg-white\//.test(text) &&
      !text.includes("text-[#1E2A32]") &&
      !text.includes("h-full bg-white") && // progress bar fill, no text
      !text.includes("rounded-full bg-white shadow"), // toggle knob, no text
    );
    expect(bad.map((b) => `${b.f}:${b.n} ${b.text.trim()}`)).toEqual([]);
  });

  it("every solid bg-sun with text pairs explicit dark text", () => {
    const bad = lines.filter(({ text }) =>
      /\bbg-sun\b/.test(text) &&
      !/bg-sun\//.test(text) &&
      !text.includes("text-[#1E2A32]") &&
      !text.includes("rounded-full bg-sun transition"), // progress bar, no text
    );
    expect(bad.map((b) => `${b.f}:${b.n} ${b.text.trim()}`)).toEqual([]);
  });

  it("no very low opacity ink text", () => {
    const bad = lines.filter(({ text }) => /text-ink\/(30|40|50)\b/.test(text));
    expect(bad.map((b) => `${b.f}:${b.n}`)).toEqual([]);
  });

  it("scroll card gradients keep white text readable (>= 3.5:1, large bold)", () => {
    for (const [kind, pair] of Object.entries(CARD_GRADIENTS)) {
      for (const hex of pair) {
        expect(contrastWithWhite(hex), `${kind} ${hex}`).toBeGreaterThanOrEqual(3.5);
      }
    }
  });

  it("brand button colors keep white text readable (>= 4:1)", () => {
    const cfg = readFileSync("tailwind.config.ts", "utf8");
    for (const name of ["leaf", "coral", "sky2", "grape"]) {
      const m = cfg.match(new RegExp(`${name}:\\s*"(#[0-9A-Fa-f]{6})"`));
      expect(m, name).not.toBeNull();
      expect(contrastWithWhite(m![1]), `${name} ${m![1]}`).toBeGreaterThanOrEqual(4);
    }
  });

  it("placeholder + dark chunk brightening rules exist", () => {
    const css = readFileSync("app/globals.css", "utf8");
    expect(css).toContain("::placeholder");
    expect(css).toContain(".dark .chunk-ink");
    expect(css).toContain("--leafdark");
  });
});
