import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { conjugate, masterVerbs, verbFamilies } from "../data/verb-master";
import {
  USINE_DISTRICT_ID, USINE_LEVELS, USINE_PRONOUNS, USINE_TENSES, USINE_TENSE_META,
  applyUsineShift, buildUsineChoices, buildUsineRetry, buildUsineSession,
  emptyUsineProgress, evaluateUsineMissions, isUsineLevelUnlocked,
  mergeUsineProgress, tenseForMarker, usineBeltSeconds, usineChargeEarned,
  usineFrontierLevel, usineLevelById, usineMissions, usineStars, usineVerbPool,
  wrongAuxiliaryForm,
} from "../lib/game-usine";
import { seededRng } from "../lib/anime-city";

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const component = read("components/GameUsine.tsx");
const lib = read("lib/game-usine.ts");

describe("Usine des Temps levels", () => {
  it("has 6+ family levels plus a mixed boss, covering every family once", () => {
    expect(USINE_LEVELS.length).toBeGreaterThanOrEqual(7);
    const familyLevels = USINE_LEVELS.filter((l) => !l.boss);
    expect(familyLevels).toHaveLength(verbFamilies.length);
    expect(new Set(familyLevels.map((l) => l.familyId))).toEqual(
      new Set(verbFamilies.map((f) => f.id)),
    );
    const boss = USINE_LEVELS[USINE_LEVELS.length - 1];
    expect(boss.boss).toBe(true);
    expect(boss.familyId).toBeNull();
    expect(usineVerbPool(boss)).toHaveLength(masterVerbs.length);
    for (const level of familyLevels) {
      expect(usineVerbPool(level).every((v) => v.family === level.familyId)).toBe(true);
      expect(level.rounds).toBeGreaterThanOrEqual(10);
      expect(level.beltSeconds).toBeGreaterThanOrEqual(11);
    }
    expect(boss.beltSeconds).toBeLessThan(familyLevels[0].beltSeconds);
    expect(USINE_DISTRICT_ID).toBe("usine");
  });

  it("every level has three missions and Darija-first explanations", () => {
    for (const level of USINE_LEVELS) {
      expect(usineMissions(level).map((m) => m.id)).toEqual(["ship", "combo", "clean"]);
      expect(level.patternDarija).toMatch(/[؀-ۿ]/);
      expect(level.patternEnglish.length).toBeGreaterThan(10);
    }
    for (const tense of USINE_TENSES) {
      expect(USINE_TENSE_META[tense].darija).toMatch(/[؀-ۿ]/);
      expect(USINE_TENSE_META[tense].hintDarija).toMatch(/[؀-ۿ]/);
      for (const marker of USINE_TENSE_META[tense].markers) {
        expect(tenseForMarker(marker)).toBe(tense);
      }
    }
  });
});

describe("Usine sessions: pronouns, tenses, families, boss", () => {
  it("a family shift covers all pronouns and all 4 tenses, no repeated sentence", () => {
    for (const level of USINE_LEVELS) {
      const session = buildUsineSession(level.id, { seed: 42 });
      expect(session).toHaveLength(level.rounds);
      expect(new Set(session.map((r) => r.id)).size).toBe(session.length);
      expect(new Set(session.map((r) => r.sentenceBlank)).size).toBe(session.length);
      expect(new Set(session.map((r) => r.personIndex))).toEqual(new Set([0, 1, 2, 3, 4, 5]));
      expect(new Set(session.map((r) => r.pronoun))).toEqual(new Set(USINE_PRONOUNS));
      expect(new Set(session.map((r) => r.tense))).toEqual(new Set(USINE_TENSES));
      for (const round of session) {
        expect(round.levelId).toBe(level.id);
        expect(round.correctForm).toBe(conjugate(round.verb, round.tense)[round.personIndex]);
        expect(round.marker).toBeTruthy();
        expect(tenseForMarker(round.marker)).toBe(round.tense);
        expect(round.sentenceBlank).toContain("___");
        expect(round.sentenceBlank).toContain(round.marker);
        expect(round.sentenceFull).toContain(round.correctForm);
        expect(round.meaningDarija).toMatch(/[؀-ۿ]/);
        expect(round.meaningEnglish.length).toBeGreaterThan(1);
        if (!level.boss) expect(round.familyId).toBe(level.familyId);
      }
    }
  });

  it("boss mixes many families in one shift", () => {
    const boss = USINE_LEVELS.find((l) => l.boss)!;
    for (const seed of [1, 7, 42, 2026]) {
      const session = buildUsineSession(boss.id, { seed });
      expect(new Set(session.map((r) => r.familyId)).size).toBeGreaterThanOrEqual(6);
      expect(new Set(session.map((r) => r.tense))).toEqual(new Set(USINE_TENSES));
      expect(new Set(session.map((r) => r.personIndex)).size).toBe(6);
    }
  });

  it("sessions are seeded and exclusions are honoured", () => {
    const level = USINE_LEVELS[0];
    const a = buildUsineSession(level.id, { seed: "2026-12-31" });
    const b = buildUsineSession(level.id, { seed: "2026-12-31" });
    expect(a.map((r) => r.id)).toEqual(b.map((r) => r.id));
    const fresh = buildUsineSession(level.id, {
      seed: "next",
      excludeSentenceIds: a.map((r) => r.id),
    });
    expect(fresh.some((r) => a.some((x) => x.id === r.id))).toBe(false);
  });

  it("a fresh retry keeps the tense lesson but never repeats the sentence", () => {
    for (const level of USINE_LEVELS) {
      const session = buildUsineSession(level.id, { seed: 99 });
      const missed = session[0];
      const retry = buildUsineRetry(level.id, {
        seed: 1234,
        excludeSentenceIds: session.map((r) => r.id),
        focusTense: missed.tense,
      });
      expect(retry).not.toBeNull();
      expect(retry!.tense).toBe(missed.tense);
      expect(session.map((r) => r.id)).not.toContain(retry!.id);
      expect(session.map((r) => r.sentenceBlank)).not.toContain(retry!.sentenceBlank);
      if (!level.boss) expect(retry!.familyId).toBe(level.familyId);
    }
  });
});

