import { describe, expect, it } from "vitest";
import { allWords, categories } from "../data/content";
import { definitionsFr } from "../data/definitions-fr";
import {
  grammarFr,
  pronunciationFr,
  storyGlossaryFr,
  theoryFr,
} from "../data/fr-explain";
import {
  dialogueHintFr,
  dialogueIntroFr,
  dialogueKeyPhraseFr,
  dialogueTurnFr,
  dialogueWhyFr,
} from "../data/dialogue-fr";
import { dialogues } from "../data/dialogues";
import { grammarLessons } from "../data/grammar";
import { pronunciationLessons } from "../data/pronunciation";
import { theories } from "../data/lab";
import { chunks, oralEntries } from "../data/oral";
import { stories } from "../data/stories";
import { mascotLines, pick, strings } from "../lib/i18n";
import { meaningOf, normalizeFr } from "../lib/evaluate";
import { mergeProgress } from "../lib/storage";
import { searchAll } from "../lib/search";

describe("français facile definitions", () => {
  it("covers every vocabulary word (852 core + 550 level packs + 43 CV job words), non-empty", () => {
    expect(allWords.length).toBe(1445);
    for (const w of allWords) {
      expect(w.definitionFr, w.fr).toBeTruthy();
      expect(w.definitionFr.trim().length, w.fr).toBeGreaterThan(8);
      expect(normalizeFr(w.definitionFr), w.fr).not.toBe(normalizeFr(w.fr));
      expect(definitionsFr[w.fr], w.fr).toBe(w.definitionFr);
    }
    // 852 core + 550 A2/B1/B2 pack definitions, keyed by French form
    expect(Object.keys(definitionsFr).length).toBeGreaterThanOrEqual(1400);
    for (const lvl of ["A2", "B1", "B2"] as const) {
      const pack = allWords.filter((w) => w.level === lvl);
      expect(pack.every((w) => definitionsFr[w.fr]?.trim().length > 8), lvl).toBe(true);
    }
  });

  it("meaningOf returns the simple-French definition in francais mode", () => {
    const w = allWords[0];
    expect(meaningOf(w, "francais")).toBe(w.definitionFr);
    expect(meaningOf(w, "darija")).toMatch(/[\u0600-\u06FF]/); // Darija shown in Arabic script
    expect(meaningOf(w, "english")).toBe(w.english);
  });
});

describe("i18n completeness", () => {
  it("every UI string has darija, english and francais", () => {
    for (const [key, v] of Object.entries(strings)) {
      expect(v.darija, key).toBeTruthy();
      expect(v.english, key).toBeTruthy();
      expect(v.francais, key).toBeTruthy();
    }
    expect(mascotLines.francais.length).toBeGreaterThan(0);
  });

  it("pick falls back to english only when no simple French given", () => {
    expect(pick("francais", "d", "e", "f")).toBe("f");
    expect(pick("francais", "d", "e")).toBe("e");
    expect(pick("darija", "d", "e", "f")).toBe("د"); // converted to Arabic script
  });

  it("saved francais helpLang survives merge; junk falls back to darija", () => {
    expect(mergeProgress({ xp: 5, helpLang: "francais" }).helpLang).toBe("francais");
    expect(mergeProgress({ xp: 5, helpLang: "klingon" }).helpLang).toBe("darija");
  });
});

describe("français facile explanations coverage", () => {
  it("grammar, pronunciation, theories, oral, chunks all covered", () => {
    expect(grammarLessons).toHaveLength(42);
    for (const l of grammarLessons) expect(grammarFr[l.id], l.id).toBeTruthy();
    expect(pronunciationLessons).toHaveLength(10);
    for (const l of pronunciationLessons) expect(pronunciationFr[l.id], l.id).toBeTruthy();
    expect(theories).toHaveLength(16);
    for (const t of theories) {
      expect(theoryFr[t.id]?.idea, t.id).toBeTruthy();
      expect(theoryFr[t.id]?.how, t.id).toBeTruthy();
    }
    expect(oralEntries.length).toBeGreaterThanOrEqual(280);
    for (const e of oralEntries) {
      expect(e.francais, e.id).toBeTruthy();
      expect(e.example, e.id).toBeTruthy();
    }
    expect(chunks.length).toBeGreaterThanOrEqual(180);
    for (const c of chunks) expect(c.francais, c.id).toBeTruthy();
  });

  it("story glossary covered", () => {
    for (const s of stories) {
      for (const g of s.glossary) expect(storyGlossaryFr[g.word], g.word).toBeTruthy();
    }
  });

  it("dialogue intro/prompt/why/hint/key-phrase coverage", () => {
    let turns = 0;
    let choices = 0;
    let freewrites = 0;
    for (const d of dialogues) {
      expect(dialogueIntroFr[d.id], d.id).toBeTruthy();
      d.turns.forEach((turn, i) => {
        turns += 1;
        expect(dialogueTurnFr[`${d.id}:${i}`], `${d.id}:${i}`).toBeTruthy();
        if (turn.kind === "choice") {
          turn.options.forEach((_, j) => {
            choices += 1;
            expect(dialogueWhyFr[`${d.id}:${i}:${j}`], `${d.id}:${i}:${j}`).toBeTruthy();
          });
        }
        if (turn.kind === "freewrite") {
          freewrites += 1;
          expect(dialogueHintFr[`${d.id}:${i}`], `${d.id}:${i}`).toBeTruthy();
        }
      });
      for (const kp of d.keyPhrases) expect(dialogueKeyPhraseFr[kp.fr], kp.fr).toBeTruthy();
    }
    expect(turns).toBeGreaterThan(200);
    expect(choices).toBeGreaterThan(150);
    expect(freewrites).toBeGreaterThan(0);
  });
});

describe("global search", () => {
  it("finds words accent-insensitively and by definition", () => {
    const byWord = searchAll("hopital", "francais");
    expect(byWord.some((r) => normalizeFr(r.title).includes("hopital"))).toBe(true);
    const chat = categories.flatMap((c) => c.words).find((w) => normalizeFr(w.fr).includes("chat"));
    expect(chat).toBeTruthy();
    const byDef = searchAll("animal", "francais");
    expect(byDef.length).toBeGreaterThan(0);
  });

  it("finds lessons, dialogues, stories and theories", () => {
    expect(searchAll("passe compose", "francais").some((r) => r.target.kind === "lesson")).toBe(true);
    expect(searchAll("lina", "francais").some((r) => r.target.kind === "story")).toBe(true);
    expect(searchAll("feynman", "francais").some((r) => r.target.kind === "extra")).toBe(true);
    expect(searchAll("entretien", "darija").length).toBeGreaterThan(0);
    expect(searchAll("x", "francais")).toEqual([]);
  });
});
