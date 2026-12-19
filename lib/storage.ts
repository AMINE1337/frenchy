import type { HelpLang } from "./types";

export const STORAGE_KEY = "frenchy-a1-v1";

export interface WordProgress {
  box: number; // Leitner 1..5
  seen: number;
  correct: number;
  wrong: number;
  lastSeen: number; // epoch ms
}

export interface ProgressState {
  xp: number;
  helpLang: HelpLang;
  streakCount: number;
  streakLastDay: string | null; // YYYY-MM-DD local
  dailyDoneDay: string | null;
  words: Record<string, WordProgress>;
  units: Record<string, { learnDone?: boolean; quizBest?: number; stars?: number }>;
  dialogues: Record<string, { best: number; done: boolean }>;
  grammar: Record<string, { best: number; done: boolean }>;
  matchBest: Record<string, number>; // seconds, lower better
  totalAnswered: number;
  totalCorrect: number;
  sessionsDone: number;
}

export const emptyProgress: ProgressState = {
  xp: 0,
  helpLang: "darija",
  streakCount: 0,
  streakLastDay: null,
  dailyDoneDay: null,
  words: {},
  units: {},
  dialogues: {},
  grammar: {},
  matchBest: {},
  totalAnswered: 0,
  totalCorrect: 0,
  sessionsDone: 0,
};

export function loadProgress(): ProgressState {
  if (typeof window === "undefined") return emptyProgress;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyProgress;
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    return { ...emptyProgress, ...parsed };
  } catch {
    return emptyProgress;
  }
}

export function saveProgress(state: ProgressState) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* storage full / private mode: progress just won't persist */
  }
}

/* ---------- dates & streak ---------- */

export function dayKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function addDaysKey(key: string, delta: number): string {
  const [y, m, d] = key.split("-").map(Number);
  const date = new Date(y, m - 1, d + delta);
  return dayKey(date);
}

/** Touch the streak for "today": same day = no change, yesterday = +1, older = reset to 1. */
export function withStreakTouch(state: ProgressState, today: string): ProgressState {
  if (state.streakLastDay === today) return state;
  const yesterday = addDaysKey(today, -1);
  const count = state.streakLastDay === yesterday ? state.streakCount + 1 : 1;
  return { ...state, streakCount: count, streakLastDay: today };
}

/** Effective streak to display: 0 if last activity was before yesterday. */
export function currentStreak(state: ProgressState, today: string): number {
  if (!state.streakLastDay) return 0;
  if (state.streakLastDay === today || state.streakLastDay === addDaysKey(today, -1)) {
    return state.streakCount;
  }
  return 0;
}

/* ---------- XP & levels ---------- */

export function levelFromXp(xp: number): number {
  return Math.floor(Math.sqrt(Math.max(0, xp) / 100)) + 1;
}

export function xpForLevel(level: number): number {
  return (level - 1) * (level - 1) * 100;
}

/** 0..1 progress inside current level */
export function levelProgress(xp: number): number {
  const level = levelFromXp(xp);
  const start = xpForLevel(level);
  const end = xpForLevel(level + 1);
  return Math.min(1, Math.max(0, (xp - start) / (end - start)));
}

export function withXp(state: ProgressState, amount: number): ProgressState {
  return { ...state, xp: state.xp + Math.max(0, Math.round(amount)) };
}

/* ---------- words / Leitner ---------- */

export function withWordResult(
  state: ProgressState,
  wordId: string,
  correct: boolean,
  now: number = Date.now(),
): ProgressState {
  const prev: WordProgress = state.words[wordId] ?? { box: 1, seen: 0, correct: 0, wrong: 0, lastSeen: 0 };
  const next: WordProgress = {
    box: correct ? Math.min(5, prev.box + 1) : 1,
    seen: prev.seen + 1,
    correct: prev.correct + (correct ? 1 : 0),
    wrong: prev.wrong + (correct ? 0 : 1),
    lastSeen: now,
  };
  return {
    ...state,
    words: { ...state.words, [wordId]: next },
    totalAnswered: state.totalAnswered + 1,
    totalCorrect: state.totalCorrect + (correct ? 1 : 0),
  };
}

export function withWordSeen(state: ProgressState, wordId: string, now: number = Date.now()): ProgressState {
  const prev: WordProgress = state.words[wordId] ?? { box: 1, seen: 0, correct: 0, wrong: 0, lastSeen: 0 };
  return {
    ...state,
    words: { ...state.words, [wordId]: { ...prev, seen: prev.seen + 1, lastSeen: now } },
  };
}

export function wordsSeenCount(state: ProgressState): number {
  return Object.values(state.words).filter((w) => w.seen > 0).length;
}

export function wordsMasteredCount(state: ProgressState): number {
  return Object.values(state.words).filter((w) => w.box >= 4).length;
}

/** Words that need review: seen before, low box, weakest first. */
export function reviewWordIds(state: ProgressState, limit = 20): string[] {
  return Object.entries(state.words)
    .filter(([, w]) => w.seen > 0 && w.box <= 2)
    .sort((a, b) => a[1].box - b[1].box || a[1].lastSeen - b[1].lastSeen)
    .slice(0, limit)
    .map(([id]) => id);
}

