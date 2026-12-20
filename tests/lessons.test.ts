import { describe, expect, it } from "vitest";
import {
  categoryLessons,
  categoryPhrases,
  grammarCategories,
  grammarLessonsExtra,
  oralLessons,
} from "../data/lessons-expand";
import { grammarLessons } from "../data/grammar";
import { categories } from "../data/content";
import { oralSections } from "../data/oral";
import { allGrammarLessons, lessonCounts } from "../lib/lessons";

describe("t3allem lessons expansion — grammar", () => {
  it("reaches at least 60 grammar lessons total", () => {
    expect(allGrammarLessons().length).toBeGreaterThanOrEqual(60);
    expect(lessonCounts().grammar).toBe(allGrammarLessons().length);
  });

  it("adds at least 18 new lessons with unique gx- ids, no duplicates with existing", () => {
    expect(grammarLessonsExtra.length).toBeGreaterThanOrEqual(18);
    const existingIds = new Set(grammarLessons.map((l) => l.id));
    const extraIds = grammarLessonsExtra.map((l) => l.id);
    expect(new Set(extraIds).size).toBe(extraIds.length);
    for (const id of extraIds) {
      expect(id.startsWith("gx-")).toBe(true);
      expect(existingIds.has(id)).toBe(false);
    }
    const allIds = allGrammarLessons().map((l) => l.id);
    expect(new Set(allIds).size).toBe(allIds.length);
  });

  it("every extra lesson has full content and 6 valid questions", () => {
    for (const lesson of grammarLessonsExtra) {
      expect(lesson.titleFr.length).toBeGreaterThan(0);
      expect(lesson.titleDarija.length).toBeGreaterThan(0);
      expect(lesson.titleEn.length).toBeGreaterThan(0);
      expect(lesson.introDarija.length).toBeGreaterThan(0);
      expect(lesson.introEn.length).toBeGreaterThan(0);
      expect(lesson.blocks.length).toBeGreaterThanOrEqual(2);
      for (const block of lesson.blocks) {
        expect(block.heading.length).toBeGreaterThan(0);
        expect(block.lines.length).toBeGreaterThanOrEqual(3);
      }
      expect(lesson.questions).toHaveLength(6);
      for (const question of lesson.questions) {
        expect(question.q.length).toBeGreaterThan(0);
        expect(question.options.length).toBeGreaterThanOrEqual(3);
        expect(question.answer).toBeGreaterThanOrEqual(0);
        expect(question.answer).toBeLessThan(question.options.length);
        expect(question.whyDarija.length).toBeGreaterThan(0);
        expect(question.whyEn.length).toBeGreaterThan(0);
      }
    }
  });

  it("groups grammar into at least 7 categories of at least 4 lessons", () => {
    expect(grammarCategories.length).toBeGreaterThanOrEqual(7);
    for (const category of grammarCategories) {
      expect(category.lessonIds.length).toBeGreaterThanOrEqual(4);
      expect(category.titleFr.length).toBeGreaterThan(0);
      expect(category.titleDarija.length).toBeGreaterThan(0);
      expect(category.titleEn.length).toBeGreaterThan(0);
    }
    expect(lessonCounts().grammarCategories).toHaveLength(grammarCategories.length);
  });

  it("categorizes every grammar lesson exactly once", () => {
    const categorized = grammarCategories.flatMap((c) => c.lessonIds);
    expect(new Set(categorized).size).toBe(categorized.length);
    expect([...categorized].sort()).toEqual(
      allGrammarLessons()
        .map((l) => l.id)
        .sort(),
    );
  });
});

describe("t3allem lessons expansion — vocab category paths", () => {
  it("gives every category a 4-step lesson path", () => {
    for (const category of categories) {
      const lessons = categoryLessons(category.id);
      expect(lessons).toHaveLength(4);
      expect(lessons.map((l) => l.step)).toEqual([1, 2, 3, 4]);
      expect(lessons.map((l) => l.kind)).toEqual(["decouvrir", "phrases", "dialogue", "test"]);
      for (const lesson of lessons) {
        expect(lesson.id).toBe(`${category.id}-l${lesson.step}`);
        expect(lesson.categoryId).toBe(category.id);
        expect(lesson.titleDarija.length).toBeGreaterThan(0);
        expect(lesson.titleEn.length).toBeGreaterThan(0);
        expect(lesson.titleFr.length).toBeGreaterThan(0);
      }
    }
    const counts = lessonCounts();
    expect(counts.vocabCategories).toBe(categories.length);
    expect(counts.vocabLessons).toBe(categories.length * 4);
  });

  it("has at least 4 authored phrases for every category id", () => {
    for (const category of categories) {
      const phrases = categoryPhrases[category.id];
      expect(phrases, `missing phrases for ${category.id}`).toBeDefined();
      expect(phrases.length).toBeGreaterThanOrEqual(4);
      for (const phrase of phrases) {
        expect(phrase.fr.length).toBeGreaterThan(0);
        expect(phrase.darija.length).toBeGreaterThan(0);
        expect(phrase.en.length).toBeGreaterThan(0);
      }
    }
    // No stray category ids that don't exist in content.
    const categoryIds = new Set(categories.map((c) => c.id));
    for (const id of Object.keys(categoryPhrases)) {
      expect(categoryIds.has(id)).toBe(true);
    }
  });
});

describe("t3allem lessons expansion — oral lessons", () => {
  it("covers every oral section exactly once", () => {
    expect(oralLessons.map((l) => l.sectionId).sort()).toEqual(
      oralSections.map((s) => s.id).sort(),
    );
    expect(new Set(oralLessons.map((l) => l.id)).size).toBe(oralLessons.length);
    for (const lesson of oralLessons) {
      expect(lesson.titleDarija.length).toBeGreaterThan(0);
      expect(lesson.titleEn.length).toBeGreaterThan(0);
      expect(lesson.titleFr.length).toBeGreaterThan(0);
      expect(lesson.goalDarija.length).toBeGreaterThan(0);
      expect(lesson.goalEn.length).toBeGreaterThan(0);
    }
    expect(lessonCounts().oralLessons).toBe(oralSections.length);
  });
});
