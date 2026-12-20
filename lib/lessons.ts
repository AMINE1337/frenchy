import { grammarLessons } from "../data/grammar";
import { levelGrammarLessons } from "../data/grammar-levels";
import {
  categoryLessons,
  grammarCategories,
  grammarLessonsExtra,
  oralLessons,
} from "../data/lessons-expand";
import { categories } from "../data/content";
import type { GrammarLesson } from "./types";

/**
 * T3allem lessons logic: all grammar lessons (existing + expansion),
 * deduped by id, plus headline counts for the lessons hub.
 * Note: data/grammar.ts `grammarLessons` already merges the 28 core lessons
 * with the 14 level lessons from data/grammar-levels.ts (level-tagged), so
 * levelGrammarLessons is included here only as a safety net — dedupe by id
 * keeps the level-tagged versions and prevents double counting.
 */
export function allGrammarLessons(): GrammarLesson[] {
  const seen = new Set<string>();
  const out: GrammarLesson[] = [];
  for (const lesson of [...grammarLessons, ...levelGrammarLessons, ...grammarLessonsExtra]) {
    if (seen.has(lesson.id)) continue;
    seen.add(lesson.id);
    out.push(lesson);
  }
  return out;
}

export function lessonCounts(): {
  grammar: number;
  grammarCategories: { id: string; count: number }[];
  vocabCategories: number;
  vocabLessons: number;
  oralLessons: number;
} {
  return {
    grammar: allGrammarLessons().length,
    grammarCategories: grammarCategories.map((c) => ({ id: c.id, count: c.lessonIds.length })),
    vocabCategories: categories.length,
    vocabLessons: categories.reduce((n, c) => n + categoryLessons(c.id).length, 0),
    oralLessons: oralLessons.length,
  };
}