export function accuracy(state: ProgressState): number {
  if (state.totalAnswered === 0) return 0;
  return Math.round((state.totalCorrect / state.totalAnswered) * 100);
}

/* ---------- units / dialogues / grammar / match ---------- */

export function starsForScore(pct: number): number {
  if (pct >= 90) return 3;
  if (pct >= 70) return 2;
  if (pct >= 50) return 1;
  return 0;
}

export function withUnitLearn(state: ProgressState, categoryId: string): ProgressState {
  const prev = state.units[categoryId] ?? {};
  return {
    ...state,
    units: { ...state.units, [categoryId]: { ...prev, learnDone: true, stars: Math.max(prev.stars ?? 0, 1) } },
    sessionsDone: state.sessionsDone + 1,
  };
}

export function withUnitQuiz(state: ProgressState, categoryId: string, pct: number): ProgressState {
  const prev = state.units[categoryId] ?? {};
  return {
    ...state,
    units: {
      ...state.units,
      [categoryId]: {
        ...prev,
        quizBest: Math.max(prev.quizBest ?? 0, pct),
        stars: Math.max(prev.stars ?? 0, starsForScore(pct)),
      },
    },
    sessionsDone: state.sessionsDone + 1,
  };
}

export function withDialogue(state: ProgressState, id: string, pct: number): ProgressState {
  const prev = state.dialogues[id];
  return {
    ...state,
    dialogues: { ...state.dialogues, [id]: { best: Math.max(prev?.best ?? 0, pct), done: true } },
    sessionsDone: state.sessionsDone + 1,
  };
}

export function withGrammar(state: ProgressState, id: string, pct: number): ProgressState {
  const prev = state.grammar[id];
  return {
    ...state,
    grammar: { ...state.grammar, [id]: { best: Math.max(prev?.best ?? 0, pct), done: true } },
    sessionsDone: state.sessionsDone + 1,
  };
}

export function withMatchBest(state: ProgressState, categoryId: string, seconds: number): ProgressState {
  const prev = state.matchBest[categoryId];
  if (prev !== undefined && prev <= seconds) return state;
  return { ...state, matchBest: { ...state.matchBest, [categoryId]: seconds } };
}

/* ---------- achievements ---------- */

export interface Achievement {
  id: string;
  emoji: string;
  darija: string;
  english: string;
  test: (s: ProgressState) => boolean;
}

export const achievements: Achievement[] = [
  { id: "first-session", emoji: "🌱", darija: "Awwel 7issa", english: "First session", test: (s) => s.sessionsDone >= 1 },
  { id: "words-50", emoji: "📖", darija: "50 kelma tchafet", english: "50 words seen", test: (s) => wordsSeenCount(s) >= 50 },
  { id: "words-100", emoji: "📚", darija: "100 kelma tchafet", english: "100 words seen", test: (s) => wordsSeenCount(s) >= 100 },
  { id: "words-300", emoji: "🏛️", darija: "300 kelma tchafet", english: "300 words seen", test: (s) => wordsSeenCount(s) >= 300 },
  { id: "master-25", emoji: "🎯", darija: "25 kelma t7afdat", english: "25 words mastered", test: (s) => wordsMasteredCount(s) >= 25 },
  { id: "xp-500", emoji: "⭐", darija: "500 XP", english: "500 XP", test: (s) => s.xp >= 500 },
  { id: "xp-2000", emoji: "🌟", darija: "2000 XP", english: "2000 XP", test: (s) => s.xp >= 2000 },
  { id: "streak-3", emoji: "🔥", darija: "3 iyam mora ba3dhom", english: "3-day streak", test: (s) => s.streakCount >= 3 },
  { id: "streak-7", emoji: "🚀", darija: "7 iyam mora ba3dhom", english: "7-day streak", test: (s) => s.streakCount >= 7 },
  { id: "dialogue-1", emoji: "💬", darija: "Awwel mohadata", english: "First conversation", test: (s) => Object.values(s.dialogues).some((d) => d.done) },
  {
    id: "dialogue-master",
    emoji: "🏆",
    darija: "Master dyal lmohadatat (6+)",
    english: "Conversation master (6+)",
    test: (s) => Object.values(s.dialogues).filter((d) => d.done).length >= 6,
  },
  {
    id: "grammar-5",
    emoji: "📐",
    darija: "5 dourous grammaire",
    english: "5 grammar lessons",
    test: (s) => Object.values(s.grammar).filter((g) => g.done).length >= 5,
  },
  {
    id: "match-fast",
    emoji: "⚡",
    darija: "Match f a9al men 30s",
    english: "Match game under 30s",
    test: (s) => Object.values(s.matchBest).some((t) => t < 30),
  },
];

export function unlockedAchievements(state: ProgressState): Achievement[] {
  return achievements.filter((a) => a.test(state));
}
