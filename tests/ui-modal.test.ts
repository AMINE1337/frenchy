import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

/**
 * UI modal regression scan (Amine screenshot, 2026-12-20).
 * Root cause: LevelBadge sits inside the sticky header, whose
 * `backdrop-blur` (backdrop-filter) makes the header the containing
 * block for fixed descendants — the `fixed inset-0` level sheet was
 * trapped in the header box (narrow, cut off, backdrop not covering,
 * close unreachable). Every dialog must portal to <body> via Modal.
 */
const read = (f: string) => readFileSync(f, "utf8");
const modal = read("components/Modal.tsx");
const levelPicker = read("components/LevelPicker.tsx");
const page = read("app/page.tsx");
const seasons = read("components/Seasons.tsx");
const scrollFeed = read("components/ScrollFeed.tsx");
const guided = read("components/Guided.tsx");
const globals = read("app/globals.css");

describe("Modal component", () => {
  it("portals to document.body, escaping filtered/transformed ancestors", () => {
    expect(modal).toContain('from "react-dom"');
    expect(modal).toContain("createPortal(");
    expect(modal).toContain("document.body");
  });

  it("is a full-viewport dialog above toasts/header (z scale documented)", () => {
    expect(modal).toContain("fixed inset-0 z-[70]");
    expect(modal).toContain("bg-black/60");
    expect(modal).toContain("backdrop-blur");
    expect(modal).toContain('role="dialog"');
    expect(modal).toContain('aria-modal="true"');
    expect(modal).toContain("aria-label={label}");
    // z scale: modal > toast > feed > header/nav
    expect(modal).toContain("z-[60]");
    expect(modal).toContain("z-30");
  });

  it("panel caps at 92dvh with sticky header/close and internal scroll", () => {
    expect(modal).toContain("max-h-[92dvh] flex flex-col");
    expect(modal).toContain("overflow-y-auto");
    expect(modal).toContain("shrink-0 flex items-center"); // sticky header slot
    expect(modal).toContain("✕");
    expect(modal).toContain("footer");
  });

  it("closes on Esc and backdrop click only (not panel clicks)", () => {
    expect(modal).toContain('e.key === "Escape"');
    expect(modal).toContain("e.target === e.currentTarget");
  });

  it("locks body scroll and restores the previous value", () => {
    expect(modal).toContain("previousOverflow = document.body.style.overflow");
    expect(modal).toContain('document.body.style.overflow = "hidden"');
    expect(modal).toContain("document.body.style.overflow = previousOverflow");
  });

  it("focuses first focusable, traps Tab, restores focus on close", () => {
    expect(modal).toContain("querySelector<HTMLElement>(FOCUSABLE)");
    expect(modal).toContain('e.key !== "Tab"');
    expect(modal).toContain("previouslyFocused.focus");
  });
});

describe("level sheet", () => {
  it("LevelSheet renders through Modal, not a trapped fixed div", () => {
    expect(levelPicker).toContain('import { Modal } from "./Modal"');
    expect(levelPicker).toContain("<Modal");
    expect(levelPicker).not.toContain("fixed inset-0");
  });

  it("keeps counts, mastery and recommended badge for all levels", () => {
    expect(levelPicker).toContain("LEVELS.map");
    expect(levelPicker).toContain("levelCounts()");
    expect(levelPicker).toContain("levelMastery(state)");
    expect(levelPicker).toContain("recommendedLevel(state)");
  });

  it("exposes optional onOpenCurriculum with the parcours footer button", () => {
    expect(levelPicker).toContain("onOpenCurriculum?: () => void");
    expect(levelPicker).toContain("🗺️ Parcours par niveau");
    expect(levelPicker).toContain("footer={onOpenCurriculum ?");
    // footer button: neutral secondary Btn (Orbit chrome)
    expect(levelPicker).toContain('variant="secondary"');
  });

  it("header is neutral canvas, no backdrop filter trap", () => {
    // Orbit redesign removed backdrop-blur from header; portal remains.
    expect(page).toMatch(/<header className="sticky top-0 z-30 bg-canvas/);
    expect(page).not.toMatch(/<header[^"]*backdrop-blur/);
    expect(page).toContain("<LevelBadge");
  });
});

describe("search + toasts in app/page.tsx", () => {
  it("search overlay uses Modal (top placement, input in header slot)", () => {
    expect(page).toContain('import { Modal } from "../components/Modal"');
    expect(page).toContain('placement="top"');
    expect(page).not.toContain('aria-label="Search">');
  });

  it("toasts stack top-center below the desktop header, above mobile nav", () => {
    expect(page).toContain("z-[60] pointer-events-none");
    expect(page).toContain("md:top-[7.75rem]"); // below row+nav header, clears Explore
    expect(page).toContain("md:bottom-auto");
    expect(page).toContain("bottom-[calc(4.75rem+env(safe-area-inset-bottom))]");
    expect(page).toContain("left-1/2 -translate-x-1/2");
    // no toast may sit at the old bottom-center desktop spot over the CTA
    expect(page).not.toContain("md:bottom-8");
  });

  it("update toast is dismissible and only its buttons take clicks", () => {
    expect(page).toContain('variant="secondary" className="pointer-events-auto');
    expect(page).toContain("onClick={() => setUpdateReady(null)}");
    expect(page).toContain("SKIP_WAITING");
  });

  it("header never truncates brand/level/lang (320 / 1024 / 1440)", () => {
    expect(page).toContain("whitespace-nowrap"); // Frenchy wordmark
    expect(page).not.toContain("tracking-tight truncate");
    expect(page).toContain("shrink-0"); // brand, level badge, lang group
  });
});

describe("other sheets use the same Modal rules", () => {
  it("Seasons tap-word sheet portals via Modal with Esc/backdrop close", () => {
    expect(seasons).toContain('import { Modal } from "./Modal"');
    expect(seasons).toContain("backdropClassName=\"bg-transparent\"");
    expect(seasons).not.toContain("fixed inset-x-0 bottom-0 z-50");
  });

  it("ScrollFeed summary portals via Modal above the z-40 feed root", () => {
    expect(scrollFeed).toContain('import { Modal } from "./Modal"');
    expect(scrollFeed).toContain("onClose={dismissSummary}");
    expect(scrollFeed).not.toContain("fixed inset-0 z-30");
  });
});

describe("primary button text stays visible", () => {
  it("Guided session button is the one primary Btn with label", () => {
    expect(guided).toContain('<Btn variant="primary"');
    expect((guided.match(/variant="primary"/g) ?? []).length).toBeGreaterThanOrEqual(1);
    expect(guided).toContain("Start Today's Session");
  });

  it(".btn-chunky color:inherit is layered so text-white utilities win", () => {
    // Unlayered, it would come after Tailwind utilities in the built
    // CSS and override text-white, blanking primary button labels.
    expect(globals).toMatch(/@layer components \{\s*\.btn-chunky \{ color: inherit; \}/);
  });

  it("no bg-leaf/bg-coral button in touched files lacks explicit text", () => {
    for (const [name, src] of Object.entries({ levelPicker, page, seasons, scrollFeed })) {
      for (const line of src.split("\n")) {
        if (/bg-(leaf|coral)\b/.test(line) && !/bg-(leaf|coral)\//.test(line)) {
          expect(line, `${name}: ${line.trim()}`).toContain("text-white");
        }
      }
    }
  });
});
