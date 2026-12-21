import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import {
  streetCategories, streetDialogues, streetPhrases, streetStories,
} from "../data/street";
import {
  allStreetPhrases, categoryMastery, checkStreetTyped, fastRecallItems,
  filterStreetPhrases, rightLevelQuestions, roleplayLines, streetMissionForDay,
  streetStats, withStreetMissionDone, withStreetPhraseKnown, withStreetResult,
  withStreetStoryResult,
} from "../lib/street";
import { normalizeFr } from "../lib/evaluate";
import { emptyProgress, mergeProgress } from "../lib/storage";
import { mergeProgressStates } from "../lib/sync-merge";

const LATIN_WORD = /[A-Za-zÀ-ÖØ-öø-ÿ]{2,}/;

describe("street French content (phase 1)", () => {
  it("has 10 categories, 300+ authored phrases, 30 dialogues, 10 stories", () => {
    expect(streetCategories).toHaveLength(10);
    expect(streetPhrases.length).toBeGreaterThanOrEqual(300);
    expect(streetDialogues).toHaveLength(30);
    expect(streetStories).toHaveLength(10);
    for (const cat of streetCategories) {
      expect(streetPhrases.filter((p) => p.category === cat.id).length, cat.id)
        .toBeGreaterThanOrEqual(30);
      expect(streetDialogues.filter((d) => d.category === cat.id), cat.id).toHaveLength(3);
    }
  });

  it("every phrase has safe + street + register + meaning + when + example", () => {
    const ids = new Set<string>();
    const forms = new Set<string>();
    for (const p of streetPhrases) {
      expect(ids.has(p.id), p.id).toBe(false);
      ids.add(p.id);
      const form = normalizeFr(p.street);
      expect(forms.has(form), p.street).toBe(false);
      forms.add(form);
      expect(p.safe.trim().length).toBeGreaterThan(0);
      expect(p.street.trim().length).toBeGreaterThan(0);
      expect(["safe", "street", "understand"]).toContain(p.register);
      expect(p.meaningDarija.trim().length).toBeGreaterThan(0);
      expect(p.meaningEn.trim().length).toBeGreaterThan(0);
      expect(p.whenDarija.trim().length).toBeGreaterThan(0);
      expect(p.example.trim().length).toBeGreaterThan(0);
    }
    const stats = streetStats();
    expect(stats.byRegister.safe).toBeGreaterThan(0);
    expect(stats.byRegister.street).toBeGreaterThan(0);
    expect(stats.byRegister.understand).toBeGreaterThan(0);
  });

  it("merged pool reuses oral + chunks and dedupes by street form", () => {
    expect(allStreetPhrases.length).toBeGreaterThan(streetPhrases.length);
    expect(allStreetPhrases.length).toBeGreaterThanOrEqual(600);
    const forms = allStreetPhrases.map((p) => normalizeFr(p.street));
    expect(new Set(forms).size).toBe(forms.length);
    expect(allStreetPhrases.some((p) => p.id.startsWith("oral:"))).toBe(true);
    expect(allStreetPhrases.some((p) => p.id.startsWith("chunk:"))).toBe(true);
    for (const cat of streetCategories) {
      expect(filterStreetPhrases({ category: cat.id }).length, cat.id).toBeGreaterThanOrEqual(30);
    }
    expect(filterStreetPhrases({ register: "understand" }).every((p) => p.register === "understand")).toBe(true);
    expect(filterStreetPhrases({ query: "chuis" }).length).toBeGreaterThan(0);
  });

  it("dialogues are 4-6 lines and user lines are never understand-only", () => {
    for (const d of streetDialogues) {
      expect(d.lines.length, d.id).toBeGreaterThanOrEqual(4);
      expect(d.lines.length, d.id).toBeLessThanOrEqual(6);
      expect(d.lines.some((l) => l.speaker === "user"), d.id).toBe(true);
      for (const line of d.lines) {
        if (line.speaker === "user") expect(line.register, `${d.id}: ${line.fr}`).not.toBe("understand");
      }
      const rp = roleplayLines(d);
      expect(rp.length).toBe(d.lines.filter((l) => l.speaker === "user").length);
      for (const r of rp) expect(r.chunks.length).toBeGreaterThan(0);
    }
  });

  it("stories have scenes, register notes, a choice, cliffhanger, key phrases", () => {
    for (const s of streetStories) {
      expect(s.scenes.length, s.id).toBeGreaterThanOrEqual(8);
      expect(s.scenes.some((sc) => sc.registerNoteDarija), s.id).toBe(true);
      expect(s.choice.options.length, s.id).toBeGreaterThanOrEqual(2);
      expect(s.cliffhangerDarija.trim().length).toBeGreaterThan(0);
      expect(s.keyPhrases.length).toBeGreaterThanOrEqual(3);
    }
  });

  it("Darija explanations are pure Arabic script (no French loanwords)", () => {
    const darijaStrings: string[] = [
      ...streetCategories.flatMap((c) => [c.titleDarija, c.descDarija]),
      ...streetPhrases.flatMap((p) => [p.meaningDarija, p.whenDarija]),
      ...streetDialogues.flatMap((d) => [
        d.titleDarija, d.settingDarija,
        ...d.lines.map((l) => l.noteDarija ?? ""),
      ]),
      ...streetStories.flatMap((s) => [
        s.titleDarija, s.placeDarija, s.cliffhangerDarija, s.choice.questionDarija,
        ...s.scenes.map((sc) => sc.registerNoteDarija ?? ""),
        ...s.choice.options.flatMap((o) => [o.textDarija, o.consequenceDarija]),
      ]),
    ];
    for (const text of darijaStrings) {
      // Quoted taught French (« … ») is allowed; explanation outside is not.
      const outsideQuotes = text.replace(/«[^»]*»/g, "");
      expect(LATIN_WORD.test(outsideQuotes), text).toBe(false);
    }
  });
});

