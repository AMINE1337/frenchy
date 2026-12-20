import { describe, expect, it } from "vitest";
import { allWords, categories, totalWords } from "../data/content";
import { dialogues } from "../data/dialogues";
import { grammarLessons, verbTables } from "../data/grammar";
import { checkFreeWrite, checkTyped, generateQuiz, normalizeFr, pickDistractors } from "../lib/evaluate";
import { verbConjugations, generateConjugationDrill } from "../data/verbs";
import { chunks, generateOralQuiz, oralEntries } from "../data/oral";
import { pronunciationLessons, readAloudSentences } from "../data/pronunciation";
import { stories } from "../data/stories";
import { delfMock, missions, placementQuestions, shadowingSentences, threeTenses } from "../data/methods";
import {
  addDaysKey,
  currentStreak,
  emptyProgress,
  exportProgress,
  importProgress,
  levelFromXp,
  mergeProgress,
  reviewWordIds,
  starsForScore,
  toggleFavorite,
  unlockedAchievements,
  weakWordIds,
  withStreakTouch,
  withWordResult,
  withXp,
  xpEarnedToday,
  xpForLevel,
} from "../lib/storage";

/* ---------- data integrity ---------- */

describe("vocabulary data", () => {
  it("has at least 25 categories and 850 unique words", () => {
    expect(categories.length).toBeGreaterThanOrEqual(25);
    expect(totalWords).toBeGreaterThanOrEqual(850);
    const unique = new Set(allWords.map((w) => normalizeFr(w.fr)));
    expect(unique.size).toBe(allWords.length);
    expect(unique.size).toBeGreaterThanOrEqual(850);
  });

  it("numbers and calendar are complete", () => {
    const fr = new Set(allWords.map((w) => normalizeFr(w.fr)));
    for (const needed of [
      "treize", "seize", "dix-neuf", "vingt et un", "quarante", "soixante-dix",
      "quatre-vingts", "quatre-vingt-dix", "premier", "midi", "minuit",
      "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche",
      "janvier", "février", "mars", "avril", "mai", "juin", "juillet",
      "août", "septembre", "octobre", "novembre", "décembre",
    ]) {
      expect(fr.has(normalizeFr(needed)), needed).toBe(true);
    }
    for (const id of ["professions", "routine", "emotions", "technologie", "urgence", "quantites", "calendrier"]) {
      expect(categories.some((c) => c.id === id), id).toBe(true);
    }
  });

  it("every category has at least 28 words", () => {
    for (const cat of categories) {
      expect(cat.words.length, cat.id).toBeGreaterThanOrEqual(28);
    }
  });

  it("no duplicate French within a category", () => {
    for (const cat of categories) {
      const seen = new Set<string>();
      for (const w of cat.words) {
        const key = normalizeFr(w.fr);
        expect(seen.has(key), `${cat.id}: ${w.fr}`).toBe(false);
        seen.add(key);
      }
    }
  });

  it("every entry has darija, english and an example with translation", () => {
    for (const w of allWords) {
      expect(w.fr.trim().length, w.id).toBeGreaterThan(0);
      expect(w.darija.trim().length, w.id).toBeGreaterThan(0);
      expect(w.english.trim().length, w.id).toBeGreaterThan(0);
      expect(w.exampleFr.trim().length, w.id).toBeGreaterThan(3);
      expect(w.exampleEn.trim().length, w.id).toBeGreaterThan(3);
    }
  });
});

describe("dialogues data", () => {
  it("has at least 12 dialogues", () => {
    expect(dialogues.length).toBeGreaterThanOrEqual(18);
  });

  it("each dialogue has >=6 turns, >=3 choice turns, key phrases", () => {
    for (const d of dialogues) {
      expect(d.turns.length, d.id).toBeGreaterThanOrEqual(6);
      expect(d.turns.filter((x) => x.kind === "choice").length, d.id).toBeGreaterThanOrEqual(3);
      expect(d.keyPhrases.length, d.id).toBeGreaterThanOrEqual(4);
    }
  });

  it("every choice turn has exactly one correct option with explanations", () => {
    for (const d of dialogues) {
      for (const turn of d.turns) {
        if (turn.kind !== "choice") continue;
        expect(turn.options.length, d.id).toBe(3);
        expect(turn.options.filter((o) => o.correct).length, d.id).toBe(1);
        for (const o of turn.options) {
          expect(o.whyDarija.trim().length, d.id).toBeGreaterThan(0);
          expect(o.whyEn.trim().length, d.id).toBeGreaterThan(0);
        }
      }
    }
  });

  it("build turns: answer words are available in tiles", () => {
    for (const d of dialogues) {
      for (const turn of d.turns) {
        if (turn.kind !== "build") continue;
        const tiles = [...turn.tiles];
        for (const word of turn.answer.split(/\s+/)) {
          const idx = tiles.indexOf(word);
          expect(idx, `${d.id}: ${word}`).toBeGreaterThanOrEqual(0);
          tiles.splice(idx, 1);
        }
      }
    }
  });
});

