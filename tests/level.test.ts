import { describe, expect, it } from "vitest";
import { allWords, categories } from "../data/content";
import { levelVocab } from "../data/vocab-levels";
import { grammarLessons } from "../data/grammar";
import { conjugateExtended, masterVerbs, verbById } from "../data/verb-master";
import {
  LEVELS, currentLevel, difficultyFor, grammarLevel, levelCounts, levelMastery,
  placementLevel, recommendedLevel, sortByLevel, withLevel, wordLevel,
} from "../lib/level";
import { emptyProgress, mergeProgress } from "../lib/storage";
import { normalizeFr } from "../lib/evaluate";
import { bossParams, gameTenses, genBoss } from "../lib/games";
import { generateFeed, levelBoost } from "../lib/feed";
import { reviewQuestion } from "../lib/guided";

describe("level packs", () => {
  it("A2 +200, B1 +200, B2 +150, unique vs core and each other, complete fields", () => {
    expect(levelVocab.A2).toHaveLength(200);
    expect(levelVocab.B1).toHaveLength(200);
    expect(levelVocab.B2).toHaveLength(150);
    const core = new Set(allWords.filter((w) => !w.level).map((w) => normalizeFr(w.fr.replace(/^(le|la|les|l'|un|une|des)\s+/i, ""))));
    const seen = new Set<string>();
    for (const lvl of ["A2", "B1", "B2"] as const) {
      for (const w of levelVocab[lvl]) {
        const key = normalizeFr(w.fr.replace(/^(le|la|les|l'|un|une|des)\s+/i, ""));
        expect(core.has(key), `${lvl} dup of core: ${w.fr}`).toBe(false);
        expect(seen.has(key), `${lvl} dup in packs: ${w.fr}`).toBe(false);
        seen.add(key);
        for (const f of [w.fr, w.darija, w.english, w.exampleFr, w.exampleEn, w.definitionFr]) {
          expect(f.trim().length, w.fr).toBeGreaterThanOrEqual(2);
        }
        expect(categories.some((c) => c.id === w.categoryId), w.fr).toBe(true);
      }
    }
    expect(allWords).toHaveLength(1445);
  });

  it("grammar: 42 lessons tagged, new A2/B1/B2 complete", () => {
    expect(grammarLessons).toHaveLength(42);
    const byLevel = Object.fromEntries(LEVELS.map((l) => [l, grammarLessons.filter((g) => grammarLevel(g) === l).length]));
    expect(byLevel.A2).toBeGreaterThanOrEqual(19); // 15 core A2 + 4 new
    expect(byLevel.B1).toBe(5);
    expect(byLevel.B2).toBe(5);
    for (const id of ["imparfait-vs-passe-compose", "conditionnel-present", "subjonctif-present", "conditionnel-passe", "nominalisation"]) {
      const l = grammarLessons.find((g) => g.id === id);
      expect(l, id).toBeTruthy();
      expect(l!.questions).toHaveLength(6);
    }
  });

  it("counts per level are real and sum to totals", () => {
    const c = levelCounts();
    expect(LEVELS.reduce((n, l) => n + c[l].words, 0)).toBe(allWords.length);
    expect(c.B1.words).toBeGreaterThanOrEqual(200);
    expect(c.B2.words).toBe(150);
    expect(c.A1.words).toBeGreaterThan(400);
    expect(LEVELS.reduce((n, l) => n + c[l].grammar, 0)).toBe(62); // all grammar lessons, incl. gx- expansion
  });
});

describe("conditionnel + subjonctif generation", () => {
  const je = (id: string, tense: "conditionnel" | "subjonctif") =>
    conjugateExtended(verbById[id], tense)[0];
  it("irregular samples correct", () => {
    expect(je("etre", "conditionnel")).toBe("serais");
    expect(je("avoir", "conditionnel")).toBe("aurais");
    expect(je("aller", "conditionnel")).toBe("irais");
    expect(je("faire", "conditionnel")).toBe("ferais");
    expect(je("pouvoir", "conditionnel")).toBe("pourrais");
    expect(je("etre", "subjonctif")).toBe("sois");
    expect(je("avoir", "subjonctif")).toBe("aie");
    expect(je("aller", "subjonctif")).toBe("aille");
    expect(je("faire", "subjonctif")).toBe("fasse");
    expect(je("pouvoir", "subjonctif")).toBe("puisse");
    expect(conjugateExtended(verbById["etre"], "subjonctif")).toEqual(
      ["sois", "sois", "soit", "soyons", "soyez", "soient"]);
    expect(conjugateExtended(verbById["aller"], "subjonctif")[3]).toBe("allions");
  });
  it("regular samples + all 131 verbs produce 6 forms", () => {
    expect(je("parler", "conditionnel")).toBe("parlerais");
    expect(je("parler", "subjonctif")).toBe("parle");
    expect(conjugateExtended(verbById["parler"], "subjonctif")[3]).toBe("parlions");
    expect(je("finir", "subjonctif")).toBe("finisse");
    expect(je("manger", "subjonctif")).toBe("mange");
    expect(conjugateExtended(verbById["manger"], "subjonctif")[3]).toBe("mangions");
    for (const v of masterVerbs) {
      for (const t of ["conditionnel", "subjonctif"] as const) {
        const forms = conjugateExtended(v, t);
        expect(forms, `${v.infinitive} ${t}`).toHaveLength(6);
        for (const f of forms) expect(f.trim().length, `${v.infinitive} ${t}`).toBeGreaterThan(1);
      }
    }
  });
});

describe("level switching + difficulty", () => {
  it("withLevel persists in profile, preserves path/goals, old saves merge", () => {
    const s0 = mergeProgress({ xp: 10 });
    expect(currentLevel(s0)).toBe("A1");
    const s1 = withLevel(s0, "B1");
    expect(currentLevel(s1)).toBe("B1");
    const s2 = withLevel({ ...s1, profile: { ...s1.profile!, path: "restaurant", goals: ["travail"] } }, "A2");
    expect(s2.profile?.path).toBe("restaurant");
    expect(s2.profile?.goals).toEqual(["travail"]);
    expect(currentLevel(mergeProgress(JSON.parse(JSON.stringify(s2))))).toBe("A2");
    expect(currentLevel(mergeProgress({ profile: { path: "emploi", level: "Z9", goals: [] } }))).toBe("A1");
  });

  it("difficulty differs per level across the board", () => {
    const d = LEVELS.map(difficultyFor);
    expect(d[0].reviewCap).toBeLessThan(d[3].reviewCap);
    expect(d[0].gameSeconds).toBeGreaterThan(d[3].gameSeconds);
    expect(d[0].bossHp).toBeLessThan(d[3].bossHp);
    expect(d[0].tenses).toHaveLength(4);
    expect(d[0].tenses).toContain("imparfait");
    expect(d[1].tenses).toContain("imparfait");
    expect(d[2].tenses).toContain("conditionnel");
    expect(d[3].tenses).toContain("subjonctif");
    expect(d[0].oralSections).not.toContain("verlan");
    expect(d[2].oralSections).toContain("verlan");
    expect(d[0].gloss).toBe("full");
    expect(d[3].gloss).toBe("minimal");
    expect(bossParams("A1").questions).toBe(8);
    expect(bossParams("B2").questions).toBe(15);
    expect(gameTenses({ level: "B2" })).toContain("subjonctif");
    expect(gameTenses({ level: "A1" })).toContain("imparfait");
  });

  it("boss scales with level", () => {
    expect(genBoss({ level: "A1", rng: () => 0.42 })).toHaveLength(8);
    expect(genBoss({ level: "B2", rng: () => 0.42 })).toHaveLength(15);
  });

  it("sortByLevel puts current band first; feed boost favours current band", () => {
    const words = sortByLevel(allWords, wordLevel, "B1");
    expect(wordLevel(words[0])).toBe("B1");
    expect(levelBoost("B1", "B1")).toBeGreaterThan(levelBoost("A1", "B1"));
    expect(levelBoost("B2", "A1")).toBeLessThan(0);
    let seed = 42; const rng = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
    const feedB1 = generateFeed(withLevel(emptyProgress, "B1"), "words", { count: 20, rng });
    const b1Count = feedB1.filter((c) => {
      const w = allWords.find((x) => x.id === c.itemId);
      return w && wordLevel(w) === "B1";
    }).length;
    expect(b1Count).toBeGreaterThan(5);
  });

  it("review style: A1 recognition, B2 production", () => {
    const entry = {
      id: "word:x", kind: "word" as const, front: "le contrat", back: "contract",
      example: "Je signe le contrat.", box: 0, dueAt: 0, lapses: 0, reviews: 2, enrolledAt: 0,
    };
    const pool = [entry, ...[1, 2, 3].map((i) => ({ ...entry, id: `word:y${i}`, front: `mot${i}`, back: `word${i}` }))];
    expect(["fr-en", "read", "accord"]).toContain(reviewQuestion(entry, pool, () => 0.42, "A1").type);
    expect(["en-fr", "cloze"]).toContain(reviewQuestion(entry, pool, () => 0.42, "B2").type);
  });

  it("mastery + recommendation + placement", () => {
    const m = levelMastery(emptyProgress);
    expect(m.map((x) => x.level)).toEqual(LEVELS);
    expect(m.every((x) => x.pct === 0)).toBe(true);
    expect(recommendedLevel(emptyProgress)).toBe("A1");
    expect(placementLevel(3, 22)).toBe("A1");
    expect(placementLevel(14, 22)).toBe("A2");
    expect(placementLevel(19, 22)).toBe("B1");
    expect(placementLevel(22, 22)).toBe("B2");
  });
});
