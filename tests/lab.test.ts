import { describe, expect, it } from "vitest";
import { diaryPrompts, errorHunt, feynmanConcepts, theories } from "../data/lab";
import {
  calibrationCalc,
  checkDiary,
  checkFeynman,
  diaryPromptForDay,
  generateInterleaving,
  generateStudyPlan,
  interleavedTypes,
  recommendStories,
  resolveParetoVerbs,
  resolveParetoWords,
  storyFit,
  weakSpotWords,
  weakestCategories,
} from "../lib/lab";
import { stories } from "../data/stories";
import { allWords } from "../data/content";
import {
  SRS_INTERVALS_MS,
  dueCount,
  dueWordIds,
  emptyProgress,
  mergeProgress,
  reviewWordIds,
  skillAccuracy,
  srsIntervalMs,
  withMistake,
  withSkillResult,
  withWordResult,
  withXp,
  xpLastDays,
  MISTAKE_CAP,
  type ProgressState,
} from "../lib/storage";

const seeded = (seed = 42) => {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
};

describe("true SRS intervals and due queue", () => {
  it("wrong reschedules in 10 minutes, correct climbs 1d→3d→7d→14d→30d", () => {
    expect(srsIntervalMs(1, false)).toBe(SRS_INTERVALS_MS[0]);
    expect(srsIntervalMs(2, true, 1)).toBe(SRS_INTERVALS_MS[1]);
    expect(srsIntervalMs(3, true, 2)).toBe(SRS_INTERVALS_MS[2]);
    expect(srsIntervalMs(4, true, 3)).toBe(SRS_INTERVALS_MS[3]);
    expect(srsIntervalMs(5, true, 4)).toBe(SRS_INTERVALS_MS[4]);
    expect(srsIntervalMs(5, true, 5)).toBe(SRS_INTERVALS_MS[5]);
  });

  it("withWordResult sets dueAt; due words surface first in review", () => {
    const now = 1_700_000_000_000;
    let s: ProgressState = emptyProgress;
    s = withWordResult(s, "a:0", true, now); // box 2, due +1d
    s = withWordResult(s, "a:1", false, now); // box 1, due +10min
    expect(s.words["a:0"].dueAt).toBe(now + SRS_INTERVALS_MS[1]);
    expect(s.words["a:1"].dueAt).toBe(now + SRS_INTERVALS_MS[0]);
    expect(dueCount(s, now)).toBe(0);
    const later = now + 11 * 60 * 1000;
    expect(dueWordIds(s, later)).toEqual(["a:1"]);
    expect(reviewWordIds(s, 10, later)[0]).toBe("a:1");
    const muchLater = now + 2 * 24 * 60 * 60 * 1000;
    expect(dueCount(s, muchLater)).toBe(2);
    // most overdue first
    expect(dueWordIds(s, muchLater)).toEqual(["a:1", "a:0"]);
  });

  it("old saves without dueAt migrate from lastSeen + interval", () => {
    const old = {
      xp: 50,
      words: { "salutations:0": { box: 3, seen: 2, correct: 2, wrong: 0, lastSeen: 1000 } },
    };
    const merged = mergeProgress(old);
    expect(merged.words["salutations:0"].dueAt).toBe(1000 + srsIntervalMs(3, true));
    expect(merged.mistakes).toEqual([]);
    expect(merged.diary).toEqual([]);
    expect(merged.mnemonics).toEqual({});
    expect(merged.skillStats.vocabulaire).toEqual({ answered: 0, correct: 0 });
    expect(merged.xpHistory).toEqual({});
    expect(merged.calibration).toBeNull();
    expect(merged.studyPlan).toBeNull();
  });
});

describe("interleaving generator", () => {
  it("never repeats the same type twice in a row and mixes skills", () => {
    const seq = interleavedTypes(18, seeded());
    for (let i = 1; i < seq.length; i++) expect(seq[i]).not.toBe(seq[i - 1]);
    expect(new Set(seq).size).toBe(6);

    const questions = generateInterleaving(12, "darija", seeded(7));
    expect(questions.length).toBe(12);
    for (let i = 1; i < questions.length; i++) {
      expect(questions[i].type).not.toBe(questions[i - 1].type);
    }
    const skills = new Set(questions.map((q) => q.skill));
    expect(skills.size).toBeGreaterThanOrEqual(3);
    for (const q of questions) {
      expect(q.answer.trim().length).toBeGreaterThan(0);
      if (q.options) expect(q.options).toContain(q.answer);
    }
  });
});