describe("Usine choices: plausible traps, exactly one right", () => {
  it("every verb × tense × pronoun yields 4 unique choices with one correct", () => {
    const rng = seededRng(7);
    for (const verb of masterVerbs) {
      for (const tense of USINE_TENSES) {
        for (let person = 0; person < 6; person += 1) {
          const choices = buildUsineChoices(verb, person, tense, rng);
          expect(choices).toHaveLength(4);
          expect(new Set(choices.map((c) => c.form.toLowerCase())).size).toBe(4);
          const correct = choices.filter((c) => c.kind === "correct");
          expect(correct).toHaveLength(1);
          expect(correct[0].form).toBe(conjugate(verb, tense)[person]);
          // No trap may accidentally be the correct string (je parle = il parle).
          for (const choice of choices) {
            if (choice.kind !== "correct") expect(choice.form).not.toBe(correct[0].form);
          }
        }
      }
    }
  });

  it("traps are wrong-pronoun, wrong-tense and wrong-auxiliary forms", () => {
    const rng = seededRng(11);
    const kinds = new Set<string>();
    for (const level of USINE_LEVELS) {
      for (const round of buildUsineSession(level.id, { seed: 5 })) {
        for (const choice of round.choices) kinds.add(choice.kind);
        expect(round.choices.some((c) => c.kind === "wrong-pronoun")).toBe(true);
        if (round.tense === "passeCompose") {
          const auxTrap = round.choices.find((c) => c.kind === "wrong-auxiliary");
          expect(auxTrap, round.id).toBeTruthy();
          expect(auxTrap!.form).toBe(wrongAuxiliaryForm(round.verb, round.personIndex));
          expect(auxTrap!.form).not.toBe(round.correctForm);
        } else {
          expect(round.choices.some((c) => c.kind === "wrong-tense")).toBe(true);
        }
      }
    }
    expect(kinds).toContain("wrong-pronoun");
    expect(kinds).toContain("wrong-tense");
    expect(kinds).toContain("wrong-auxiliary");
    void rng;
  });

  it("wrong auxiliary flips avoir/être, including reflexives and the house of être", () => {
    const byId = (id: string) => masterVerbs.find((v) => v.id === id)!;
    expect(wrongAuxiliaryForm(byId("parler"), 0)).toBe("suis parlé");
    expect(wrongAuxiliaryForm(byId("aller"), 0)).toBe("ai allé");
    expect(wrongAuxiliaryForm(byId("aller"), 3)).toBe("avons allés");
    expect(wrongAuxiliaryForm(byId("se-lever"), 0)).toBe("me ai levé");
    expect(wrongAuxiliaryForm(byId("etre"), 0)).toBe("suis été");
  });
});

