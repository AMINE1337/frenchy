import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { emptyProgress, mergeProgress, mergeSoul, type ProgressState } from "../lib/storage";
import {
  CHARACTERS, COMPANION_MOODS, DISTRICTS, REAL_MISSIONS, TITLES,
  coffeeAvailable, companionGreeting, companionMood, currentTitle,
  districtStates, earnedTitles, latestCallback, missionDoneToday, missionForDay,
  pendingUnlock, plantState, reactionLine, relationshipLevel, weakWord,
  withChoice, withCoffeeTaken, withDistrictSeen, withMissionComplete,
} from "../lib/soul";

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const base = (): ProgressState => structuredClone(emptyProgress);
const withUnits = (n: number): ProgressState => {
  const s = base();
  for (let i = 0; i < n; i++) s.unitProgress[`u-${i}`] = { done: true, best: 5 };
  return s;
};

describe("soul companion", () => {
  it("moods: night sleepy, morning happy, events win", () => {
    expect(COMPANION_MOODS).toEqual(["idle", "happy", "proud", "sleepy", "thinking", "celebrating"]);
    expect(companionMood(2)).toBe("sleepy");
    expect(companionMood(8)).toBe("happy");
    expect(companionMood(15)).toBe("idle");
    expect(companionMood(2, "finish")).toBe("celebrating");
    expect(companionMood(15, "correct")).toBe("happy");
    expect(companionMood(15, "wrong")).toBe("thinking");
  });

  it("greeting is contextual: time, yesterday, due, weak word, next step", () => {
    const s = base();
    s.learnedLog = [{ day: "2026-12-20", label: "x", at: 1 }];
    s.xpHistory = { "2026-12-20": 40 };
    const g = companionGreeting(s, "2026-12-21", 9, 3, "Top 30 verbes");
    expect(g.line.darija).toContain("صباح الخير");
    expect(g.line.darija).toContain("40 XP");
    expect(g.next.darija).toContain("Top 30 verbes");

    s.srs = {
      a: { id: "a", kind: "phrase", front: "je voudrais", back: "bghit", box: 1, dueAt: 0, lapses: 3, reviews: 4, enrolledAt: 0 },
    };
    expect(weakWord(s)).toEqual({ front: "je voudrais", misses: 3 });
    const g2 = companionGreeting(s, "2026-12-21", 15, 1, "x");
    expect(g2.line.darija).toContain("غلطتي فيها 3 مرات");
    expect(companionGreeting(s, "2026-12-21", 1, 0, "x").mood).toBe("sleepy");
  });

  it("reactions are gentle, Darija in Arabic script", () => {
    expect(reactionLine("wrong").darija).toContain("قريبة");
    expect(reactionLine("correct").darija).toMatch(/[\u0600-\u06FF]/);
    expect(reactionLine("finish").darija).toContain("فخور");
  });
});

describe("soul daily ritual", () => {
  it("36 missions, deterministic rotation", () => {
    expect(REAL_MISSIONS.length).toBeGreaterThanOrEqual(30);
    expect(missionForDay("2026-12-21")).toBe(missionForDay("2026-12-21"));
    const ids = new Set(Array.from({ length: 60 }, (_, i) =>
      missionForDay(`2026-${String(1 + Math.floor(i / 28)).padStart(2, "0")}-${String(1 + (i % 28)).padStart(2, "0")}`).id));
    expect(ids.size).toBeGreaterThan(10);
    for (const m of REAL_MISSIONS) expect(m.text.darija).toMatch(/[\u0600-\u06FF]/);
  });

  it("mission completion: XP once, idempotent, streak touched", () => {
    const s = withMissionComplete(base(), "2026-12-21");
    expect(missionDoneToday(s, "2026-12-21")).toBe(true);
    expect(s.xp).toBe(missionForDay("2026-12-21").xp);
    expect(s.streakLastDay).toBe("2026-12-21");
    expect(withMissionComplete(s, "2026-12-21").xp).toBe(s.xp);
  });

  it("coffee: morning or first open, gone once taken", () => {
    const s = base();
    expect(coffeeAvailable(s, "2026-12-21", 8)).toBe(true);
    expect(coffeeAvailable(s, "2026-12-21", 20)).toBe(true); // first open
    const seen = { ...s, soul: { ...s.soul, lastSeenDay: "2026-12-21" } };
    expect(coffeeAvailable(seen, "2026-12-21", 20)).toBe(false);
    const taken = withCoffeeTaken(s, "2026-12-21");
    expect(coffeeAvailable(taken, "2026-12-21", 8)).toBe(false);
  });

  it("plant grows by streak, wilts gently when missed, never dies", () => {
    const s = base();
    expect(plantState(s, "2026-12-21").stage).toBe(0);
    s.streakCount = 8; s.streakLastDay = "2026-12-21";
    expect(plantState(s, "2026-12-21")).toMatchObject({ stage: 3, wilted: false, streak: 8 });
    s.streakLastDay = "2026-12-18";
    const wilted = plantState(s, "2026-12-21");
    expect(wilted.wilted).toBe(true);
    expect(wilted.stage).toBe(3); // thirsty, not reset to zero
    s.streakCount = 40; s.streakLastDay = "2026-12-21";
    expect(plantState(s, "2026-12-21").stage).toBe(5);
  });
});