describe("street training (phase 2)", () => {
  it("right-level: boss/stranger get safe, friend gets street", () => {
    let seed = 42;
    const rng = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
    const qs = rightLevelQuestions(8, rng);
    expect(qs).toHaveLength(8);
    for (const q of qs) {
      expect(q.options).toContain(q.answer);
      expect(q.options.length).toBeGreaterThanOrEqual(2);
      if (q.audience === "friend") expect(q.answer).toBe(q.phrase.street);
      else expect(q.answer).toBe(q.phrase.safe);
      expect(q.phrase.register).toBe("street");
    }
  });

  it("fast recall excludes understand-only and typed check forgives accents", () => {
    const items = fastRecallItems(8, () => 0.37);
    expect(items).toHaveLength(8);
    for (const item of items) expect(item.phrase.register).not.toBe("understand");
    expect(checkStreetTyped("chuis creve", ["Chuis crevé."]).correct).toBe(true);
    expect(checkStreetTyped("je suis fatigué", ["Chuis crevé.", "Je suis fatigué."]).correct).toBe(true);
    expect(checkStreetTyped("", ["Chuis crevé."]).correct).toBe(false);
    expect(checkStreetTyped("chuis", ["Chuis crevé, je rentre."]).close).toBe(false);
  });

  it("daily mission is sayable, deterministic, and grants XP once", () => {
    const m1 = streetMissionForDay("2026-12-21");
    const m2 = streetMissionForDay("2026-12-21");
    expect(m1.phrase.id).toBe(m2.phrase.id);
    expect(m1.phrase.register).not.toBe("understand");
    const done = withStreetMissionDone(emptyProgress, "2026-12-21");
    expect(done.streetMissionDone["2026-12-21"]).toBe(m1.phrase.id);
    expect(done.xp).toBe(emptyProgress.xp + 15);
    expect(done.streetSeen).toContain(m1.phrase.id);
    const again = withStreetMissionDone(done, "2026-12-21");
    expect(again.xp).toBe(done.xp);
  });

  it("known phrase enrolls in SRS and mastery counts it", () => {
    const phrase = streetPhrases[0];
    const next = withStreetPhraseKnown(emptyProgress, phrase, 1000);
    expect(next.streetSeen).toContain(phrase.id);
    expect(next.srs[`street:${phrase.id}`]?.front).toBe(phrase.street);
    const mastery = categoryMastery(next, phrase.category);
    expect(mastery.seen).toBe(1);
    expect(mastery.total).toBeGreaterThanOrEqual(30);
  });

  it("results persist through mergeProgress and cloud sync merge", () => {
    let s = withStreetResult(emptyProgress, "friends", 80, 50);
    s = withStreetStoryResult(s, streetStories[0].id, 100, 30);
    expect(s.streetProgress.friends.done).toBe(true);
    expect(s.streetStoriesProgress[streetStories[0].id].best).toBe(100);
    const reloaded = mergeProgress(JSON.parse(JSON.stringify(s)));
    expect(reloaded.streetProgress.friends.best).toBe(80);
    expect(reloaded.streetStoriesProgress[streetStories[0].id].done).toBe(true);
    const junk = mergeProgress({ streetProgress: "x", streetSeen: [1, "a", "a"], streetMissionDone: { bad: 3 } });
    expect(junk.streetProgress).toEqual({});
    expect(junk.streetSeen).toEqual(["a"]);
    expect(junk.streetMissionDone).toEqual({});
    const merged = mergeProgressStates(emptyProgress, s);
    expect(merged.streetProgress.friends.best).toBe(80);
  });

  it("section is wired: oral view renders StreetSection, explore count present", () => {
    const page = readFileSync("app/page.tsx", "utf8");
    expect(page).toContain("StreetSection");
    expect(page).toContain('case "oral"');
    const ux = readFileSync("lib/ux.ts", "utf8");
    expect(ux).toContain("فرنسية الشارع والعبارات");
    const comp = readFileSync("components/Street.tsx", "utf8");
    expect(comp).toContain("AddToDictionaryButton");
    expect(comp).toContain("lookupWord");
    expect(comp).not.toMatch(/speechSynthesis|SpeechRecognition|new Audio/);
  });
});