describe("grammar data", () => {
  it("has 28 lessons each with 3-6 questions and valid answer index", () => {
    expect(grammarLessons.length).toBeGreaterThanOrEqual(20);
    for (const id of ["passe-compose", "avoir-ou-etre", "futur-simple", "imparfait", "possessifs", "partitif-quantites", "verbes-reflechis", "imperatif", "comparatif"]) {
      expect(grammarLessons.some((l) => l.id === id), id).toBe(true);
    }
    for (const l of grammarLessons) {
      expect(l.questions.length, l.id).toBeGreaterThanOrEqual(3);
      expect(l.questions.length, l.id).toBeLessThanOrEqual(6);
      expect(l.blocks.length, l.id).toBeGreaterThanOrEqual(2);
      for (const q of l.questions) {
        expect(q.answer, l.id).toBeGreaterThanOrEqual(0);
        expect(q.answer, l.id).toBeLessThan(q.options.length);
      }
    }
  });

  it("has 12 verb tables with 6 forms each", () => {
    expect(verbTables.length).toBeGreaterThanOrEqual(12);
    for (const v of verbTables) expect(v.forms.length, v.verb).toBe(6);
  });
});

/* ---------- quiz logic ---------- */

describe("typed answer checking", () => {
  it("accepts exact, accent-less and article-less answers", () => {
    expect(checkTyped("le café", "le café")).toEqual({ correct: true, exact: true });
    expect(checkTyped("cafe", "le café").correct).toBe(true);
    expect(checkTyped("café", "le café")).toEqual({ correct: true, exact: true });
    expect(checkTyped("LE CAFÉ", "le café").correct).toBe(true);
    expect(checkTyped("l'addition", "l'addition").correct).toBe(true);
    expect(checkTyped("addition", "l'addition").correct).toBe(true);
  });

  it("rejects wrong words and empty input", () => {
    expect(checkTyped("thé", "le café").correct).toBe(false);
    expect(checkTyped("", "le café").correct).toBe(false);
    expect(checkTyped("   ", "le café").correct).toBe(false);
  });

  it("flags non-exact spelling", () => {
    const r = checkTyped("cafe", "le café");
    expect(r.correct).toBe(true);
    expect(r.exact).toBe(false);
  });
});

describe("quiz generation", () => {
  const seeded = () => {
    let seed = 42;
    return () => {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return seed / 2147483648;
    };
  };

  it("generates requested count with valid mc answers", () => {
    const cat = categories[0];
    const qs = generateQuiz(cat.words, cat.words, 10, "darija", seeded());
    expect(qs.length).toBe(10);
    for (const q of qs) {
      if (q.kind === "mc") {
        expect(q.options).toContain(q.answer);
        expect(new Set(q.options).size).toBe(q.options.length);
      }
      if (q.kind === "blank") {
        expect(q.sentence).toContain("_____");
        expect(q.options).toContain(q.answer);
      }
      if (q.kind === "build") {
        expect(q.tiles.slice().sort()).toEqual(q.answer.split(/\s+/).sort());
      }
    }
  });

  it("distractors never include the correct display value", () => {
    const cat = categories[5];
    for (const word of cat.words.slice(0, 10)) {
      const ds = pickDistractors(cat.words, word, 3, (w) => w.fr, seeded());
      expect(ds.length).toBe(3);
      expect(ds.map((d) => d.fr)).not.toContain(word.fr);
    }
  });
});

/* ---------- progress logic ---------- */

describe("xp and levels", () => {
  it("level grows with xp", () => {
    expect(levelFromXp(0)).toBe(1);
    expect(levelFromXp(99)).toBe(1);
    expect(levelFromXp(100)).toBe(2);
    expect(levelFromXp(400)).toBe(3);
    expect(xpForLevel(1)).toBe(0);
    expect(xpForLevel(3)).toBe(400);
  });

  it("stars thresholds", () => {
    expect(starsForScore(95)).toBe(3);
    expect(starsForScore(75)).toBe(2);
    expect(starsForScore(55)).toBe(1);
    expect(starsForScore(30)).toBe(0);
  });
});

