import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  PONT_ITEMS, PONT_LEVELS, PONT_MISSIONS, applyPontRun, buildPontResult,
  buildPontSession, mergePontProgress, pontCharges, pontItemsFor,
  pontMissionsDone, pontStars, pontTotalStars,
} from "../lib/game-pont";
import { applyAnimeSession, emptyAnimeCity } from "../lib/anime-city";

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

describe("Pont Néon levels and boss", () => {
  it("6 grammar levels + mixed boss, each pool covers target plus retries", () => {
    expect(PONT_LEVELS).toHaveLength(7);
    expect(PONT_LEVELS.slice(0, 6).every((l) => !l.boss)).toBe(true);
    expect(PONT_LEVELS[6].boss).toBe(true);
    expect(PONT_LEVELS[6].category).toBe("boss");
    expect(new Set(PONT_LEVELS.map((l) => l.category)).size).toBe(7);
    for (const level of PONT_LEVELS) {
      expect(pontItemsFor(level.id).length, level.id).toBeGreaterThanOrEqual(level.target + 4);
    }
    // boss mixes families: its correct forms span pronouns/relatives/determiners
    const bossCorrect = new Set(pontItemsFor(PONT_LEVELS[6].id).map((i) => i.correct));
    for (const form of ["y", "en", "qui", "que", "dont", "où", "Cette", "Cet"]) {
      expect(bossCorrect.has(form), form).toBe(true);
    }
  });

  it("items: unique ids/prompts, correct once among 4 near-miss choices", () => {
    expect(new Set(PONT_ITEMS.map((i) => i.id)).size).toBe(PONT_ITEMS.length);
    const prompts = PONT_ITEMS.map((i) => `${i.before}___${i.after}`);
    expect(new Set(prompts).size).toBe(PONT_ITEMS.length);
    for (const level of PONT_LEVELS) {
      const session = buildPontSession(level.id, { seed: 42 });
      expect(new Set(session.map((r) => r.promptFr)).size).toBe(session.length);
      for (const round of session) {
        expect(round.promptFr).toContain("___");
        expect(round.fullFr).not.toContain("___");
        expect(round.fullFr).toContain(round.correct.trim());
        expect(round.choices).toHaveLength(4);
        expect(new Set(round.choices).size).toBe(4);
        expect(round.choices.filter((c) => c === round.correct)).toHaveLength(1);
        expect(round.distractors).not.toContain(round.correct);
      }
    }
  });

  it("seeded session is deterministic and excludes used prompts", () => {
    const a = buildPontSession("pont-articles", { seed: 7 }).map((r) => r.id);
    const b = buildPontSession("pont-articles", { seed: 7 }).map((r) => r.id);
    expect(a).toEqual(b);
    const fresh = buildPontSession("pont-articles", { seed: 7, excludeIds: a.slice(0, 5) });
    expect(fresh.some((r) => a.slice(0, 5).includes(r.id))).toBe(false);
  });

  it("explanations: Darija in Arabic script only, English present, French separate", () => {
    for (const item of PONT_ITEMS) {
      expect(item.whyDarija, item.id).toMatch(/[\u0600-\u06FF]/);
      expect(item.whyDarija, item.id).not.toMatch(/[A-Za-z]/);
      expect(item.whyEn.length, item.id).toBeGreaterThan(8);
      expect(item.contextFr.length, item.id).toBeGreaterThan(2);
    }
  });
});

