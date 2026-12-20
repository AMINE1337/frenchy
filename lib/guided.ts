import type { ProgressState, SrsEntry, SrsKind } from "./storage";
import { allWords, wordById } from "../data/content";
import { masterVerbs } from "../data/verb-master";
import { adjectives } from "../data/adjectives";
import { oralEntries } from "../data/oral";
import { seasons, allChapters } from "../data/seasons";
import { grammarLessons } from "../data/grammar";
import { currentLevel, difficultyFor, grammarLevel, levelMastery, sortByLevel, wordLevel, chapterLevel, chapterChallengeLevel, type LearnerLevel } from "./level";

export const DAY_MS = 86_400_000;
export const SRS_LADDER_DAYS = [1, 3, 7, 14, 30];
export const DAILY_REVIEW_CAP = 20;
export type Grade = "again" | "hard" | "good" | "easy";

export function gradeEntry(e: SrsEntry, grade: Grade, now = Date.now()): SrsEntry {
  const box = Math.max(0, Math.min(4, e.box || 0));
  let dueAt: number; let nextBox = box; let lapses = e.lapses || 0;
  if (grade === "again") {
    dueAt = now + 10 * 60_000; nextBox = 0; lapses += 1;
  } else if (grade === "hard") {
    dueAt = now + Math.max(0.5, SRS_LADDER_DAYS[box] / 2) * DAY_MS;
  } else if (grade === "good") {
    dueAt = now + SRS_LADDER_DAYS[box] * DAY_MS;
    nextBox = Math.min(4, box + 1);
  } else {
    dueAt = now + SRS_LADDER_DAYS[Math.min(4, box + 1)] * 1.5 * DAY_MS;
    nextBox = Math.min(4, box + 1);
  }
  return { ...e, box: nextBox, dueAt, lapses, reviews: (e.reviews || 0) + 1, lastReviewedAt: now, lastGrade: grade };
}

export interface EnrollItem { id: string; kind: SrsKind; front: string; back: string; example?: string; source?: string }

export function enroll(state: ProgressState, items: EnrollItem[], now = Date.now()): ProgressState {
  const srs = { ...state.srs };
  let added = 0;
  for (const it of items) {
    if (!it.front?.trim() || srs[it.id]) continue;
    srs[it.id] = { ...it, box: 0, dueAt: now + DAY_MS, lapses: 0, reviews: 0, enrolledAt: now };
    added += 1;
  }
  return added ? { ...state, srs } : state;
}

/** Migrate existing per-section progress into the unified queue (no loss). */
export function migratedSrs(state: ProgressState, now = Date.now()): Record<string, SrsEntry> {
  const srs: Record<string, SrsEntry> = { ...state.srs };
  const add = (it: EnrollItem, box: number, dueAt?: number) => {
    if (srs[it.id]) return;
    srs[it.id] = { ...it, box: Math.max(0, Math.min(4, (box || 1) - 1)), dueAt: dueAt ?? now, lapses: 0, reviews: 0, enrolledAt: now };
  };
  for (const [id, p] of Object.entries(state.words)) {
    const w = wordById.get(id);
    if (w && p.seen > 0) add({ id: `word:${id}`, kind: "word", front: w.fr, back: w.english, example: w.exampleFr }, p.box, p.dueAt);
  }
  for (const [id, p] of Object.entries(state.verbProgress)) {
    const v = masterVerbs.find((x) => x.id === id);
    if (v && p.seen > 0) add({ id: `verb:${id}`, kind: "verb", front: v.infinitive, back: v.english }, p.box, p.dueAt);
  }
  for (const [id, p] of Object.entries(state.adjectiveProgress)) {
    const a = adjectives.find((x) => x.id === id);
    if (a && p.seen > 0) add({ id: `adj:${id}`, kind: "adjective", front: `${a.masc} / ${a.fem}`, back: a.english, example: a.example }, p.box, p.dueAt);
  }
  for (const [key, p] of Object.entries(state.seasonVocab)) {
    if (p.seen > 0) {
      const [chapterId, fr] = key.split(/:(.+)/);
      const ch = allChapters.find((c) => c.id === chapterId);
      const voc = ch?.vocab.find((v) => v.fr.toLowerCase() === (fr || "").toLowerCase());
      if (voc) add({ id: `phrase:${key}`, kind: "phrase", front: voc.fr, back: voc.english, source: ch?.titleFr }, p.box, p.dueAt);
    }
  }
  return srs;
}

