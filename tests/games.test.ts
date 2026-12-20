import { describe, expect, it } from "vitest";
import { allWords, categoryById } from "../data/content";
import { conjugate, conjugateExtended, masterVerbs, verbById } from "../data/verb-master";
import { adjectiveById } from "../data/adjectives";
import { normalizeFr } from "../lib/evaluate";
import {
  BINGO_LINES,
  GAMES,
  HANGMAN_KEYS,
  bingoLinesComplete,
  checkWheelAnswer,
  dailyGameId,
  gameMeaning,
  genAnagramSet,
  genBingo,
  genBoss,
  genHangman,
  genMemory,
  genPhraseBuilder,
  genVraiFaux,
  genWheel,
  hangmanAnswerOf,
  memoryScore,
  vraiFauxMultiplier,
} from "../lib/games";
import {
  achievements,
  emptyProgress,
  mergeProgress,
  withGameResult,
  type ProgressState,
  type WordProgress,
} from "../lib/storage";
import type { HelpLang } from "../lib/types";

/** Deterministic rng for stable tests. */
function seededRng(seed = 42): () => number {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

const LANGS: HelpLang[] = ["darija", "english", "francais"];
const NOW = new Date("2026-12-20T10:00:00").getTime();

describe("games hub meta + daily rotation", () => {
  it("has 8 games with titles and how-to in 3 languages", () => {
    expect(GAMES).toHaveLength(8);
    expect(new Set(GAMES.map((g) => g.id)).size).toBe(8);
    for (const g of GAMES) {
      for (const lang of LANGS) {
        expect(g.title[lang].length, `${g.id} title ${lang}`).toBeGreaterThan(2);
        expect(g.how[lang].length, `${g.id} how ${lang}`).toBeGreaterThan(10);
      }
    }
  });

  it("daily game rotates through all 8 over 8 consecutive days", () => {
    const days = Array.from({ length: 8 }, (_, i) => `2026-12-${String(20 + i).padStart(2, "0")}`);
    const ids = days.map(dailyGameId);
    expect(new Set(ids).size).toBe(8);
    expect(dailyGameId("2026-12-20")).toBe(dailyGameId("2026-12-20"));
    expect(dailyGameId("not-a-date")).toBeTruthy();
  });
});

describe("memory pairs", () => {
  it.each(LANGS)("6 unique pairs, fr ↔ meaning, in %s", (lang) => {
    for (const seed of [1, 7, 99]) {
      const game = genMemory({ lang, rng: seededRng(seed) });
      expect(game.words).toHaveLength(6);
      expect(game.cards).toHaveLength(12);
      expect(new Set(game.words.map((w) => w.id)).size).toBe(6);
      expect(new Set(game.words.map((w) => normalizeFr(w.fr))).size).toBe(6);
      expect(new Set(game.words.map((w) => normalizeFr(gameMeaning(w, lang)))).size).toBe(6);
      for (const word of game.words) {
        const pair = game.cards.filter((c) => c.wordId === word.id);
        expect(pair).toHaveLength(2);
        expect(pair.find((c) => c.kind === "fr")?.text).toBe(word.fr);
        expect(pair.find((c) => c.kind === "meaning")?.text).toBe(gameMeaning(word, lang));
      }
    }
  });

  it("score rewards fewer moves and less time", () => {
    expect(memoryScore(6, 20)).toBeGreaterThan(memoryScore(14, 20));
    expect(memoryScore(6, 20)).toBeGreaterThan(memoryScore(6, 120));
    expect(memoryScore(100, 9999)).toBeGreaterThanOrEqual(10);
  });

  it("due/weak words are weighted into games more often", () => {
    const dueWords = allWords.slice(0, 30);
    const progress: WordProgress = { box: 1, seen: 3, correct: 0, wrong: 3, lastSeen: NOW - 1000, dueAt: NOW - 1000 };
    const state: ProgressState = {
      ...emptyProgress,
      words: Object.fromEntries(dueWords.map((w) => [w.id, progress])),
    };
    const dueIds = new Set(dueWords.map((w) => w.id));
    let hits = 0;
    for (let seed = 0; seed < 60; seed++) {
      const game = genMemory({ lang: "darija", rng: seededRng(seed * 13 + 5), state, now: NOW });
      hits += game.words.filter((w) => dueIds.has(w.id)).length;
    }
    // random would give ~13 of 360 slots; SRS weighting should give far more
    expect(hits).toBeGreaterThan(25);
  });
});

describe("pendu (hangman)", () => {
  it.each(LANGS)("word/clue/letters are valid in %s", (lang) => {
    const keyboard = new Set(HANGMAN_KEYS);
    for (let seed = 0; seed < 25; seed++) {
      const game = genHangman({ lang, rng: seededRng(seed * 7 + 3) });
      expect(game.answer).toBe(hangmanAnswerOf(game.word));
      expect(game.answer.length).toBeGreaterThanOrEqual(3);
      expect(game.answer.length).toBeLessThanOrEqual(10);
      for (const ch of game.answer) expect(keyboard.has(ch), `${game.answer} letter ${ch}`).toBe(true);
      expect(game.clue.trim().length).toBeGreaterThan(0);
      expect(normalizeFr(game.clue)).not.toContain(normalizeFr(game.answer));
      expect(categoryById.has(game.categoryId)).toBe(true);
      expect(game.categoryTitle.length).toBeGreaterThan(0);
    }
  });
});

describe("anagramme", () => {
  it("letters are a permutation of the answer, never pre-solved", () => {
    for (const seed of [2, 17, 123]) {
      const rounds = genAnagramSet(5, { lang: "darija", rng: seededRng(seed) });
      expect(rounds).toHaveLength(5);
      expect(new Set(rounds.map((r) => r.answer)).size).toBe(5);
      for (const round of rounds) {
        expect([...round.letters].sort().join("")).toBe([...round.answer].sort().join(""));
        expect(round.letters.join("")).not.toBe(round.answer);
        expect(round.hint.trim().length).toBeGreaterThan(0);
        if (round.kind === "verb") {
          const verb = verbById[round.verbId!];
          expect(verb).toBeTruthy();
          expect(conjugateExtended(verb, round.tense!)[0].toLowerCase()).toBe(round.answer);
        } else {
          expect(hangmanAnswerOf(round.word!)).toBe(round.answer);
        }
      }
    }
  });
});

describe("vrai ou faux", () => {
  it.each(LANGS)("true statements are correct, false ones are actually wrong (%s)", (lang) => {
    const statements = genVraiFaux(60, { lang, rng: seededRng(31) });
    expect(statements).toHaveLength(60);
    expect(new Set(statements.map((s) => s.kind))).toEqual(new Set(["translation", "adjective", "verb"]));
    expect(statements.some((s) => s.isTrue)).toBe(true);
    expect(statements.some((s) => !s.isTrue)).toBe(true);
    for (const s of statements) {
      expect(s.isTrue, s.text).toBe(normalizeFr(s.shown) === normalizeFr(s.correct));
      expect(s.correction.length).toBeGreaterThan(0);
      if (s.kind === "translation") {
        expect(s.correct).toBe(gameMeaning(s.word!, lang));
      } else if (s.kind === "adjective") {
        expect(s.correct).toBe(adjectiveById[s.adjectiveId!].example);
      } else {
        const verb = verbById[s.verbId!];
        const allForms = (["present", "passeCompose", "futurSimple", "imparfait"] as const).flatMap((t) => conjugate(verb, t));
        expect(allForms).toContain(s.correct);
      }
    }
  });

  it("streak multiplier grows and caps", () => {
    expect(vraiFauxMultiplier(0)).toBe(1);
    expect(vraiFauxMultiplier(3)).toBe(2);
    expect(vraiFauxMultiplier(30)).toBe(4);
  });
});

describe("phrase builder", () => {
  it("tiles reconstruct the sentence and start shuffled", () => {
    for (const seed of [4, 55]) {
      const rounds = genPhraseBuilder(5, { lang: "english", rng: seededRng(seed) });
      expect(rounds).toHaveLength(5);
      expect(new Set(rounds.map((r) => r.source)).size).toBe(2); // chunks + verb trios
      for (const round of rounds) {
        expect([...round.tiles].sort()).toEqual([...round.answerTokens].sort());
        expect(round.answerTokens.join(" ")).toBe(round.sentence);
        expect(round.tiles.join(" ")).not.toBe(round.sentence);
        expect(round.hint.trim().length).toBeGreaterThan(0);
        if (round.source === "verb") expect(verbById[round.verbId!]).toBeTruthy();
      }
    }
  });
});

describe("roue des verbes", () => {
  it("5 rounds, verb/tense/je-form valid vs verb-master", () => {
    const rounds = genWheel(5, { rng: seededRng(8) });
    expect(rounds).toHaveLength(5);
    expect(new Set(rounds.map((r) => r.verb.id)).size).toBe(5);
    for (const round of rounds) {
      expect(masterVerbs).toContain(round.verb);
      expect(["present", "passeCompose", "futurSimple"]).toContain(round.tense);
      expect(round.form).toBe(conjugateExtended(round.verb, round.tense)[0]);
      expect(checkWheelAnswer(round.form, round)).toBe(true);
      expect(checkWheelAnswer(round.subjectForm, round)).toBe(true);
      // accent-tolerant
      expect(checkWheelAnswer(normalizeFr(round.form), round)).toBe(true);
      expect(checkWheelAnswer("nimportequoi", round)).toBe(false);
      expect(checkWheelAnswer("", round)).toBe(false);
    }
  });
});

describe("bingo des mots", () => {
  it("9 unique words, every prompt target is on the card", () => {
    for (const lang of LANGS) {
      const game = genBingo({ lang, rng: seededRng(21) });
      expect(game.words).toHaveLength(9);
      expect(new Set(game.words.map((w) => w.id)).size).toBe(9);
      expect(new Set(game.words.map((w) => normalizeFr(w.fr))).size).toBe(9);
      expect(new Set(game.words.map((w) => normalizeFr(gameMeaning(w, lang))))).toHaveLength(9);
      expect(game.prompts).toHaveLength(9);
      expect(new Set(game.prompts.map((w) => w.id))).toEqual(new Set(game.words.map((w) => w.id)));
    }
  });

  it("line detection covers rows, columns, diagonals", () => {
    expect(BINGO_LINES).toHaveLength(8);
    expect(bingoLinesComplete(new Set([0, 1, 2]))).toEqual([0]);
    expect(bingoLinesComplete([0, 4, 8])).toEqual([6]);
    expect(bingoLinesComplete(new Set([0, 1, 3]))).toEqual([]);
    expect(bingoLinesComplete(new Set([0, 1, 2, 3, 4, 5, 6, 7, 8]))).toHaveLength(8);
  });
});

describe("boss battle", () => {
  it.each(LANGS)("10 valid mixed questions at A2, answer in options (%s)", (lang) => {
    for (const seed of [6, 42]) {
      const questions = genBoss({ lang, level: "A2", rng: seededRng(seed) });
      expect(questions).toHaveLength(10);
      const kindCounts = new Map<string, number>();
      for (const q of questions) kindCounts.set(q.kind, (kindCounts.get(q.kind) ?? 0) + 1);
      expect(kindCounts).toEqual(
        new Map([["vocab", 2], ["verb", 2], ["adjective", 2], ["oral", 2], ["reading", 2]]),
      );
      for (const q of questions) {
        expect(q.options, q.prompt).toHaveLength(4);
        expect(new Set(q.options.map(normalizeFr)).size, q.prompt).toBe(4);
        expect(q.options).toContain(q.answer);
        expect(q.prompt.trim().length).toBeGreaterThan(0);
        expect(q.explanation.trim().length).toBeGreaterThan(0);
        if (q.kind === "verb") {
          const verb = verbById[q.verbId!];
          const allForms = (["present", "passeCompose", "futurSimple", "imparfait"] as const).flatMap((t) => conjugate(verb, t));
          expect(allForms).toContain(q.answer);
        }
        if (q.kind === "adjective") {
          const adj = adjectiveById[q.adjectiveId!];
          expect([adj.masc, adj.fem, adj.mascPlural, adj.femPlural]).toContain(q.answer);
          expect(q.prompt).toContain("___");
        }
      }
    }
  });
});

describe("games storage", () => {
  it("old saves merge with game defaults", () => {
    const merged = mergeProgress({ xp: 120, words: {} });
    expect(merged.gameBest).toEqual({});
    expect(merged.gamesPlayed).toBe(0);
    expect(merged.dailyGameDay).toBeNull();
    expect(merged.bossWins).toBe(0);
    expect(merged.xp).toBe(120);
  });

  it("junk game fields are repaired, valid ones kept", () => {
    const merged = mergeProgress({
      xp: 10,
      gameBest: { memory: 90, pendu: "lots", bingo: -5, boss: Number.NaN, roue: 42 },
      gamesPlayed: "many",
      bossWins: -2,
      dailyGameDay: 20261220,
    });
    expect(merged.gameBest).toEqual({ memory: 90, roue: 42 });
    expect(merged.gamesPlayed).toBe(0);
    expect(merged.bossWins).toBe(0);
    expect(merged.dailyGameDay).toBeNull();

    const junk = mergeProgress({ gameBest: [1, 2, 3], gamesPlayed: null });
    expect(junk.gameBest).toEqual({});
    expect(junk.gamesPlayed).toBe(0);
    expect(mergeProgress(null).gameBest).toEqual({});
    expect(mergeProgress("garbage").gamesPlayed).toBe(0);
  });

  it("withGameResult updates best, counters, boss wins, daily day", () => {
    let s = withGameResult(emptyProgress, "memory", 80);
    expect(s.gameBest.memory).toBe(80);
    expect(s.gamesPlayed).toBe(1);
    s = withGameResult(s, "memory", 50); // lower score: best kept, still counts
    expect(s.gameBest.memory).toBe(80);
    expect(s.gamesPlayed).toBe(2);
    s = withGameResult(s, "boss", 100, { bossWin: true, dailyDay: "2026-12-20" });
    expect(s.gameBest.boss).toBe(100);
    expect(s.bossWins).toBe(1);
    expect(s.dailyGameDay).toBe("2026-12-20");
    s = withGameResult(s, "pendu", Number.NaN);
    expect(s.gameBest.pendu).toBe(0);
    expect(s.gamesPlayed).toBe(4);
    // original state untouched
    expect(emptyProgress.gamesPlayed).toBe(0);
  });

  it("game achievements unlock at 1 game, boss win, 10 games", () => {
    const byId = (id: string) => achievements.find((a) => a.id === id)!;
    expect(byId("game-first").test(emptyProgress)).toBe(false);
    expect(byId("game-first").test(withGameResult(emptyProgress, "bingo", 10))).toBe(true);
    expect(byId("game-boss-win").test(emptyProgress)).toBe(false);
    expect(byId("game-boss-win").test(withGameResult(emptyProgress, "boss", 90, { bossWin: true }))).toBe(true);
    let s = emptyProgress;
    for (let i = 0; i < 10; i++) s = withGameResult(s, "roue", 10);
    expect(byId("game-10").test(s)).toBe(true);
  });
});
