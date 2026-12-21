import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { lookupWord, storyTokenCoverage } from "../lib/lookup";
import {
  addToDictionary, dictionaryEntries, dictionaryReviewQueue, dictionaryStats,
  filterDictionary, gradeDictionaryCard, inputFromLookup, isInDictionary,
  removeFromDictionary, toggleDictionary,
} from "../lib/dictionary";
import { emptyProgress, mergeProgress } from "../lib/storage";
import { masterVerbs } from "../data/verb-master";
import { adjectives } from "../data/adjectives";
import { entretienDialogues, entretienKeyWords } from "../data/entretien";
import { EXPLORE_GROUPS } from "../lib/ux";
import { parseDeepLink } from "../lib/notifications";
import { levelCounts } from "../lib/level";
import { allGrammarLessons } from "../lib/lessons";

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

describe("قاموسي: lookup coverage", () => {
  it("easy-story token coverage >95% (chapters + Saison 1)", () => {
    const cov = storyTokenCoverage();
    expect(cov.total).toBeGreaterThan(9000);
    expect(cov.pct).toBeGreaterThan(95);
  });

  it("function words, elision, plurals and verb forms all gloss", () => {
    for (const w of ["le", "je", "vous", "pas", "avec", "aujourd'hui", "l'agence", "d'accord", "clients", "assiettes", "mangeait", "travaillais", "ponctuel", "nettoyage", "rappeler", "à", "où"]) {
      const r = lookupWord(w);
      expect(r.found, w).toBe(true);
      expect(r.darija.length, w).toBeGreaterThan(1);
      expect(r.english.length, w).toBeGreaterThan(0);
      expect(r.defFr.length, w).toBeGreaterThan(3);
      expect(r.pos.length, w).toBeGreaterThan(1);
    }
    expect(lookupWord("à").pos).toBe("préposition");
    expect(lookupWord("mangeait").canonical).toBe("manger");
    expect(lookupWord("clients").canonical).toContain("client");
  });

  it("unknown word: honest fallback, still saveable as candidate", () => {
    const r = lookupWord("xylophonezz");
    expect(r.found).toBe(false);
    expect(r.darija).toContain("قاموسك");
    const input = inputFromLookup(r, "test");
    expect(input.candidate).toBe(true);
  });

  it("every verb and adjective has translation + dictionary input", () => {
    for (const v of masterVerbs) {
      expect(v.darija.length, v.infinitive).toBeGreaterThan(1);
      expect(v.english.length, v.infinitive).toBeGreaterThan(1);
      expect(v.francais.length, v.infinitive).toBeGreaterThan(3);
      const r = lookupWord(v.infinitive);
      expect(r.found, v.infinitive).toBe(true);
      expect(r.pos, v.infinitive).toBe("verbe");
    }
    for (const a of adjectives) {
      expect(a.darija.length, a.masc).toBeGreaterThan(1);
      expect(a.english.length, a.masc).toBeGreaterThan(1);
      expect(a.francais.length, a.masc).toBeGreaterThan(3);
      const r = lookupWord(a.masc);
      expect(r.found, a.masc).toBe(true);
    }
  });

  it("entretien key words all gloss for the dictionary", () => {
    for (const d of entretienDialogues) {
      const words = entretienKeyWords(d);
      expect(words.length, d.id).toBeGreaterThan(2);
      for (const w of words) expect(lookupWord(w).found, `${d.id}:${w}`).toBe(true);
    }
  });
});