describe("Pont Néon scoring, missions, progress", () => {
  it("session result: district pont, deduped ids, total = attempts", () => {
    const result = buildPontResult({
      levelId: "pont-boss", sessionId: "pont:test:1",
      correctIds: ["pont:boss:1", "pont:boss:1", "pont:boss:2"],
      wrongIds: ["pont:boss:3", "pont:boss:2"],
      bestCombo: 5, day: "2026-12-31",
    });
    expect(result).toEqual({
      districtId: "pont", sessionId: "pont:test:1",
      correctIds: ["pont:boss:1", "pont:boss:2"], wrongIds: ["pont:boss:3"],
      correct: 2, total: 3, bestCombo: 5, day: "2026-12-31",
    });
  });

  it("wrong-only session earns nothing through the shared chest", () => {
    const result = buildPontResult({
      levelId: "pont-articles", sessionId: "pont:test:wrong",
      correctIds: [], wrongIds: ["pont:articles:1", "pont:articles:2"],
      bestCombo: 0, day: "2026-12-31",
    });
    const { reward } = applyAnimeSession(emptyAnimeCity, result);
    expect(reward).toMatchObject({ xp: 0, coins: 0, keys: 0, stars: 0 });
  });

  it("stars, combo charges and missions", () => {
    expect(pontStars(8, 8)).toBe(3);
    expect(pontStars(7, 10)).toBe(2);
    expect(pontStars(5, 10)).toBe(1);
    expect(pontStars(0, 10)).toBe(0);
    expect(pontCharges(6, 1)).toBe(1);
    expect(pontCharges(2, 0)).toBe(0);
    expect(PONT_MISSIONS).toHaveLength(3);
    expect(pontMissionsDone({
      correct: 8, wrong: 0, bestCombo: 8, specialsUsed: 1, integrityLeft: 3, cleared: true,
    })).toEqual(["combo-3", "intact", "special"]);
    expect(pontMissionsDone({
      correct: 3, wrong: 3, bestCombo: 2, specialsUsed: 0, integrityLeft: 0, cleared: false,
    })).toEqual([]);
  });

  it("progress: clearing unlocks next, stars/best never shrink, junk is sanitized", () => {
    const afterFirst = applyPontRun(null, {
      levelId: "pont-articles", correct: 8, total: 9, cleared: true,
    });
    expect(afterFirst.unlocked).toBe(1);
    expect(afterFirst.cleared).toContain("pont-articles");
    expect(afterFirst.stars["pont-articles"]).toBe(2);
    const afterFail = applyPontRun(afterFirst, {
      levelId: "pont-pronoms", correct: 2, total: 5, cleared: false,
    });
    expect(afterFail.unlocked).toBe(1);
    expect(afterFail.stars["pont-articles"]).toBe(2);
    expect(pontTotalStars(afterFail)).toBe(2);
    expect(mergePontProgress({ unlocked: 99, stars: { nope: 3 }, cleared: ["pont-boss", 4] }))
      .toMatchObject({ unlocked: 6, stars: {}, cleared: ["pont-boss"] });
    expect(mergePontProgress("junk").unlocked).toBe(0);
  });
});

describe("Pont Néon component contract", () => {
  it("exact props, district pont, sound, own storage, one viewport, no typing/TTS", () => {
    const component = read("components/GamePont.tsx");
    expect(component).toContain(
      "export function GamePontGame({ lang, today, onExit, onNext, onClaim }: {",
    );
    expect(component).toContain("lang: HelpLang;");
    expect(component).toContain("today: string;");
    expect(component).toContain("onExit: () => void;");
    expect(component).toContain("onNext: () => void;");
    expect(component).toContain("onClaim: (result: AnimeSessionResult) => AnimeReward;");
    expect(component).toContain('district "pont"');
    expect(component).toContain("playTop30Sound");
    expect(component).toContain("loadTop30SoundMuted");
    expect(component).toContain("saveTop30SoundMuted");
    expect(component).toContain("PONT_PROGRESS_KEY");
    expect(component).toContain("pick(lang");
    expect(component).toContain("darijaAr(round.whyDarija)");
    expect(component).toContain("height:calc(100dvh - 168px)");
    expect(component).toContain("pont-scene-crack");
    expect(component).toContain("pont-chest");
    expect(component).not.toContain("<input");
    expect(component).not.toContain("VoiceRecorder");
    expect(component).not.toContain("speechSynthesis");
    expect(component).not.toContain("SpeechRecognition");
    const lib = read("lib/game-pont.ts");
    expect(lib).toContain("seededRng");
    expect(lib).toContain("shuffleSeeded");
    expect(lib).toContain('"frenchy-pont-v1"');
  });
});