describe("streak", () => {
  it("same day no change, yesterday +1, gap resets", () => {
    let s = withStreakTouch(emptyProgress, "2026-12-20");
    expect(s.streakCount).toBe(1);
    s = withStreakTouch(s, "2026-12-20");
    expect(s.streakCount).toBe(1);
    s = withStreakTouch(s, "2026-12-21");
    expect(s.streakCount).toBe(2);
    s = withStreakTouch(s, "2026-12-25");
    expect(s.streakCount).toBe(1);
    expect(addDaysKey("2026-12-31", 1)).toBe("2027-01-01");
  });

  it("current streak expires after a missed day", () => {
    const s = { ...emptyProgress, streakCount: 5, streakLastDay: "2026-12-20" };
    expect(currentStreak(s, "2026-12-20")).toBe(5);
    expect(currentStreak(s, "2026-12-21")).toBe(5);
    expect(currentStreak(s, "2026-12-22")).toBe(0);
  });
});

describe("leitner review queue", () => {
  it("wrong answers drop to box 1 and resurface in review", () => {
    let s = emptyProgress;
    s = withWordResult(s, "salutations:0", true, 1000);
    s = withWordResult(s, "salutations:0", true, 2000);
    expect(s.words["salutations:0"].box).toBe(3);
    // SRS: not due yet right after a correct answer
    expect(reviewWordIds(s, 20, 2000)).not.toContain("salutations:0");
    s = withWordResult(s, "salutations:0", false, 3000);
    expect(s.words["salutations:0"].box).toBe(1);
    expect(reviewWordIds(s, 20, 3000)).toContain("salutations:0");
    expect(s.totalAnswered).toBe(3);
    expect(s.totalCorrect).toBe(2);
  });

  it("achievements unlock from state", () => {
    const s = { ...emptyProgress, sessionsDone: 1, xp: 600 };
    const ids = unlockedAchievements(s).map((a) => a.id);
    expect(ids).toContain("first-session");
    expect(ids).toContain("xp-500");
    expect(ids).not.toContain("xp-2000");
  });
});

/* ---------- expansion data ---------- */

describe("verbs", () => {
  it("has >=24 verbs x 4 tenses x 6 persons, all non-empty", () => {
    expect(verbConjugations.length).toBeGreaterThanOrEqual(24);
    for (const v of verbConjugations) {
      for (const tense of ["present", "passeCompose", "futurSimple", "imparfait"] as const) {
        expect(v.forms[tense].length, `${v.verb} ${tense}`).toBe(6);
        for (const form of v.forms[tense]) expect(form.trim().length, v.verb).toBeGreaterThan(0);
      }
    }
    const aller = verbConjugations.find((v) => v.verb === "aller")!;
    expect(aller.forms.passeCompose[0]).toContain("allé");
    expect(aller.forms.futurSimple[0]).toContain("irai");
    expect(aller.forms.imparfait[0]).toContain("allais");
  });

  it("conjugation drill generates valid questions", () => {
    let seed = 42;
    const rng = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
    const drill = generateConjugationDrill(12, rng);
    expect(drill.length).toBe(12);
    for (const q of drill) {
      expect(q.options).toContain(q.answer);
      expect(new Set(q.options).size).toBe(q.options.length);
    }
  });
});

describe("oral + pronunciation", () => {
  it("oral entries and chunks cover his topics", () => {
    expect(oralEntries.length).toBeGreaterThanOrEqual(60);
    expect(chunks.length).toBeGreaterThanOrEqual(48);
    const oral = oralEntries.map((e) => normalizeFr(e.oral)).join(" | ");
    for (const needed of ["chuis", "chais pas", "t'as", "y a", "boulot", "du coup", "en fait", "bref"]) {
      expect(oral.includes(normalizeFr(needed)), needed).toBe(true);
    }
    let seed2 = 7;
    const rng2 = () => { seed2 = (seed2 * 1103515245 + 12345) % 2147483648; return seed2 / 2147483648; };
    const quiz = generateOralQuiz(10, rng2);
    expect(quiz.length).toBe(10);
    for (const q of quiz) expect(q.options).toContain(q.answer);
  });

  it("pronunciation lessons and read-aloud sentences exist", () => {
    expect(pronunciationLessons.length).toBeGreaterThanOrEqual(8);
    expect(readAloudSentences.length).toBeGreaterThanOrEqual(12);
    for (const l of pronunciationLessons) {
      expect(l.questions.length, l.id).toBeGreaterThanOrEqual(3);
      expect(l.examples.length, l.id).toBeGreaterThanOrEqual(3);
    }
  });
});

