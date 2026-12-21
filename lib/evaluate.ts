import { darijaAr } from "./darija-ar";
import type { HelpLang, Word } from "./types";

export type Rng = () => number;

export function shuffle<T>(arr: T[], rng: Rng = Math.random): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function sample<T>(arr: T[], n: number, rng: Rng = Math.random): T[] {
  return shuffle(arr, rng).slice(0, n);
}

/** Lowercase, strip accents/punctuation, unify apostrophes and spaces. */
export function normalizeFr(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[’‘`]/g, "'")
    .replace(/[^a-z0-9' ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const ARTICLES = ["le ", "la ", "les ", "l'", "un ", "une ", "des ", "du ", "de la "];

export function stripArticle(fr: string): string {
  const lower = fr.toLowerCase();
  for (const a of ARTICLES) {
    if (lower.startsWith(a)) return fr.slice(a.length).trim();
  }
  return fr;
}

export interface TypedCheck {
  correct: boolean;
  /** true if accents/spelling match exactly (case-insensitive) */
  exact: boolean;
}

export function checkTyped(input: string, expectedFr: string): TypedCheck {
  const got = normalizeFr(input);
  const want = normalizeFr(expectedFr);
  const wantCore = normalizeFr(stripArticle(expectedFr));
  const correct = got.length > 0 && (got === want || got === wantCore);
  const exact =
    input.trim().toLowerCase() === expectedFr.trim().toLowerCase() ||
    input.trim().toLowerCase() === stripArticle(expectedFr).trim().toLowerCase();
  return { correct, exact };
}

export function meaningOf(word: Word, lang: HelpLang): string {
  return lang === "darija" ? darijaAr(word.darija) : lang === "francais" ? word.definitionFr : word.english;
}

/** Pick n distractor words whose displayed value differs from the correct one. */
export function pickDistractors(
  pool: Word[],
  correct: Word,
  n: number,
  display: (w: Word) => string,
  rng: Rng = Math.random,
): Word[] {
  const correctDisplay = normalizeFr(display(correct));
  const seen = new Set<string>([correctDisplay]);
  const candidates = shuffle(
    pool.filter((w) => w.id !== correct.id),
    rng,
  );
  const out: Word[] = [];
  for (const w of candidates) {
    const d = normalizeFr(display(w));
    if (seen.has(d)) continue;
    seen.add(d);
    out.push(w);
    if (out.length >= n) break;
  }
  return out;
}

export type Question =
  | {
      kind: "mc";
      word: Word;
      promptFr?: string; // french shown (fr -> meaning)
      promptMeaning?: string; // meaning shown (meaning -> fr)
      options: string[];
      answer: string;
    }
  | { kind: "typing"; word: Word; promptMeaning: string }
  | { kind: "blank"; word: Word; sentence: string; options: string[]; answer: string }
  | { kind: "build"; word: Word; answer: string; tiles: string[]; hintEn: string };

function blankSentence(word: Word): string | null {
  const core = stripArticle(word.fr);
  if (core.length < 3 || core.includes(" ")) return null;
  const idx = word.exampleFr.toLowerCase().indexOf(core.toLowerCase());
  if (idx === -1) return null;
  return word.exampleFr.slice(0, idx) + "_____" + word.exampleFr.slice(idx + core.length);
}

/**
 * Generate a mixed quiz from `focus` words, drawing distractors from `pool`
 * (prefer same-category pool passed in by caller, falls back fine with all words).
 */
export function generateQuiz(
  focus: Word[],
  pool: Word[],
  count: number,
  lang: HelpLang,
  rng: Rng = Math.random,
): Question[] {
  const chosen = sample(focus, Math.min(count, focus.length), rng);
  const kinds: Question["kind"][] = ["mc", "mc", "typing", "blank", "build"];
  const questions: Question[] = [];

  chosen.forEach((word, i) => {
    let kind = kinds[i % kinds.length];
    if (kind === "blank" && !blankSentence(word)) kind = "mc";
    if (kind === "build" && word.exampleFr.split(/\s+/).length > 8) kind = "typing";

    if (kind === "mc") {
      const frToMeaning = i % 2 === 0;
      if (frToMeaning) {
        const distractors = pickDistractors(pool, word, 3, (w) => meaningOf(w, lang), rng);
        const options = shuffle([meaningOf(word, lang), ...distractors.map((w) => meaningOf(w, lang))], rng);
        questions.push({ kind, word, promptFr: word.fr, options, answer: meaningOf(word, lang) });
      } else {
        const distractors = pickDistractors(pool, word, 3, (w) => w.fr, rng);
        const options = shuffle([word.fr, ...distractors.map((w) => w.fr)], rng);
        questions.push({ kind, word, promptMeaning: meaningOf(word, lang), options, answer: word.fr });
      }
    } else if (kind === "typing") {
      questions.push({ kind, word, promptMeaning: meaningOf(word, lang) });
    } else if (kind === "blank") {
      const sentence = blankSentence(word)!;
      const core = stripArticle(word.fr);
      const distractors = pickDistractors(pool, word, 3, (w) => stripArticle(w.fr), rng);
      const options = shuffle([core, ...distractors.map((w) => stripArticle(w.fr))], rng);
      questions.push({ kind, word, sentence, options, answer: core });
    } else {
      const answer = word.exampleFr.replace(/[.!?]+$/, "");
      const tiles = shuffle(answer.split(/\s+/), rng);
      questions.push({ kind, word, answer, tiles, hintEn: lang === "francais" ? word.definitionFr : word.exampleEn });
    }
  });

  return questions;
}

/** Free-write check: every keyword group must have one alternative present (accent-tolerant). */
export function checkFreeWrite(
  input: string,
  groups: string[][],
): { ok: boolean; matched: number; total: number; missing: string[][] } {
  const got = ` ${normalizeFr(input)} `;
  const missing: string[][] = [];
  let matched = 0;
  for (const group of groups) {
    const hit = group.some((alt) => got.includes(normalizeFr(alt)));
    if (hit) matched += 1;
    else missing.push(group);
  }
  return { ok: missing.length === 0 && got.trim().length > 0, matched, total: groups.length, missing };
}