describe("theory cards + error hunt data", () => {
  it("has at least 14 theories, each with darija/english idea and how-to", () => {
    expect(theories.length).toBeGreaterThanOrEqual(14);
    const names = theories.map((t) => t.nameFr.toLowerCase()).join(" ");
    for (const needed of ["espacée", "retrieval", "interleaving", "dual coding", "mnemonic", "feynman", "noticing", "output", "i+1", "deliberate", "desirable", "métacognition", "pareto", "chunking", "task-based", "motivation"]) {
      expect(names, needed).toContain(needed);
    }
    for (const t of theories) {
      expect(t.ideaDarija.length, t.id).toBeGreaterThan(20);
      expect(t.ideaEn.length, t.id).toBeGreaterThan(20);
      expect(t.howDarija.length, t.id).toBeGreaterThan(10);
      expect(t.howEn.length, t.id).toBeGreaterThan(10);
    }
  });

  it("error hunt: >=30 items, one wrong token, correction in options, explanation present", () => {
    expect(errorHunt.length).toBeGreaterThanOrEqual(30);
    const kinds = new Set(errorHunt.map((e) => e.kind));
    for (const kind of ["accord", "auxiliaire", "article", "negation", "conjugaison", "preposition"]) {
      expect(kinds.has(kind as never), kind).toBe(true);
    }
    for (const item of errorHunt) {
      expect(item.wrongIndex, item.id).toBeGreaterThanOrEqual(0);
      expect(item.wrongIndex, item.id).toBeLessThan(item.tokens.length);
      expect(item.options, item.id).toContain(item.correction);
      expect(new Set(item.options).size, item.id).toBe(item.options.length);
      expect(item.correction, item.id).not.toBe(item.tokens[item.wrongIndex]);
      expect(item.whyDarija.length, item.id).toBeGreaterThan(10);
      expect(item.whyEn.length, item.id).toBeGreaterThan(10);
    }
  });
});

describe("feynman checker", () => {
  it("has >=8 concepts; model explanations pass their own checker", () => {
    expect(feynmanConcepts.length).toBeGreaterThanOrEqual(8);
    for (const concept of feynmanConcepts) {
      expect(concept.keyIdeas.length, concept.id).toBeGreaterThanOrEqual(3);
      const r = checkFeynman(concept, concept.modelDarija + " " + concept.modelEn);
      expect(r.score, concept.id).toBeGreaterThanOrEqual(66);
    }
  });

  it("accent-tolerant and rejects empty explanations", () => {
    const pc = feynmanConcepts.find((c) => c.id === "passe-compose")!;
    const good = checkFeynman(pc, "C'est pour hier, action finie. Avoir ou etre + participe passe. Exemple j'ai mange.");
    expect(good.score).toBe(100);
    expect(checkFeynman(pc, "je sais pas").score).toBeLessThan(50);
    expect(checkFeynman(pc, "").foundCount).toBe(0);
  });
});

describe("diary checker", () => {
  it("has >=14 prompts rotating by day", () => {
    expect(diaryPrompts.length).toBeGreaterThanOrEqual(14);
    expect(diaryPromptForDay("2026-12-20").id).toBe(diaryPromptForDay("2026-12-20").id);
  });

  it("counts sentences, connectors and tense markers", () => {
    const prompt = diaryPrompts.find((p) => p.id === "hier")!;
    const text =
      "Hier, j'ai travaillé au restaurant parce que j'ai besoin d'argent. Ensuite, je suis allé au marché, mais il pleuvait. Du coup, je suis rentré à la maison et j'ai regardé un film.";
    const r = checkDiary(prompt, text);
    expect(r.sentences).toBe(3);
    expect(r.connectors).toContain("parce que");
    expect(r.connectors).toContain("du coup");
    expect(r.tenseMarkers.length).toBeGreaterThan(0);
    expect(r.score).toBeGreaterThanOrEqual(70);
    const weak = checkDiary(prompt, "Bonjour.");
    expect(weak.score).toBeLessThan(r.score);
    expect(weak.feedbackDarija.length).toBeGreaterThan(0);
  });
});

describe("calibration calc", () => {
  it("splits sure/unsure x right/wrong and computes accuracy", () => {
    const r = calibrationCalc([
      { sure: true, correct: true },
      { sure: true, correct: true },
      { sure: true, correct: false }, // danger zone
      { sure: false, correct: true }, // hidden knowledge
      { sure: false, correct: false },
    ]);
    expect(r.sureRight).toBe(2);
    expect(r.sureWrong).toBe(1);
    expect(r.unsureRight).toBe(1);
    expect(r.unsureWrong).toBe(1);
    expect(r.accuracy).toBe(60);
    expect(r.sureAccuracy).toBe(67);
    expect(calibrationCalc([]).sureAccuracy).toBeNull();
  });
});

