import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { EXPLORE_GROUPS, MERGED_VIEWS, NAV_DESTINATIONS, destinationForView } from "../lib/ux";
import { parseDeepLinkWithMode } from "../lib/notifications";

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const guided = read("components/Guided.tsx");
const sections = read("components/Sections.tsx");
const page = read("app/page.tsx");
const curriculum = read("components/Curriculum.tsx");

describe("ux reorganization: 3 destinations", () => {
  it("nav is exactly اليوم / الطريق / اكتشف", () => {
    expect(NAV_DESTINATIONS.map((d) => d.name)).toEqual(["home", "curriculum", "explore"]);
    expect(NAV_DESTINATIONS.map((d) => d.label("darija"))).toEqual(["اليوم", "الطريق", "اكتشف"]);
    expect(page).toContain("grid-cols-3");
    expect(page).not.toContain("grid-cols-5");
  });

  it("every view highlights one of the 3 destinations", () => {
    expect(destinationForView("home")).toBe("home");
    expect(destinationForView("session")).toBe("home");
    expect(destinationForView("curriculum")).toBe("curriculum");
    for (const v of ["scroll", "dialogues", "progress", "games", "stories", "ana", "verbs", "lab"]) {
      expect(destinationForView(v)).toBe("explore");
    }
  });

  it("deep links still parse (scroll story/ana modes intact)", () => {
    expect(parseDeepLinkWithMode("?go=scroll&mode=story")?.target).toBe("scroll");
    expect(parseDeepLinkWithMode("?go=scroll&mode=ana")?.mode).toBe("ana");
    expect(parseDeepLinkWithMode("?go=verbs")?.target).toBe("verbs");
  });
});

describe("home element budget", () => {
  const home = guided.slice(guided.indexOf("export function GuidedHome"), guided.indexOf("/* ---------------- Unified review"));

  it("one primary button, essentials rows, no cards/descriptions/mascot", () => {
    expect((home.match(/variant="primary"/g) ?? []).length).toBe(1);
    expect(home).not.toContain("<Card");
    expect(home).not.toContain("Mascot");
    expect(home).not.toContain("Panel");
    expect(home).toContain("الأساسيات");
    expect(home).toContain("اقرأ دابا");
    for (const view of ["verbs", "reading", "ana", "stories"]) {
      expect(home).toContain(`"${view}"`);
    }
  });

  it("no emoji on home", () => {
    expect(home).not.toMatch(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/u);
  });
});

describe("explore grouped rows", () => {
  it("groups in read/speak/learn/play/tools order, entries unique", () => {
    expect(EXPLORE_GROUPS.map((g) => g.id)).toEqual(["read", "speak", "learn", "play", "tools"]);
    const views = EXPLORE_GROUPS.flatMap((g) => g.entries.map((e) => e.view));
    expect(new Set(views).size).toBe(views.length);
    expect(views).toContain("scroll");
    expect(views).toContain("games");
    expect(views).toContain("progress");
  });

  it("duplicates merged, not separate entries", () => {
    const views = EXPLORE_GROUPS.flatMap((g) => g.entries.map((e) => e.view));
    for (const merged of Object.keys(MERGED_VIEWS)) {
      expect(views).not.toContain(merged);
      expect(views).toContain(MERGED_VIEWS[merged]);
    }
    // merged sections reachable from their parent
    expect(read("components/Lab.tsx")).toContain("onOpenMethods");
    expect(read("components/Reading.tsx")).toContain("onOpenPronunciation");
    expect(read("components/Extras.tsx")).toContain("onOpenPhrasebook");
  });

  it("explore renders rows only: no cards, no descriptions, no emoji", () => {
    const explore = sections.slice(sections.indexOf("export function HomeTab"), sections.indexOf("/* ---------------- categories"));
    expect(explore).not.toContain("<Card");
    expect(explore).not.toContain("meta=");
    expect(explore).not.toMatch(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/u);
    expect(explore).toContain("EXPLORE_GROUPS");
  });
});

describe("path", () => {
  it("done units hidden by default with a show-done toggle, next highlighted", () => {
    expect(curriculum).toContain("showDone");
    expect(curriculum).toContain("بين اللي سالا");
    expect(curriculum).toContain("ابدأ هنا");
    expect(curriculum).not.toContain("SPIRAL_NOTE");
  });

  it("game map: connected nodes, current pulses, done check, unit %", () => {
    expect(curriculum).toContain("anim-node-pulse");
    expect(curriculum).toContain("nodeState");
    expect(curriculum).toContain("unitPct");
    expect(curriculum).toContain("left-[19px]"); // connected rail
    const css = read("app/globals.css");
    expect(css).toContain("@keyframes node-pulse");
    expect(css).toContain("prefers-reduced-motion");
  });

  it("home HUD one line + basics mini-bars, reward screen stars/confetti-lite", () => {
    expect(guided).toContain("hud(state, today)");
    expect(guided).toContain("basicsProgress");
    expect(guided).toContain("sessionStars");
    expect(guided).toContain("Confetti pieces={24}");
    expect(guided).toContain("اللي جاي"); // next unlock
  });
});

describe("screenshot bug fixes 2026-12-21", () => {
  it("entretien is first in Speak, level pill only in header", () => {
    const speak = EXPLORE_GROUPS.find((g) => g.id === "speak")!;
    expect(speak.entries[0].view).toBe("entretien");
    const home = guided.slice(guided.indexOf("export function GuidedHome"), guided.indexOf("/* ---------------- Unified review"));
    expect(home).not.toContain("LevelBadge");
    expect(page).toContain("LevelBadge");
  });
  it("desktop wider, focus ring keyboard-only, explore two columns", () => {
    expect(page).toContain("lg:max-w-6xl");
    expect(read("app/globals.css")).toContain("button:focus:not(:focus-visible)");
    expect(sections).toContain("md:grid-cols-2");
    expect(guided).toContain("lg:grid-cols-[1.15fr_.85fr]");
  });
  it("stories hub calm rows: no big emoji/play buttons/subtitle descriptions", () => {
    const seasons = read("components/Seasons.tsx");
    const hub = seasons.slice(seasons.indexOf("export function SeasonsHub"), seasons.indexOf("/* ---------------- clickable"));
    expect(hub).not.toContain("text-5xl");
    expect(hub).not.toContain("▶️");
    expect(hub).not.toContain("season.titleEn");
    expect(hub).not.toContain("ch.titleEn");
  });
  it("path steps numbered, first highlighted", () => {
    expect(curriculum).toContain("<Step n={1} active />");
    expect(curriculum).toContain("اختبار الوحدة");
  });
});
