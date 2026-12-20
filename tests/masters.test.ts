import { describe, expect, it } from "vitest";
import { chunks, generateOralQuiz, oralEntries } from "../data/oral";
import { conjugate, conversationPrompts, masterVerbs, trioSentences, verbById, verbFamilies } from "../data/verb-master";
import { adjectiveRules, adjectives, comparativeItems } from "../data/adjectives";
import { dialogues } from "../data/dialogues";
import { grammarLessons } from "../data/grammar";
import { pronunciationLessons } from "../data/pronunciation";
import { normalizeFr } from "../lib/evaluate";
import { emptyProgress, mergeProgress, withAdjectiveResult, withVerbResult } from "../lib/storage";
import { searchAll } from "../lib/search";

describe("français oral complete", () => {
  it("has ≥280 entries and ≥180 chunks, unique, all fields", () => {
    expect(oralEntries.length).toBeGreaterThanOrEqual(280);
    expect(chunks.length).toBeGreaterThanOrEqual(180);
    expect(new Set(oralEntries.map((e) => e.id)).size).toBe(oralEntries.length);
    expect(new Set(oralEntries.map((e) => normalizeFr(e.oral))).size).toBe(oralEntries.length);
    expect(new Set(chunks.map((c) => c.id)).size).toBe(chunks.length);
    expect(new Set(chunks.map((c) => normalizeFr(c.fr))).size).toBe(chunks.length);
    for (const e of oralEntries) {
      for (const f of [e.written, e.oral, e.darija, e.english, e.francais, e.noteDarija, e.noteEn, e.example]) {
        expect(f?.trim(), e.id).toBeTruthy();
      }
      expect(["amis", "neutre", "attention"]).toContain(e.register);
    }
    for (const c of chunks) {
      for (const f of [c.fr, c.darija, c.english, c.francais, c.whenDarija, c.whenEn]) {
        expect(f?.trim(), c.id).toBeTruthy();
      }
    }
    const bySection = new Map<string, number>();
    for (const e of oralEntries) bySection.set(e.section, (bySection.get(e.section) ?? 0) + 1);
    expect(bySection.get("contractions") ?? 0).toBeGreaterThanOrEqual(40);
    expect(bySection.get("argot") ?? 0).toBeGreaterThanOrEqual(50);
    expect(bySection.get("expressions") ?? 0).toBeGreaterThanOrEqual(40);
    expect(bySection.size).toBeGreaterThanOrEqual(10);
    expect(new Set(chunks.map((c) => c.group)).size).toBeGreaterThanOrEqual(18);
  });

  it("oral quiz samples the full set with valid options", () => {
    const quiz = generateOralQuiz(12, () => 0.42);
    expect(quiz.length).toBeGreaterThan(0);
    for (const q of quiz) {
      expect(q.options).toContain(q.answer);
      expect(new Set(q.options).size).toBe(q.options.length);
    }
  });
});

describe("verb master — 3 tenses", () => {
  it("has ≥100 verbs with meanings and trio sentences", () => {
    expect(masterVerbs.length).toBeGreaterThanOrEqual(100);
    expect(new Set(masterVerbs.map((v) => v.id)).size).toBe(masterVerbs.length);
    expect(verbFamilies.length).toBeGreaterThanOrEqual(8);
    expect(conversationPrompts.length).toBeGreaterThanOrEqual(12);
    for (const v of masterVerbs) {
      for (const f of [v.infinitive, v.participle, v.darija, v.english, v.francais]) expect(f?.trim(), v.id).toBeTruthy();
      const trio = trioSentences(v);
      expect(trio, v.id).toHaveLength(3);
      for (const t of trio) expect(t.sentence.length, v.id).toBeGreaterThan(5);
    }
  });

  it("generator spot-checks regular and irregular verbs", () => {
    const je = (id: string, tense: "present" | "passeCompose" | "futurSimple") => conjugate(verbById[id], tense)[0];
    expect(je("parler", "present")).toBe("parle");
    expect(je("parler", "passeCompose")).toBe("ai parlé");
    expect(je("parler", "futurSimple")).toBe("parlerai");
    expect(conjugate(verbById["finir"], "present")).toEqual(["finis", "finis", "finit", "finissons", "finissez", "finissent"]);
    expect(je("attendre", "present")).toBe("attends");
    expect(je("attendre", "passeCompose")).toBe("ai attendu");
    expect(je("etre", "present")).toBe("suis");
    expect(je("etre", "futurSimple")).toBe("serai");
    expect(je("aller", "passeCompose")).toBe("suis allé");
    expect(je("aller", "futurSimple")).toBe("irai");
    expect(je("prendre", "present")).toBe("prends");
    expect(conjugate(verbById["prendre"], "present")[3]).toBe("prenons");
    expect(je("appeler", "present")).toBe("appelle");
    expect(je("appeler", "futurSimple")).toBe("appellerai");
    expect(je("se-lever", "present")).toContain("lève");
    expect(je("se-lever", "passeCompose")).toContain("suis levé");
    expect(conjugate(verbById["manger"], "present")[3]).toBe("mangeons");
  });
});