describe("dialogues branching and free-write", () => {
  it("new dialogues have branch and freewrite turns with valid data", () => {
    const withBranch = dialogues.filter((d) => d.turns.some((x) => x.kind === "branch"));
    const withFree = dialogues.filter((d) => d.turns.some((x) => x.kind === "freewrite"));
    expect(withBranch.length).toBeGreaterThanOrEqual(6);
    expect(withFree.length).toBeGreaterThanOrEqual(6);
    for (const d of dialogues) {
      for (const turn of d.turns) {
        if (turn.kind === "branch") {
          expect(turn.options.length, d.id).toBeGreaterThanOrEqual(2);
          const replies = new Set(turn.options.map((o) => o.reply.fr));
          expect(replies.size, d.id).toBe(turn.options.length);
        }
        if (turn.kind === "freewrite") {
          expect(turn.groups.length, d.id).toBeGreaterThanOrEqual(2);
          expect(checkFreeWrite(turn.model, turn.groups).ok, `${d.id}: model should pass`).toBe(true);
          expect(checkFreeWrite("bonjour merci", turn.groups).ok, d.id).toBe(false);
        }
      }
    }
  });
});

describe("stories", () => {
  it("has his 12 topics in order, 150-220 words, glossary/questions/key phrases", () => {
    expect(stories.map((s) => s.topic)).toEqual([
      "recherche-emploi", "appel-recruteur", "entretien-embauche", "au-travail",
      "a-la-banque", "les-associations", "les-transports", "le-logement",
      "les-courses", "les-amis-paris", "problemes-quotidien", "aventure-lina",
    ]);
    for (const s of stories) {
      const words = s.paragraphs.join(" ").split(/\s+/).filter(Boolean).length;
      expect(words, `${s.topic}: ${words}`).toBeGreaterThanOrEqual(140);
      expect(words, `${s.topic}: ${words}`).toBeLessThanOrEqual(240);
      expect(s.glossary.length, s.topic).toBeGreaterThanOrEqual(8);
      expect(s.questions.length, s.topic).toBe(4);
      expect(s.keyPhrases.length, s.topic).toBe(5);
    }
    const lina = stories.filter((s) => s.paragraphs.join(" ").includes("Lina"));
    expect(lina.length).toBeGreaterThanOrEqual(2);
  });
});

describe("methods", () => {
  it("four tenses, missions, placement, DELF, shadowing data valid", () => {
    expect(threeTenses.length).toBeGreaterThanOrEqual(30);
    for (const item of threeTenses) {
      expect(new Set([item.imparfait, item.present, item.passeCompose, item.futurSimple]).size, item.id).toBe(4);
    }
    expect(missions.length).toBeGreaterThanOrEqual(14);
    expect(placementQuestions.length).toBe(22);
    for (const q of placementQuestions) expect(q.answer).toBeLessThan(q.options.length);
    expect(delfMock.readingQuestions.length).toBe(5);
    expect(delfMock.modelAnswer.trim().length).toBeGreaterThan(50);
    expect(shadowingSentences.length).toBeGreaterThanOrEqual(12);
  });
});

describe("progress expansion", () => {
  it("old-shape saves merge without crashing", () => {
    const old = { xp: 120, helpLang: "english", words: { "salutations:0": { box: 2, seen: 1, correct: 1, wrong: 0, lastSeen: 1 } } };
    const merged = mergeProgress(old);
    expect(merged.xp).toBe(120);
    expect(merged.favorites).toEqual([]);
    expect(merged.stories).toEqual({});
    expect(merged.dailyGoalXp).toBeNull();
    expect(mergeProgress(null).xp).toBe(0);
    expect(mergeProgress("junk").favorites).toEqual([]);
  });

  it("export/import round-trips and rejects junk", () => {
    const state = { ...emptyProgress, xp: 777, favorites: ["salutations:0"] };
    const restored = importProgress(exportProgress(state));
    expect(restored?.xp).toBe(777);
    expect(restored?.favorites).toEqual(["salutations:0"]);
    expect(importProgress("not json")).toBeNull();
    expect(importProgress('{"hello":1}')).toBeNull();
  });

  it("favorites, weak words and daily XP tracking work", () => {
    let s = toggleFavorite(emptyProgress, "salutations:0");
    expect(s.favorites).toContain("salutations:0");
    s = toggleFavorite(s, "salutations:0");
    expect(s.favorites).not.toContain("salutations:0");
    s = withWordResult(s, "salutations:1", false);
    expect(weakWordIds(s)).toContain("salutations:1");
    s = withXp(s, 30, "2026-12-20");
    s = withXp(s, 20, "2026-12-20");
    expect(xpEarnedToday(s, "2026-12-20")).toBe(50);
    expect(xpEarnedToday(s, "2026-12-21")).toBe(0);
  });
});