export function dueEntries(state: ProgressState, now = Date.now(), cap?: number): SrsEntry[] {
  cap = cap ?? difficultyFor(currentLevel(state)).reviewCap;
  return Object.values(migratedSrs(state, now))
    .filter((e) => e.dueAt <= now)
    .sort((a, b) => (b.lapses - a.lapses) || (a.dueAt - b.dueAt))
    .slice(0, cap);
}
export function dueCount(state: ProgressState, now = Date.now()): number {
  return Object.values(migratedSrs(state, now)).filter((e) => e.dueAt <= now).length;
}
export function forecast(state: ProgressState, now = Date.now()): number[] {
  const all = Object.values(migratedSrs(state, now));
  return Array.from({ length: 7 }, (_, d) => {
    const start = now + d * DAY_MS;
    return all.filter((e) => (d === 0 ? e.dueAt < start + DAY_MS : e.dueAt >= start && e.dueAt < start + DAY_MS)).length;
  });
}
export function forgotten(state: ProgressState): SrsEntry[] {
  return Object.values(migratedSrs(state)).filter((e) => e.lapses >= 2).sort((a, b) => b.lapses - a.lapses);
}

/* ---------- review question generation (varied test types) ---------- */
export type ReviewType = "fr-en" | "en-fr" | "cloze" | "tense" | "formal-oral" | "accord" | "read" | "roleplay";
export interface ReviewQuestion {
  entryId: string; type: ReviewType; prompt: string; hint?: string;
  answer: string; choices: string[]; source?: string;
}
const TYPES_BY_KIND: Record<SrsKind, ReviewType[]> = {
  word: ["fr-en", "en-fr", "cloze", "read"],
  verb: ["fr-en", "tense", "cloze", "roleplay"],
  adjective: ["fr-en", "accord", "en-fr", "cloze"],
  oral: ["formal-oral", "en-fr", "roleplay", "fr-en"],
  phrase: ["cloze", "roleplay", "en-fr", "fr-en"],
};
function shuffle<T>(arr: T[], rng: () => number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const CONTEXTS = [
  "📞 Le recruteur t'appelle : « Bonjour, je vous appelle pour le poste. »",
  "🏦 À la banque, l'employé te demande ce qui s'est passé.",
  "🧑‍🤝‍🧑 Khaoula te demande : « Alors, raconte ! »",
  "👔 Ton manager te demande un résumé de la journée.",
];
export function contextVariant(e: SrsEntry, seed = 0): string {
  return CONTEXTS[Math.abs(seed + e.front.length) % CONTEXTS.length];
}

export function reviewQuestion(e: SrsEntry, pool: SrsEntry[], rng: () => number = Math.random, level: LearnerLevel = "A1"): ReviewQuestion {
  const style = difficultyFor(level).reviewStyle;
  const all = TYPES_BY_KIND[e.kind];
  const types = style === "recognition" ? all.filter((t) => t === "fr-en" || t === "read" || t === "accord")
    : style === "mixed" ? all
    : all.filter((t) => t !== "fr-en" && t !== "read"); // B1/B2: production first
  const usable = types.length ? types : all;
  const type = usable[(e.reviews || 0) % usable.length];
  const others = shuffle(pool.filter((p) => p.id !== e.id), rng);
  const mkChoices = (answer: string, pick: (p: SrsEntry) => string) =>
    shuffle([answer, ...others.slice(0, 3).map(pick)], rng);
  const base = { entryId: e.id, type, source: e.source };
  switch (type) {
    case "en-fr":
      return { ...base, prompt: `🇬🇧 ${e.back}`, hint: "Kifach katgolha b français?", answer: e.front, choices: mkChoices(e.front, (p) => p.front) };
    case "cloze": {
      const sentence = e.example && e.example.toLowerCase().includes(e.front.split(" / ")[0].toLowerCase())
        ? e.example.replace(new RegExp(e.front.split(" / ")[0].replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"), "___")
        : `${contextVariant(e, e.reviews)} Complète : « ___ » (${e.back})`;
      return { ...base, prompt: sentence, answer: e.front, choices: mkChoices(e.front, (p) => p.front) };
    }
    case "tense":
      return { ...base, prompt: `🏃 « ${e.front} » — hier / aujourd'hui / demain : choisis la bonne forme au passé composé (je …)`, hint: e.back, answer: e.front, choices: mkChoices(e.front, (p) => p.front) };
    case "formal-oral": {
      const oral = oralEntries.find((o) => o.id === e.id.replace("oral:", ""));
      return { ...base, prompt: `🗣️ Formel : « ${oral?.written ?? e.front} » — kifach katgal b l'oral?`, answer: oral?.oral ?? e.back, choices: mkChoices(oral?.oral ?? e.back, (p) => p.back) };
    }
    case "accord":
      return { ...base, prompt: `🎨 Une maison ___ (${e.front.split(" / ")[0]})`, hint: e.back, answer: e.front.split(" / ")[1] ?? e.front, choices: mkChoices(e.front.split(" / ")[1] ?? e.front, (p) => p.front.split(" / ")[1] ?? p.front) };
    case "read":
      return { ...base, prompt: `📖 9ra b soutek, puis choisis le sens : « ${e.front} »`, hint: "Lecture à voix haute — pas d'audio, c'est toi la voix.", answer: e.back, choices: mkChoices(e.back, (p) => p.back) };
    case "roleplay":
      return { ...base, prompt: `${contextVariant(e, e.reviews + 1)} Réponds en utilisant : « ${e.front} »`, hint: e.back, answer: e.front, choices: mkChoices(e.front, (p) => p.front) };
    default:
      return { ...base, prompt: `🇫🇷 ${e.front}`, hint: e.example, answer: e.back, choices: mkChoices(e.back, (p) => p.back) };
  }
}

/* ---------- continue / recommendation ---------- */
export interface Recommendation { view: string; id?: string; title: string; reasonDarija: string; reasonEn: string; reasonFr: string }
export function recommendNext(state: ProgressState): Recommendation {
  const path = state.profile?.path;
  const ordered = path
    ? [...seasons.filter((s) => s.path === path), ...seasons.filter((s) => s.path !== path)]
    : seasons;
  const lvl = currentLevel(state);
  // Continue = next activity OF YOUR LEVEL: exact-level grammar alternates
  // with exact-level (or B-challenge) chapters, so switching level changes it.
  const gl = grammarLessons.find((l) => grammarLevel(l) === lvl && !state.grammar[l.id]?.done);
  const doneChapters = Object.values(state.seasonChapters).filter((c) => c.done).length;
  if (gl && doneChapters % 2 === 1) {
    return { view: "lesson", id: gl.id, title: `📐 ${gl.titleFr}`,
      reasonDarija: `Grammaire niveau ${lvl} dyalek`, reasonEn: `Grammar for your ${lvl} level`, reasonFr: `Grammaire de ton niveau ${lvl}` };
  }
  for (const season of ordered) {
    const ch = season.chapters.find((c) => !state.seasonChapters[c.id]?.done &&
      (chapterLevel(c) === lvl || chapterChallengeLevel(c) === lvl));
    if (ch) {
      const chosen = path && season.path === path;
      return {
        view: "chapter", id: ch.id, title: `${season.emoji} ${ch.titleFr}`,
        reasonDarija: chosen ? "Hit khtarti had tri9" : "Chapitre jay f l'histoire",
        reasonEn: chosen ? "Because you chose this path" : "Next chapter in the story",
        reasonFr: chosen ? "Parce que tu as choisi ce parcours" : "Prochain chapitre de l'histoire",
      };
    }
  }
  const weak = (Object.entries(state.skillStats) as [string, { answered: number; correct: number }][])
    .filter(([, v]) => v.answered >= 5)
    .sort((a, b) => a[1].correct / a[1].answered - b[1].correct / b[1].answered)[0];
  const lesson = sortByLevel(grammarLessons, grammarLevel, lvl).find((l) => !state.grammar[l.id]?.done) ?? grammarLessons[0];
  return {
    view: "lesson", id: lesson.id, title: `📐 ${lesson.titleFr}`,
    reasonDarija: weak ? `Hit ${weak[0]} hiya no9tat do3fek` : "Leçon jaya",
    reasonEn: weak ? `Because ${weak[0]} is your weak spot` : "Next lesson",
    reasonFr: weak ? `Parce que ${weak[0]} est ton point faible` : "Prochaine leçon",
  };
}

export function masteredCounts(state: ProgressState) {
  const chapters = Object.values(state.seasonChapters).filter((c) => c.done).length;
  const lessons = Object.values(state.grammar).filter((c) => c.done).length;
  const stories = Object.values(state.stories).filter((c) => c.done).length;
  const words = Object.values(state.words).filter((w) => w.box >= 4).length;
  return { chapters, lessons, stories, words, total: chapters + lessons + stories };
}
/** Real per-level mastery from tagged content (lib/level). */
export function levelProgress(state: ProgressState): { level: string; pct: number }[] {
  return levelMastery(state).map(({ level, pct }) => ({ level, pct }));
}
export function seedPool(state: ProgressState): SrsEntry[] {
  const pool = Object.values(migratedSrs(state));
  if (pool.length >= 4) return pool;
  // brand-new learner: starter items so review/speaking always work
  const lvl = currentLevel(state);
  const exact = allWords.filter((w) => wordLevel(w) === lvl);
  return (exact.length >= 4 ? exact : sortByLevel(allWords, wordLevel, lvl)).slice(0, 12).map((w) => ({
    id: `word:${w.id}`, kind: "word" as const, front: w.fr, back: w.english, example: w.exampleFr,
    box: 0, dueAt: Date.now(), lapses: 0, reviews: 0, enrolledAt: Date.now(),
  }));
}