describe("adjective master", () => {
  it("has ≥100 adjectives with 4 forms, placement, rules", () => {
    expect(adjectives.length).toBeGreaterThanOrEqual(100);
    expect(new Set(adjectives.map((a) => a.id)).size).toBe(adjectives.length);
    expect(adjectiveRules.length).toBeGreaterThanOrEqual(10);
    expect(comparativeItems.length).toBeGreaterThanOrEqual(12);
    for (const a of adjectives) {
      for (const f of [a.masc, a.fem, a.mascPlural, a.femPlural, a.darija, a.english, a.francais, a.example]) {
        expect(f?.trim(), a.id).toBeTruthy();
      }
      expect(["avant", "apres", "les-deux"]).toContain(a.placement);
      if (a.oppositeId) expect(adjectives.some((x) => x.id === a.oppositeId), a.id).toBe(true);
    }
    const beau = adjectives.find((a) => a.masc === "beau");
    expect(beau?.fem).toBe("belle");
    expect(beau?.mascBeforeVowel).toBe("bel");
  });
});

describe("audit additions", () => {
  it("grammar 42 (28 core + 14 level), dialogues 22, pronunciation 10 with new ids", () => {
    expect(grammarLessons).toHaveLength(42);
    expect(dialogues).toHaveLength(22);
    expect(pronunciationLessons).toHaveLength(10);
    for (const id of ["superlatif", "pronoms-cod-coi", "y-en", "relatif", "conditionnel-politesse", "passe-recent-progressif", "modaux-infinitif", "negation-complete"]) {
      expect(grammarLessons.some((l) => l.id === id), id).toBe(true);
    }
    for (const id of ["pharmacie", "banque-virement", "association-aide", "perte-papiers"]) {
      const d = dialogues.find((x) => x.id === id);
      expect(d, id).toBeTruthy();
      expect(d!.turns.some((t) => t.kind === "branch")).toBe(true);
      expect(d!.turns.some((t) => t.kind === "freewrite")).toBe(true);
    }
  });
});

describe("mastery storage + search", () => {
  it("old saves merge; verb/adjective SRS updates", () => {
    const merged = mergeProgress({ xp: 10, helpLang: "francais" });
    expect(merged.verbProgress).toEqual({});
    expect(merged.adjectiveProgress).toEqual({});
    expect(merged.favoriteOral).toEqual([]);
    const now = 1_700_000_000_000;
    const s1 = withVerbResult({ ...emptyProgress }, "parler", true, now);
    expect(s1.verbProgress["parler"].box).toBe(2);
    expect(s1.verbProgress["parler"].dueAt).toBeGreaterThan(now);
    const s2 = withAdjectiveResult(s1, "grand", false, now);
    expect(s2.adjectiveProgress["grand"].wrong).toBe(1);
    expect(s2.adjectiveProgress["grand"].dueAt).toBe(now + 10 * 60 * 1000);
  });

  it("search finds verbs, adjectives and new oral content", () => {
    expect(searchAll("envoyer", "francais").some((r) => r.target.kind === "extra" && r.target.name === "verbs")).toBe(true);
    expect(searchAll("fatigue", "darija").length).toBeGreaterThan(0);
    expect(searchAll("boulot", "francais").some((r) => r.target.kind === "extra" && r.target.name === "oral")).toBe(true);
    expect(searchAll("virement bloque", "francais").length).toBeGreaterThan(0);
  });
});