describe("weak spots + mistake notebook", () => {
  it("mistake log is capped and newest first", () => {
    let s: ProgressState = emptyProgress;
    for (let i = 0; i < MISTAKE_CAP + 25; i++) {
      s = withMistake(s, { prompt: `q${i}`, yourAnswer: "x", correct: "y", skill: "vocabulaire" }, 1000 + i);
    }
    expect(s.mistakes.length).toBe(MISTAKE_CAP);
    expect(s.mistakes[0].prompt).toBe(`q${MISTAKE_CAP + 24}`);
  });

  it("weak-spot words prioritise mistake words, then weak words", () => {
    const target = allWords[10];
    let s: ProgressState = emptyProgress;
    s = withMistake(s, { prompt: "?", yourAnswer: "x", correct: target.fr, skill: "vocabulaire", wordId: target.id });
    const picked = weakSpotWords(s, 12);
    expect(picked[0].id).toBe(target.id);
    expect(picked.length).toBeGreaterThan(0);
    // no history at all -> Pareto fallback
    expect(weakSpotWords(emptyProgress, 12).length).toBe(12);
  });

  it("weakest categories rank by accuracy", () => {
    let s: ProgressState = emptyProgress;
    const catWords = allWords.filter((w) => w.categoryId === "salutations").slice(0, 4);
    for (const w of catWords) {
      s = withWordResult(s, w.id, false);
      s = withWordResult(s, w.id, false);
    }
    const weak = weakestCategories(s);
    expect(weak[0]?.categoryId).toBe("salutations");
    expect(weak[0]?.accuracy).toBe(0);
  });
});

describe("pareto resolution", () => {
  it("all Top 100 words and Top 20 verbs resolve in real data", () => {
    const words = resolveParetoWords();
    expect(words.missing).toEqual([]);
    expect(words.resolved.length).toBe(100);
    expect(new Set(words.resolved.map((w) => w.id)).size).toBe(100);
    const verbs = resolveParetoVerbs();
    expect(verbs.missing).toEqual([]);
    expect(verbs.resolved.length).toBe(20);
  });
});

describe("i+1 story estimator", () => {
  it("labels stories and recommends parfait first", () => {
    const fresh = recommendStories(emptyProgress);
    expect(fresh.length).toBe(stories.length);
    for (const fit of fresh) {
      expect(fit.knownPct).toBeGreaterThanOrEqual(0);
      expect(fit.knownPct).toBeLessThanOrEqual(100);
      expect(["facile", "parfait", "difficile"]).toContain(fit.label);
    }
    // a learner who mastered lots of vocabulary sees higher known %
    let s: ProgressState = emptyProgress;
    for (const w of allWords.slice(0, 400)) {
      s = withWordResult(s, w.id, true);
      s = withWordResult(s, w.id, true);
      s = withWordResult(s, w.id, true);
    }
    const before = storyFit(emptyProgress, stories[0]).knownPct;
    const after = storyFit(s, stories[0]).knownPct;
    expect(after).toBeGreaterThan(before);
  });
});

describe("study plan generator", () => {
  it("builds a 7-day plan matching minutes and goal", () => {
    for (const goal of ["delf", "travail", "conversation"] as const) {
      const plan = generateStudyPlan(30, goal);
      expect(plan.length).toBe(7);
      for (const day of plan) {
        expect(day.tasks.length).toBe(3);
        for (const task of day.tasks) {
          expect(task.darija.length).toBeGreaterThan(3);
          expect(task.en.length).toBeGreaterThan(3);
          expect(task.minutes).toBeGreaterThanOrEqual(5);
        }
      }
    }
    expect(generateStudyPlan(10, "delf")[0].tasks.length).toBe(2);
    const delfText = generateStudyPlan(15, "delf").flatMap((d) => d.tasks.map((t) => t.en)).join(" ");
    expect(delfText).toContain("DELF");
  });
});

describe("skill analytics + xp history", () => {
  it("tracks per-skill accuracy and 7-day xp", () => {
    let s: ProgressState = emptyProgress;
    s = withSkillResult(s, "grammaire", 7, 10);
    s = withSkillResult(s, "grammaire", 3, 10);
    expect(skillAccuracy(s, "grammaire")).toBe(50);
    expect(skillAccuracy(s, "oral")).toBeNull();
    s = withXp(s, 40, "2026-12-20");
    s = withXp(s, 25, "2026-12-20");
    s = withXp(s, 10, "2026-12-19");
    const days = xpLastDays(s, "2026-12-20", 7);
    expect(days.length).toBe(7);
    expect(days[6]).toEqual({ day: "2026-12-20", xp: 65 });
    expect(days[5]).toEqual({ day: "2026-12-19", xp: 10 });
    expect(days[0].xp).toBe(0);
  });

  it("junk saves merge cleanly with lab fields", () => {
    const merged = mergeProgress({ xp: "lots", mistakes: "nope", skillStats: { oral: { answered: 4, correct: 3 } }, diary: [1, 2] });
    expect(merged.xp).toBe(0);
    expect(merged.mistakes).toEqual([]);
    expect(merged.skillStats.oral).toEqual({ answered: 4, correct: 3 });
    expect(merged.skillStats.lecture).toEqual({ answered: 0, correct: 0 });
  });
});
