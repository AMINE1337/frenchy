/**
 * Real-life story seasons: recommendation ordering, next-chapter,
 * roleplay checker (keyword/structure — not a teacher), tense spotter.
 */
import type { Chapter, GoalId, LearnerLevel, PathId, Roleplay, Season, TenseId } from "../data/seasons-types";
import type { LearnerProfile, ProgressState } from "./storage";
import { normalizeFr, shuffle } from "./evaluate";

/** Words in narration + formal dialogue lines (the 180–260 chapter budget). */
export function chapterWordCount(ch: Chapter): number {
  const text = [...ch.paragraphs, ...ch.dialogue.map((d) => d.formal)].join(" ");
  return text.split(/\s+/).filter(Boolean).length;
}

/** Which paths each goal boosts (after the chosen profession path). */
const GOAL_PATHS: Record<GoalId, PathId[]> = {
  travail: ["emploi", "restaurant", "hotel", "retail", "logistique"],
  "parler-travail": ["restaurant", "hotel", "retail", "logistique", "emploi"],
  quotidien: ["quotidien", "etudiant", "emploi"],
  etudes: ["etudiant", "quotidien"],
  delf: ["quotidien", "emploi", "etudiant"],
  amis: ["etudiant", "quotidien"],
};

/**
 * Order seasons for a learner: chosen profession first, then goal-boosted
 * paths, then the rest. Level does not hide content (A1–A2 core for all;
 * B1/B2 get extension lines) — it only breaks ties toward job paths for
 * lower levels and student/everyday for higher levels.
 */
export function orderSeasons(seasons: Season[], profile: LearnerProfile | null): Season[] {
  if (!profile) return [...seasons];
  const score = (s: Season): number => {
    let n = 0;
    if (s.path === profile.path) n += 100;
    profile.goals.forEach((g, i) => {
      if (GOAL_PATHS[g].includes(s.path)) n += 30 - i * 5;
    });
    if ((profile.level === "B1" || profile.level === "B2") && (s.path === "etudiant" || s.path === "quotidien")) n += 5;
    return n;
  };
  return [...seasons].sort((a, b) => score(b) - score(a));
}

export function seasonProgress(
  season: Season,
  state: ProgressState,
): { done: number; total: number; stars: number } {
  const done = season.chapters.filter((c) => state.seasonChapters?.[c.id]?.done).length;
  const stars = season.chapters.reduce((n, c) => n + (state.seasonChapters?.[c.id]?.stars ?? 0), 0);
  return { done, total: season.chapters.length, stars };
}

/** Next unfinished chapter in the learner's recommended order (for Lyoum). */
export function nextChapter(
  seasons: Season[],
  state: ProgressState,
): { season: Season; chapter: Chapter } | null {
  for (const season of orderSeasons(seasons, state.profile ?? null)) {
    const chapter = season.chapters.find((c) => !state.seasonChapters?.[c.id]?.done);
    if (chapter) return { season, chapter };
  }
  return null;
}

/** Gloss density default by level: A1/A2 full underlines, B1/B2 light. */
export function defaultGloss(level: LearnerLevel): "full" | "light" {
  return level === "A1" || level === "A2" ? "full" : "light";
}

/* ---------------- roleplay checker ---------------- */

export interface RoleplayResult {
  score: number; // 0..100
  keywordHits: number;
  keywordTotal: number;
  tenseOk: boolean;
  politenessOk: boolean;
  /** feedback codes the UI translates */
  notes: ("keywords" | "tense" | "vous" | "tu" | "short" | "good")[];
}

/**
 * Keyword/structure checker for typed roleplay replies.
 * Honest limits: it checks expected keywords, a tense marker and tu/vous
 * appropriateness — it is NOT a teacher correcting free French.
 */
export function checkRoleplay(input: string, rp: Roleplay): RoleplayResult {
  const text = ` ${normalizeFr(input)} `;
  const keywordTotal = rp.keywordGroups.length;
  const keywordHits = rp.keywordGroups.filter((group) =>
    group.some((alt) => text.includes(normalizeFr(alt))),
  ).length;
  const tenseOk = rp.tenseMarkers.length === 0 ||
    rp.tenseMarkers.some((m) => text.includes(normalizeFr(m)));
  const hasVous = /\b(vous|votre|vos)\b/.test(text);
  const hasTu = /\b(tu|ton|ta|tes)\b/.test(text);
  const politenessOk = rp.polite === "either" ? true : rp.polite === "vous" ? hasVous && !hasTu : hasTu || !hasVous;
  const words = text.trim().split(/\s+/).filter(Boolean).length;

  const notes: RoleplayResult["notes"] = [];
  if (keywordHits < keywordTotal) notes.push("keywords");
  if (!tenseOk) notes.push("tense");
  if (!politenessOk) notes.push(rp.polite === "vous" ? "vous" : "tu");
  if (words < 4) notes.push("short");
  if (notes.length === 0) notes.push("good");

  const score = Math.round(
    (keywordTotal ? (keywordHits / keywordTotal) * 60 : 60) +
      (tenseOk ? 20 : 0) +
      (politenessOk ? 20 : 0),
  );
  return { score, keywordHits, keywordTotal, tenseOk, politenessOk, notes };
}

/* ---------------- tense spotter ---------------- */

export interface TenseSpotterQ {
  form: string;
  infinitive: string;
  person: string;
  answer: TenseId;
  options: TenseId[];
}

export function tenseSpotterQuestions(ch: Chapter, rng: () => number = Math.random): TenseSpotterQ[] {
  const all: TenseId[] = ["present", "passeCompose", "futurSimple", "imparfait"];
  return shuffle(ch.tenses, rng).slice(0, 6).map((t) => ({
    form: t.form,
    infinitive: t.infinitive,
    person: t.person,
    answer: t.tense,
    options: shuffle(all, rng),
  }));
}