describe("قاموسي: save / SRS / filter / review", () => {
  const input = { fr: "rappeler", pos: "verbe", darija: "يعاود يعيط", english: "to call back", defFr: "téléphoner encore", source: "test" };

  it("add is idempotent, enrolls SRS, remove cleans both", () => {
    let s = addToDictionary(emptyProgress, input, 1000);
    expect(dictionaryEntries(s)).toHaveLength(1);
    expect(isInDictionary(s, "rappeler", "verbe")).toBe(true);
    expect(Object.keys(s.srs).some((k) => k.startsWith("dict-srs:"))).toBe(true);
    s = addToDictionary(s, input, 2000);
    expect(dictionaryEntries(s)).toHaveLength(1);
    const id = dictionaryEntries(s)[0].id;
    s = removeFromDictionary(s, id);
    expect(dictionaryEntries(s)).toHaveLength(0);
    expect(Object.keys(s.srs).some((k) => k.startsWith("dict-srs:"))).toBe(false);
  });

  it("toggle, filter by type + search, stats", () => {
    let s = toggleDictionary(emptyProgress, input, 1000);
    s = addToDictionary(s, { fr: "ponctuel", pos: "adjectif", darija: "كيوصل في الوقت", english: "punctual", defFr: "toujours à l'heure" }, 2000);
    s = addToDictionary(s, { fr: "nettoyage", pos: "nom", darija: "التنظيف", english: "cleaning", defFr: "rendre propre" }, 3000);
    expect(filterDictionary(dictionaryEntries(s), "", "verbe")).toHaveLength(1);
    expect(filterDictionary(dictionaryEntries(s), "", "adjectif")).toHaveLength(1);
    expect(filterDictionary(dictionaryEntries(s), "ponct", "tous")).toHaveLength(1);
    expect(filterDictionary(dictionaryEntries(s), "التنظيف", "tous")).toHaveLength(1);
    expect(dictionaryStats(s, 4000).total).toBe(3);
    s = toggleDictionary(s, input, 4000);
    expect(dictionaryEntries(s)).toHaveLength(2);
  });

  it("flashcard grading moves SRS due date (again=10min, good=ladder)", () => {
    let s = addToDictionary(emptyProgress, input, 0);
    const id = dictionaryEntries(s)[0].id;
    expect(dictionaryReviewQueue(s, 0)).toHaveLength(1);
    s = gradeDictionaryCard(s, id, "again", 10_000);
    expect(s.srs[`dict-srs:${id}`].dueAt).toBe(10_000 + 10 * 60_000);
    s = gradeDictionaryCard(s, id, "good", 20_000);
    expect(s.srs[`dict-srs:${id}`].dueAt).toBeGreaterThan(20_000 + 12 * 3600_000);
  });

  it("old/junk saves merge junk-safe", () => {
    expect(mergeProgress({}).myDictionary).toEqual({});
    const merged = mergeProgress({ myDictionary: { x: { fr: "mot", pos: "nom", darija: "كلمة", english: "word", defFr: "un mot", addedAt: 5 }, bad: { fr: 3 }, nope: "x" } });
    expect(Object.keys(merged.myDictionary)).toEqual(["x"]);
    expect(mergeProgress({ myDictionary: [1, 2] }).myDictionary).toEqual({});
  });

  it("Explore row + deep link + surfaces wired, no audio", () => {
    const learn = EXPLORE_GROUPS.find((g) => g.id === "learn")!;
    expect(learn.entries.map((e) => e.view)).toContain("dictionary");
    const speak = EXPLORE_GROUPS.find((g) => g.id === "speak")!;
    expect(speak.entries[0].count).toBe("18");
    expect(parseDeepLink("/?go=dictionary")).toBe("dictionary");
    expect(parseDeepLink("/?go=entretien")).toBe("entretien");
    for (const f of ["components/Dictionary.tsx", "components/Seasons.tsx", "components/ScrollFeed.tsx", "components/Entretien.tsx", "components/VerbMaster.tsx", "components/AdjectiveMaster.tsx", "components/Extras.tsx", "components/Sections.tsx"]) {
      const src = read(f);
      expect(src, f).toContain("AddToDictionaryButton");
      expect(src, f).not.toMatch(/speechSynthesis|SpeechRecognition|getUserMedia|AudioContext|new Audio/);
    }
    expect(read("components/Dictionary.tsx")).toContain("زيد للقاموس");
  });

  it("audit fix: level grammar counts include all 62 lessons", () => {
    const counts = levelCounts();
    const total = counts.A1.grammar + counts.A2.grammar + counts.B1.grammar + counts.B2.grammar;
    expect(total).toBe(allGrammarLessons().length);
    expect(total).toBe(62);
  });
});