describe("soul Paris world", () => {
  it("districts unlock by unit progress, one current, rest locked/done", () => {
    expect(DISTRICTS.map((d) => d.id)).toEqual(
      ["quartier", "marche", "gare", "restaurant", "agence", "banque", "universite", "paris"]);
    const start = districtStates(base());
    expect(start[0].state).toBe("current");
    expect(start.slice(1).every((d) => d.state === "locked")).toBe(true);

    const mid = districtStates(withUnits(5));
    expect(mid.find((d) => d.district.id === "quartier")?.state).toBe("done");
    expect(mid.find((d) => d.district.id === "restaurant")?.state).toBe("current");
    expect(mid.find((d) => d.district.id === "agence")?.state).toBe("locked");

    const end = districtStates(withUnits(32));
    expect(end.every((d) => d.state === "done")).toBe(true);
    for (const d of DISTRICTS) {
      expect(d.links.length).toBeGreaterThan(0);
      expect(CHARACTERS.some((c) => c.id === d.characterId)).toBe(true);
    }
  });

  it("unlock scene pending once, then seen", () => {
    const s = withUnits(1);
    expect(pendingUnlock(s)?.id).toBe("marche");
    const seen = withDistrictSeen(s, "marche");
    expect(pendingUnlock(seen)).toBeNull();
    expect(pendingUnlock(base())).toBeNull(); // home district is no surprise
  });

  it("characters warm up from real activity + choices", () => {
    const s = base();
    expect(relationshipLevel(s, "nadia")).toBe(0);
    s.entretienProgress = { a: { best: 90, done: true, attempts: 2 }, b: { best: 80, done: true, attempts: 1 } };
    expect(relationshipLevel(s, "nadia")).toBeGreaterThan(0);
    const withC = withChoice(s, "ch:0", "nadia", "نادية باقية كتذكر", 5);
    expect(relationshipLevel(withC, "nadia")).toBeGreaterThan(relationshipLevel(s, "nadia"));
    expect(CHARACTERS.map((c) => c.name)).toEqual(["Lina", "Karim", "Mme Leroy", "Sophie", "Yassine", "Nadia"]);
  });

  it("choices persist and callback is the latest", () => {
    let s = withChoice(base(), "a:0", "Karim", "أول اختيار", 1);
    s = withChoice(s, "b:0", "Lina", "ثاني اختيار", 2);
    expect(latestCallback(s)).toEqual({ character: "Lina", line: "ثاني اختيار" });
  });

  it("titles earned from real milestones", () => {
    expect(currentTitle(base()).id).toBe("arrive");
    const s = withUnits(16);
    s.entretienProgress = {
      a: { best: 90, done: true, attempts: 1 }, b: { best: 90, done: true, attempts: 1 },
      c: { best: 90, done: true, attempts: 1 },
    };
    const earned = earnedTitles(s).map((t) => t.id);
    expect(earned).toContain("pret-entretien");
    expect(earned).toContain("parisien");
    expect(TITLES.find((t) => t.id === "premier-appel")?.label.darija).toBe("أول مكالمة");
  });
});

describe("soul persistence + feel guards", () => {
  it("old saves and junk soul merge safely", () => {
    expect(mergeProgress({ xp: 10 }).soul).toEqual(
      { missionDone: {}, coffeeDays: [], seenDistricts: [], choices: {}, lastSeenDay: null });
    const junk = mergeSoul({ missionDone: { "2026-12-21": "bonjour", bad: 3 }, coffeeDays: ["x", "2026-12-21"],
      seenDistricts: ["marche", 4], choices: { k: { character: "Lina", line: "y", at: "z" }, bad: 1 },
      lastSeenDay: "nope" });
    expect(junk.missionDone).toEqual({ "2026-12-21": "bonjour" });
    expect(junk.coffeeDays).toEqual(["2026-12-21"]);
    expect(junk.seenDistricts).toEqual(["marche"]);
    expect(junk.choices.k.at).toBe(0);
    expect(junk.lastSeenDay).toBeNull();
    expect(mergeSoul(null).missionDone).toEqual({});
    expect(mergeSoul("junk").coffeeDays).toEqual([]);
  });

  it("reduced-motion + haptics guarded, fox is SVG not emoji", () => {
    const css = read("app/globals.css");
    expect(css).toContain("soul-fox-eyes");
    expect(css).toContain("@media (prefers-reduced-motion: reduce)");
    expect(css).toContain(".soul-fly-dict");
    const soulLib = read("lib/soul.ts");
    expect(soulLib).toContain("prefers-reduced-motion");
    expect(soulLib).toContain("navigator.vibrate");
    const fox = read("components/SoulFox.tsx");
    expect(fox).toContain("<svg");
    expect(fox).not.toContain("🦊");
    expect(read("components/ui.tsx")).toContain("SoulFox");
  });

  it("home keeps calm budget: companion + ritual, one primary, no emoji", () => {
    const guided = read("components/Guided.tsx");
    const home = guided.slice(guided.indexOf("export function GuidedHome"), guided.indexOf("/* ---------------- Unified review"));
    expect((home.match(/variant="primary"/g) ?? []).length).toBe(1);
    expect(home).toContain("CompanionBubble");
    expect(home).toContain("قهوة الصباح");
    expect(home).toContain("مهمة اليوم الحقيقية");
    expect(home).toContain("StreakPlant");
    expect(home).not.toMatch(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/u);
    const curriculum = read("components/Curriculum.tsx");
    expect(curriculum).toContain("ParisMap");
    expect(curriculum).toContain("DistrictUnlockScene");
    expect(curriculum).toContain("CharactersRow");
  });
});