describe("Usine specials, missions, stars and own progress", () => {
  it("combo charges a special every three, slow belt really slows", () => {
    expect(usineChargeEarned(2, 3)).toBe(true);
    expect(usineChargeEarned(3, 4)).toBe(false);
    expect(usineChargeEarned(5, 6)).toBe(true);
    expect(usineChargeEarned(3, 3)).toBe(false);
    const level = USINE_LEVELS[0];
    expect(usineBeltSeconds(level, true)).toBeGreaterThan(usineBeltSeconds(level, false));
  });

  it("wrong-only earns no stars and unlocks nothing", () => {
    expect(usineStars(0, 10)).toBe(0);
    expect(usineStars(5, 10)).toBe(1);
    expect(usineStars(7, 10)).toBe(2);
    expect(usineStars(9, 10)).toBe(3);
    const level = USINE_LEVELS[0];
    const failed = applyUsineShift(emptyUsineProgress, level.id, {
      correct: 0, total: 5, wrong: 5, bestCombo: 0, shipped: 0, target: level.rounds,
    });
    expect(failed.stars).toBe(0);
    expect(failed.unlockedNext).toBe(false);
    expect(failed.progress.unlocked).toBe(1);
    expect(failed.missionsDone).toEqual([]);
  });

  it("one star unlocks the next workshop; missions and progress persist in shape", () => {
    const level = USINE_LEVELS[0];
    const stats = {
      correct: 10, total: 11, wrong: 1, bestCombo: 6, shipped: 10, target: level.rounds,
    };
    expect(evaluateUsineMissions(level, stats)).toEqual(["ship", "combo", "clean"]);
    const applied = applyUsineShift(emptyUsineProgress, level.id, stats);
    expect(applied.stars).toBe(3);
    expect(applied.unlockedNext).toBe(true);
    expect(applied.newlyDone).toEqual(["ship", "combo", "clean"]);
    expect(isUsineLevelUnlocked(applied.progress, USINE_LEVELS[1])).toBe(true);
    expect(isUsineLevelUnlocked(applied.progress, USINE_LEVELS[2])).toBe(false);
    expect(usineFrontierLevel(applied.progress).id).toBe(USINE_LEVELS[1].id);
    // Round-trip through the stored JSON shape.
    const restored = mergeUsineProgress(JSON.parse(JSON.stringify(applied.progress)));
    expect(restored).toEqual(applied.progress);
    expect(mergeUsineProgress("junk").unlocked).toBe(1);
    expect(mergeUsineProgress({ unlocked: 999 }).unlocked).toBe(USINE_LEVELS.length);
    // Replaying does not re-report missions as new.
    const again = applyUsineShift(applied.progress, level.id, stats);
    expect(again.newlyDone).toEqual([]);
    expect(again.progress.plays[level.id]).toBe(2);
  });

  it("boss needs the path: locked until the previous workshop earns a star", () => {
    const boss = USINE_LEVELS[USINE_LEVELS.length - 1];
    expect(isUsineLevelUnlocked(emptyUsineProgress, boss)).toBe(false);
    const almost = { ...emptyUsineProgress, unlocked: USINE_LEVELS.length - 1 };
    expect(isUsineLevelUnlocked(almost, boss)).toBe(false);
    const beforeBoss = USINE_LEVELS[USINE_LEVELS.length - 2];
    const opened = applyUsineShift(almost, beforeBoss.id, {
      correct: 6, total: 10, wrong: 4, bestCombo: 3, shipped: 6, target: beforeBoss.rounds,
    });
    expect(opened.unlockedNext).toBe(true);
    expect(isUsineLevelUnlocked(opened.progress, boss)).toBe(true);
    expect(usineLevelById("nope").id).toBe(USINE_LEVELS[0].id);
  });
});

describe("GameUsine component contract", () => {
  it("exact props, district usine, sound, own localStorage, chest claim", () => {
    expect(component).toContain("export interface GameUsineProps");
    expect(component).toContain("lang: HelpLang");
    expect(component).toContain("today: string");
    expect(component).toContain("onExit: () => void");
    expect(component).toContain("onNext: () => void");
    expect(component).toContain("onClaim: (result: AnimeSessionResult) => AnimeReward");
    expect(component).toContain("districtId: USINE_DISTRICT_ID");
    expect(lib).toContain('USINE_DISTRICT_ID = "usine"');
    expect(component).toContain("playTop30Sound");
    expect(component).toContain("USINE_STORAGE_KEY");
    expect(component).toContain("window.localStorage.setItem(USINE_STORAGE_KEY");
    expect(component).toContain("onClaim(result.session)");
    expect(component).toContain("export const UsineDesTempsGame = GameUsine");
  });

  it("full game surfaces: path, belt, specials, missions, boss, chest/stars", () => {
    for (const token of [
      "[0, 1, 2, 5, 4, 3, 6, 7, 8]", "buildUsineSession", "buildUsineRetry", "USINE_SPECIALS",
      "usineMissions", "BOSS", "🎁", "★", "🔥", "⚡", "📦",
      "round.marker", "round.pronoun", "round.verb.infinitive", "round.sentenceBlank",
    ]) {
      expect(component, token).toContain(token);
    }
    // Mobile one viewport, inline/tailwind only.
    expect(component).toContain("h-[calc(100dvh-168px)]");
    expect(component).not.toContain("anime-game");
    expect(component).not.toContain("<style");
  });

  it("no speaking, synthetic voice, typing or self-grading", () => {
    for (const banned of [
      "speechSynthesis", "SpeechRecognition", "<input", "<textarea",
      "contentEditable", "self-grade", "selfGrade",
    ]) {
      expect(component, banned).not.toContain(banned);
      expect(lib, banned).not.toContain(banned);
    }
  });
});
