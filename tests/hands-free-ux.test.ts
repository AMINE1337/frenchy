import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { HOME_IMPORTANT, streetTargetForDeepLinkMode } from "../lib/home-important";
import { parseDeepLinkWithMode } from "../lib/notifications";

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

// Shadowing was removed completely (2026-12-26, user request).
describe("shadowing removed completely", () => {
  it("home مهم دابا keeps only day audio + story audio + listening", () => {
    expect(HOME_IMPORTANT.map((e) => e.id)).toEqual(["day-audio", "story-audio", "listening"]);
    expect(HOME_IMPORTANT.map((e) => e.title("darija"))).toEqual(["نهاري بصوتي", "قصة بصوت حقيقي", "السمع بصوت حقيقي"]);
    for (const e of HOME_IMPORTANT) {
      expect(e.title("darija")).not.toMatch(/[A-Za-z]/);
      expect(e.meta("darija")).not.toMatch(/[A-Za-z]/);
    }
  });
  it("no shadowing/hands-free entry points anywhere in UI code", () => {
    for (const f of ["app/page.tsx", "components/Street.tsx", "components/Guided.tsx", "components/Extras.tsx", "components/Seasons.tsx", "components/StreetListening.tsx", "lib/home-important.ts", "lib/notifications.ts", "lib/listening.ts"]) {
      const src = read(f);
      expect(src, f).not.toMatch(/StreetShadowing|HandsFree|street-shadowing|street-hands-free|street-shadow-script|عاود مع الصوت|وضع السماعات|جولة المستودع|قصة نهار المقابلة/);
      expect(src, f).not.toMatch(/"shadowing"|"hands-free"|"shadow"/);
    }
  });
  it("player components and libs are inert stubs, imported nowhere", () => {
    for (const f of ["components/StreetShadowing.tsx", "components/HandsFree.tsx", "lib/shadowing.ts", "lib/hands-free.ts", "data/shadowing.ts"]) {
      expect(read(f).length, f).toBeLessThan(400);
    }
  });
  it("old deep links no longer resolve to shadowing", () => {
    for (const mode of ["shadowing", "hands-free", "manutentionnaire-full", "cantinier-full", "manutentionnaire-tour-full", "story-interview-day"]) {
      expect(parseDeepLinkWithMode(`?go=oral&mode=${mode}`)?.mode, mode).toBeUndefined();
      expect(streetTargetForDeepLinkMode(mode), mode).toBeNull();
    }
    expect(parseDeepLinkWithMode("?go=oral&mode=listening")?.mode).toBe("listening");
    expect(parseDeepLinkWithMode("?go=oral&mode=story-audio")?.mode).toBe("story-audio");
    expect(streetTargetForDeepLinkMode("listening")).toEqual({ name: "listening" });
  });
  it("listening and entretien trainer remain", () => {
    expect(read("components/Street.tsx")).toContain("StreetListening");
    expect(read("components/Street.tsx")).toContain("السمع بصوت حقيقي");
    expect(read("components/Entretien.tsx").length).toBeGreaterThan(1000);
    expect(read("components/StoryAudio.tsx")).toContain("قصة بصوت حقيقي");
  });
});
