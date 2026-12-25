import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const css = read("app/globals.css");
const page = read("app/page.tsx");
const ui = read("components/ui.tsx");
const handsFree = read("components/HandsFree.tsx");
const shadowing = read("components/StreetShadowing.tsx");

describe("mobile responsive 320/375/430", () => {
  it("no horizontal page overflow, text wraps, dvh + text-size guard", () => {
    expect(css).toContain("overflow-x: clip");
    expect(css).toContain("overflow-wrap: anywhere");
    expect(css).toContain("100dvh");
    expect(css).toContain("text-size-adjust: 100%");
    expect(css).toContain("--bottom-nav-h: 56px");
  });

  it("header wraps instead of clipping: language gets its own row under 480px, 44px icons", () => {
    expect(page).toContain("flex flex-wrap items-center");
    expect(page).toContain("order-3 basis-full justify-center min-[480px]:order-none");
    expect(page).not.toContain("w-10 min-[400px]:w-11 h-11");
    expect(page).toContain("pb-[env(safe-area-inset-bottom)]");
    expect(page).toContain("pt-[env(safe-area-inset-top)]");
  });

  it("shared primitives meet 44px tap targets", () => {
    expect(ui).not.toContain("min-h-[36px]");
    expect(ui).not.toContain("min-h-[40px]");
    expect(ui).toContain("min-h-[56px] items-center gap-3 w-full"); // Row
  });

  it("no sub-44px min-height tap targets anywhere in app/components", () => {
    const files = [
      ...readdirSync(new URL("../components", import.meta.url)).map((f) => `components/${f}`),
      "app/page.tsx",
    ].filter((f) => f.endsWith(".tsx"));
    for (const f of files) {
      const src = read(f);
      expect(src, f).not.toMatch(/min-h-\[(?:[0-3][0-9]|4[0-3])px\]/);
    }
  });

  it("hands-free sticky start sits above the bottom nav + safe area", () => {
    expect(handsFree).toContain(
      "sticky bottom-[calc(var(--bottom-nav-h)+env(safe-area-inset-bottom)+0.75rem)]",
    );
    expect(handsFree).not.toContain("sticky bottom-4");
    expect(handsFree).toContain("text-[2rem]"); // running phrase fits 320px
  });

  it("shadowing step pills wrap on tiny screens", () => {
    expect(shadowing).toContain("flex flex-wrap items-center justify-center gap-1.5");
  });

  it("feedback banner and tapped-word sheet clear the bottom nav", () => {
    expect(ui).toContain("bottom-[calc(var(--bottom-nav-h)+env(safe-area-inset-bottom))]");
    expect(read("components/Extras.tsx")).toContain("w-[calc(100vw-1.5rem)]");
  });

  it("dark mode tokens stay paired (no light-only surfaces in key screens)", () => {
    for (const src of [handsFree, shadowing, page]) {
      expect(src).not.toMatch(/bg-white|text-black/);
    }
    expect(css).toContain(".dark {");
    expect(read("components/StreetPlan.tsx")).toContain("top-[calc(6.75rem+env(safe-area-inset-top))]");
  });
});
