import { describe, expect, it } from "vitest";
import {
  CURRICULUM_LEVELS, LEVEL_CURRICULUM_META, curriculumUnits,
  currentUnit, doneCountForLevel, unitById, unitsForLevel,
} from "../data/curriculum";
import { grammarLessons } from "../data/grammar";
import { dialogues } from "../data/dialogues";
import { allChapters } from "../data/seasons";
import { chunkGroups, oralSections } from "../data/oral";
import { emptyProgress, mergeProgress, withUnitResult } from "../lib/storage";

describe("curriculum map data", () => {
  it("32 units, 8 per level, ids a1-1…b2-8 unique and ordered", () => {
    expect(curriculumUnits).toHaveLength(32);
    const ids = new Set(curriculumUnits.map((u) => u.id));
    expect(ids.size).toBe(32);
    for (const level of CURRICULUM_LEVELS) {
      const units = unitsForLevel(level);
      expect(units, level).toHaveLength(8);
      expect(units.map((u) => u.n)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
      expect(units.map((u) => u.id)).toEqual(
        [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `${level.toLowerCase()}-${n}`),
      );
      expect(LEVEL_CURRICULUM_META[level].vocabNote.darija.length).toBeGreaterThan(3);
    }
    expect(unitById("a1-1")?.level).toBe("A1");
    expect(unitById("b2-8")?.n).toBe(8);
    expect(unitById("nope")).toBeNull();
  });

  it("every unit is complete: tri-text, grammar, vocab, speaking, days", () => {
    for (const u of curriculumUnits) {
      for (const tri of [u.title, u.situation, u.canDo, u.speakingTask, u.vocabTarget.theme]) {
        for (const v of [tri.darija, tri.english, tri.francais]) {
          expect(v.trim().length, `${u.id}: ${v}`).toBeGreaterThanOrEqual(3);
        }
      }
      expect(u.emoji.length, u.id).toBeGreaterThan(0);
      expect(u.grammarFocus.label.trim().length, u.id).toBeGreaterThan(3);
      expect(u.vocabTarget.count, u.id).toBeGreaterThan(0);
      expect(u.estimatedDays, u.id).toBeGreaterThanOrEqual(3);
      expect(u.estimatedDays, u.id).toBeLessThanOrEqual(10);
    }
    // vocab promises: A2 +200, B1 +200, B2 +150
    const sum = (level: string) =>
      curriculumUnits.filter((u) => u.level === level)
        .reduce((n, u) => n + u.vocabTarget.count, 0);
    expect(sum("A2")).toBe(200);
    expect(sum("B1")).toBe(200);
    expect(sum("B2")).toBe(150);
    expect(sum("A1")).toBeGreaterThanOrEqual(300);
  });

  it("all link ids resolve: chapter / dialogue / grammar / oral", () => {
    const chapterIds = new Set(allChapters.map((c) => c.id));
    const dialogueIds = new Set(dialogues.map((d) => d.id));
    const grammarIds = new Set(grammarLessons.map((g) => g.id));
    const oralIds = new Set(oralSections.map((s) => s.id));
    const chunkIds = new Set(chunkGroups.map((g) => g.id));
    for (const u of curriculumUnits) {
      expect(chapterIds.has(u.links.chapterId), `${u.id} chapter ${u.links.chapterId}`).toBe(true);
      expect(dialogueIds.has(u.links.dialogueId), `${u.id} dialogue ${u.links.dialogueId}`).toBe(true);
      expect(grammarIds.has(u.grammarFocus.lessonId), `${u.id} grammar ${u.grammarFocus.lessonId}`).toBe(true);
      for (const extra of u.grammarFocus.extraLessonIds ?? []) {
        expect(grammarIds.has(extra), `${u.id} extra grammar ${extra}`).toBe(true);
      }
      expect(Boolean(u.links.oralSection) || Boolean(u.links.chunkGroup), `${u.id} oral link`).toBe(true);
      if (u.links.oralSection) expect(oralIds.has(u.links.oralSection), `${u.id} oral ${u.links.oralSection}`).toBe(true);
      if (u.links.chunkGroup) expect(chunkIds.has(u.links.chunkGroup), `${u.id} chunk ${u.links.chunkGroup}`).toBe(true);
    }
  });

  it("exit checks: exactly 5 questions, 3 distinct choices, answer in choices", () => {
    for (const u of curriculumUnits) {
      expect(u.exitCheck, u.id).toHaveLength(5);
      for (const q of u.exitCheck) {
        expect(q.prompt.trim().length, u.id).toBeGreaterThanOrEqual(3);
        expect(q.choices, `${u.id}: ${q.prompt}`).toHaveLength(3);
        expect(new Set(q.choices).size, `${u.id}: ${q.prompt}`).toBe(3);
        expect(q.choices).toContain(q.answer);
        for (const c of q.choices) expect(c.trim().length, u.id).toBeGreaterThan(0);
      }
    }
  });
});

describe("unit progress storage", () => {
  it("old saves merge with empty unitProgress; junk is repaired", () => {
    expect(mergeProgress({ xp: 10 }).unitProgress).toEqual({});
    expect(mergeProgress(null).unitProgress).toEqual({});
    expect(mergeProgress({ unitProgress: "junk" }).unitProgress).toEqual({});
    expect(mergeProgress({ unitProgress: [1, 2] }).unitProgress).toEqual({});
    const merged = mergeProgress({
      unitProgress: {
        "a1-1": { done: true, best: 5, at: 123 },
        "a1-2": { done: true, best: 2 }, // done without the score: not trusted
        "a1-3": { done: "yes", best: "4" },
        "a1-4": null,
        "a1-5": { done: false, best: 99, at: -5 },
      },
    });
    expect(merged.unitProgress["a1-1"]).toEqual({ done: true, best: 5, at: 123 });
    expect(merged.unitProgress["a1-2"]).toEqual({ done: false, best: 2 });
    expect(merged.unitProgress["a1-3"]).toEqual({ done: false, best: 0 });
    expect(merged.unitProgress["a1-4"]).toBeUndefined();
    expect(merged.unitProgress["a1-5"]).toEqual({ done: false, best: 5 });
  });

  it("withUnitResult: done at ≥4/5, best/done never go backwards", () => {
    let s = withUnitResult(emptyProgress, "a1-1", 3, 5, 1000);
    expect(s.unitProgress["a1-1"]).toEqual({ done: false, best: 3, at: 1000 });
    s = withUnitResult(s, "a1-1", 4, 5, 2000);
    expect(s.unitProgress["a1-1"]).toEqual({ done: true, best: 4, at: 2000 });
    s = withUnitResult(s, "a1-1", 1, 5, 3000); // weaker retry keeps done + best
    expect(s.unitProgress["a1-1"]).toEqual({ done: true, best: 4, at: 3000 });
    // junk inputs are clamped, other units untouched
    s = withUnitResult(s, "a1-2", 99, 5, 4000);
    expect(s.unitProgress["a1-2"].best).toBe(5);
    expect(s.unitProgress["a1-1"].done).toBe(true);
    // original state not mutated
    expect(emptyProgress.unitProgress).toEqual({});
  });

  it("currentUnit advances through a level and ends at null", () => {
    expect(currentUnit({}, "A1")?.id).toBe("a1-1");
    expect(currentUnit(undefined, "B2")?.id).toBe("b2-1");
    let s = emptyProgress;
    for (let n = 1; n <= 8; n++) {
      expect(currentUnit(s.unitProgress, "A2")?.id).toBe(`a2-${n}`);
      s = withUnitResult(s, `a2-${n}`, 5, 5);
    }
    expect(currentUnit(s.unitProgress, "A2")).toBeNull();
    expect(doneCountForLevel(s.unitProgress, "A2")).toBe(8);
    expect(doneCountForLevel(s.unitProgress, "A1")).toBe(0);
    // a failed exit check does not advance the recommendation
    const failed = withUnitResult(emptyProgress, "b1-1", 2, 5);
    expect(currentUnit(failed.unitProgress, "B1")?.id).toBe("b1-1");
  });
});
