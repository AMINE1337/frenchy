import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { HOME_IMPORTANT, streetTargetForDeepLinkMode } from "../lib/home-important";
import { buildDeepLink, parseDeepLinkWithMode } from "../lib/notifications";
import { isFullInterview, scriptForTopic, youLines } from "../lib/shadowing";

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const guided = read("components/Guided.tsx");
const home = guided.slice(
  guided.indexOf("export function GuidedHome"),
  guided.indexOf("/* ---------------- Unified review"),
);
const page = read("app/page.tsx");
const street = read("components/Street.tsx");
const shadowing = read("components/StreetShadowing.tsx");

describe("home «مهم دابا» important features", () => {
  it("eight entries in order, story audio first, exact Darija labels", () => {
    expect(HOME_IMPORTANT.map((e) => e.id)).toEqual([
      "story-audio", "story-interview-day", "hands-free", "manutentionnaire-tour-full", "manutentionnaire-full", "cantinier-full", "listening", "shadowing",
    ]);
    expect(HOME_IMPORTANT.map((e) => e.title("darija"))).toEqual([
      "قصة بصوت حقيقي",
      "قصة نهار المقابلة",
      "وضع السماعات",
      "جولة المستودع",
      "مقابلة عامل مناولة كاملة",
      "مقابلة مطعم مدرسي كاملة",
      "السمع بصوت حقيقي",
      "عاود مع الصوت",
    ]);
    // pure Darija: no Latin letters in Darija titles/metas
    for (const e of HOME_IMPORTANT) {
      expect(e.title("darija")).not.toMatch(/[A-Za-z]/);
      expect(e.meta("darija")).not.toMatch(/[A-Za-z]/);
    }
  });

  it("sits on home above الأساسيات, below today's quest, one primary button kept", () => {
    expect(home).toContain("مهم دابا");
    expect(home).toContain("HOME_IMPORTANT.map");
    expect(home.indexOf("اقرأ دابا")).toBeLessThan(home.indexOf("مهم دابا"));
    expect(home.indexOf("مهم دابا")).toBeLessThan(home.indexOf("الأساسيات"));
    expect((home.match(/variant="primary"/g) ?? []).length).toBe(1);
    expect(home).not.toMatch(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/u);
  });

  it("each entry is one tap to its exact destination", () => {
    expect(HOME_IMPORTANT.map((e) => [e.view, e.targetId ?? null])).toEqual([
      ["story-audio", null],
      ["street-shadow-script", "story-interview-day"],
      ["street-hands-free", null],
      ["street-shadow-script", "manutentionnaire-tour-full"],
      ["street-shadow-script", "manutentionnaire-full"],
      ["street-shadow-script", "cantinier-full"],
      ["street-listening", null],
      ["street-shadowing", null],
    ]);
    // page routing maps those views to exact street targets
    expect(page).toContain('name === "street-listening"');
    expect(page).toContain('streetTarget: { name: "listening" }');
    expect(page).toContain('name === "street-shadowing"');
    expect(page).toContain('name === "street-shadow-script"');
    expect(page).toContain('streetTarget: { name: "shadowing", topic: id }');
    expect(page).toContain("initialTarget={view.streetTarget}");
    // street section lands on the target; shadowing opens the exact script
    expect(street).toContain('initialTarget.name !== "story-audio"');
    expect(street).toContain("initialTopic={view.topic}");
    expect(shadowing).toContain("scriptForTopic(initialTopic)");
    expect(shadowing).toContain("useState<ShadowScript | null>(initialScript)");
  });

  it("full-interview topics resolve to the real 32-question scripts", () => {
    for (const topic of ["manutentionnaire-full", "cantinier-full"]) {
      const script = scriptForTopic(topic);
      expect(script, topic).not.toBeNull();
      expect(isFullInterview(script!)).toBe(true);
      expect(youLines(script!).length).toBe(32);
    }
    expect(scriptForTopic("manutentionnaire-full")!.titleDarija).toBe("مقابلة عامل مناولة كاملة");
    expect(scriptForTopic("cantinier-full")!.titleDarija).toBe("مقابلة مطعم مدرسي كاملة");
    expect(scriptForTopic("nope")).toBeNull();
  });

  it("deep links ?go=oral&mode=… open the same exact destinations", () => {
    for (const e of HOME_IMPORTANT) {
      const parsed = parseDeepLinkWithMode(`?go=oral&mode=${e.deepLinkMode}`);
      expect(parsed?.target).toBe("oral");
      expect(parsed?.mode).toBe(e.deepLinkMode);
      expect(streetTargetForDeepLinkMode(parsed?.mode)).toEqual(e.streetTarget);
      expect(buildDeepLink("oral", e.deepLinkMode as never)).toBe(`/?go=oral&mode=${e.deepLinkMode}`);
    }
    expect(parseDeepLinkWithMode("?go=oral")?.mode).toBeUndefined();
    expect(parseDeepLinkWithMode("?go=scroll&mode=story")?.mode).toBe("story");
  });
});
