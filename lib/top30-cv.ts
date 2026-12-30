import {
  CV_CATEGORIES,
  CV_MOCK_SEQUENCE,
  CV_QUESTIONS,
  cvQuestionById,
  type CvCategoryId,
} from "../data/top30-cv";
import { TOP30_GROUPS } from "./top30-method";

/**
 * Progress + exact resume for « نهضر على السيرة الذاتية ديالي » inside
 * Top 30. Speaking only: a question is "practised" when the learner says
 * an answer aloud / repeats it, "mastered" only by their explicit mark
 * after producing it — never by reading the model. No typing anywhere.
 */

export const TOP30_CV_STORAGE_KEY = "frenchy-top30-cv-v1";

export interface CvQuestionProgress {
  practised: boolean;
  mastered: boolean;
  hard: boolean;
  repeats: number;
  lastAt: number;
}

export type CvMode = "hub" | "question" | "mock";

export interface Top30CvState {
  version: 1;
  progress: Record<string, CvQuestionProgress>;
  mode: CvMode;
  /** current question id in question mode */
  currentId: string | null;
  /** mock queue of question ids + position */
  mockQueue: string[];
  mockIndex: number;
  mockDone: boolean;
  category: CvCategoryId | "all";
  /** Top 30 group filter 0-5, null = all */
  groupFilter: number | null;
  /** help level 0 none, 1 keywords, 2 short, 3 detailed */
  helpLevel: 0 | 1 | 2 | 3;
  updatedAt: number;
}

export function emptyCvProgress(): CvQuestionProgress {
  return { practised: false, mastered: false, hard: false, repeats: 0, lastAt: 0 };
}

export function emptyTop30CvState(): Top30CvState {
  return {
    version: 1,
    progress: {},
    mode: "hub",
    currentId: null,
    mockQueue: [],
    mockIndex: 0,
    mockDone: false,
    category: "all",
    groupFilter: null,
    helpLevel: 0,
    updatedAt: 0,
  };
}

export function cvProgressFor(state: Top30CvState, questionId: string): CvQuestionProgress {
  return state.progress[questionId] ?? emptyCvProgress();
}

export interface CvCounts {
  total: number;
  practised: number;
  mastered: number;
  hard: number;
  byCategory: Record<string, { total: number; practised: number; mastered: number }>;
}

export function cvCounts(state: Top30CvState): CvCounts {
  const byCategory: CvCounts["byCategory"] = {};
  for (const category of CV_CATEGORIES) {
    byCategory[category.id] = { total: 0, practised: 0, mastered: 0 };
  }
  let practised = 0;
  let mastered = 0;
  let hard = 0;
  for (const question of CV_QUESTIONS) {
    const p = cvProgressFor(state, question.id);
    const bucket = byCategory[question.category];
    bucket.total += 1;
    if (p.practised) { practised += 1; bucket.practised += 1; }
    if (p.mastered) { mastered += 1; bucket.mastered += 1; }
    if (p.hard) hard += 1;
  }
  return { total: CV_QUESTIONS.length, practised, mastered, hard, byCategory };
}

function withProgress(
  state: Top30CvState,
  questionId: string,
  patch: Partial<CvQuestionProgress>,
  now: number,
): Top30CvState {
  if (!cvQuestionById[questionId]) return state;
  const current = cvProgressFor(state, questionId);
  return {
    ...state,
    progress: {
      ...state.progress,
      [questionId]: { ...current, ...patch, lastAt: now },
    },
    updatedAt: now,
  };
}

export function openCvQuestion(state: Top30CvState, questionId: string): Top30CvState {
  if (!cvQuestionById[questionId]) return state;
  return { ...state, mode: "question", currentId: questionId, helpLevel: 0, updatedAt: Date.now() };
}

export function openCvHub(state: Top30CvState): Top30CvState {
  return { ...state, mode: "hub", helpLevel: 0, updatedAt: Date.now() };
}

export function setCvCategory(state: Top30CvState, category: CvCategoryId | "all"): Top30CvState {
  return { ...state, category, updatedAt: Date.now() };
}

export function setCvGroupFilter(state: Top30CvState, groupFilter: number | null): Top30CvState {
  const safe = groupFilter === null ? null : Math.min(5, Math.max(0, Math.floor(groupFilter)));
  return { ...state, groupFilter: safe, updatedAt: Date.now() };
}

export function setCvHelpLevel(state: Top30CvState, helpLevel: 0 | 1 | 2 | 3): Top30CvState {
  return { ...state, helpLevel, updatedAt: Date.now() };
}

/** Saying the answer aloud (or recording it) marks the question practised. */
export function markCvPractised(state: Top30CvState, questionId: string, now: number = Date.now()): Top30CvState {
  return withProgress(state, questionId, { practised: true }, now);
}

export function repeatCvQuestion(state: Top30CvState, questionId: string, now: number = Date.now()): Top30CvState {
  const current = cvProgressFor(state, questionId);
  return withProgress(state, questionId, { practised: true, repeats: current.repeats + 1 }, now);
}

export function toggleCvHard(state: Top30CvState, questionId: string, now: number = Date.now()): Top30CvState {
  const current = cvProgressFor(state, questionId);
  return withProgress(state, questionId, { hard: !current.hard }, now);
}

export function toggleCvMastered(state: Top30CvState, questionId: string, now: number = Date.now()): Top30CvState {
  const current = cvProgressFor(state, questionId);
  return withProgress(
    state,
    questionId,
    { mastered: !current.mastered, practised: true, hard: current.mastered ? current.hard : false },
    now,
  );
}

/** Filtered question ids for hub list / prev-next navigation. */
export function visibleCvQuestionIds(state: Top30CvState): string[] {
  const groupVerbIds = state.groupFilter === null
    ? null
    : new Set(TOP30_GROUPS[state.groupFilter].verbs.map((v) => v.id));
  return CV_QUESTIONS
    .filter((q) => state.category === "all" || q.category === state.category)
    .filter((q) => !groupVerbIds || q.verbs.some((v) => groupVerbIds.has(v)))
    .map((q) => q.id);
}

/** Next/previous within the visible list (wraps), help resets. */
export function stepCvQuestion(state: Top30CvState, direction: 1 | -1): Top30CvState {
  const ids = visibleCvQuestionIds(state);
  if (!ids.length) return state;
  const currentIndex = state.currentId ? ids.indexOf(state.currentId) : -1;
  const nextIndex = currentIndex === -1
    ? 0
    : (currentIndex + direction + ids.length) % ids.length;
  return openCvQuestion(state, ids[nextIndex]);
}

/** Random question, preferring unmastered then hard then any. */
export function randomCvQuestionId(state: Top30CvState, rng: () => number = Math.random): string {
  const unmastered = CV_QUESTIONS.filter((q) => !cvProgressFor(state, q.id).mastered);
  const hard = unmastered.filter((q) => cvProgressFor(state, q.id).hard);
  const pool = hard.length && rng() < 0.5 ? hard : unmastered.length ? unmastered : CV_QUESTIONS;
  const others = pool.filter((q) => q.id !== state.currentId);
  const pickFrom = others.length ? others : pool;
  return pickFrom[Math.floor(rng() * pickFrom.length)].id;
}

export function startCvMock(state: Top30CvState): Top30CvState {
  return {
    ...state,
    mode: "mock",
    mockQueue: [...CV_MOCK_SEQUENCE],
    mockIndex: 0,
    mockDone: false,
    helpLevel: 0,
    updatedAt: Date.now(),
  };
}

export function currentMockQuestionId(state: Top30CvState): string | null {
  return state.mockQueue[state.mockIndex] ?? null;
}

/** Advance the mock; finishing marks the sequence done and returns to hub. */
export function advanceCvMock(state: Top30CvState): Top30CvState {
  if (state.mode !== "mock") return state;
  if (state.mockIndex + 1 >= state.mockQueue.length) {
    return { ...state, mode: "hub", mockIndex: state.mockQueue.length, mockDone: true, helpLevel: 0, updatedAt: Date.now() };
  }
  return { ...state, mockIndex: state.mockIndex + 1, helpLevel: 0, updatedAt: Date.now() };
}

export function backCvMock(state: Top30CvState): Top30CvState {
  if (state.mode !== "mock" || state.mockIndex === 0) return state;
  return { ...state, mockIndex: state.mockIndex - 1, helpLevel: 0, updatedAt: Date.now() };
}

/* ---------------- junk-safe persistence ---------------- */

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function safeCount(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
}

export function parseTop30CvState(raw: unknown): Top30CvState {
  if (!isRecord(raw)) return emptyTop30CvState();
  const progress: Record<string, CvQuestionProgress> = {};
  if (isRecord(raw.progress)) {
    for (const question of CV_QUESTIONS) {
      const value = raw.progress[question.id];
      if (!isRecord(value)) continue;
      progress[question.id] = {
        practised: value.practised === true,
        mastered: value.mastered === true,
        hard: value.hard === true,
        repeats: safeCount(value.repeats),
        lastAt: safeCount(value.lastAt),
      };
    }
  }
  const categoryIds = new Set<string>(["all", ...CV_CATEGORIES.map((c) => c.id)]);
  const category = typeof raw.category === "string" && categoryIds.has(raw.category)
    ? (raw.category as CvCategoryId | "all")
    : "all";
  const groupFilter =
    typeof raw.groupFilter === "number" && Number.isInteger(raw.groupFilter) && raw.groupFilter >= 0 && raw.groupFilter <= 5
      ? raw.groupFilter
      : null;
  const mockQueue = Array.isArray(raw.mockQueue)
    ? raw.mockQueue.filter((id): id is string => typeof id === "string" && !!cvQuestionById[id])
    : [];
  const mockIndex = Math.min(mockQueue.length, safeCount(raw.mockIndex));
  const currentId = typeof raw.currentId === "string" && cvQuestionById[raw.currentId] ? raw.currentId : null;
  let mode: CvMode = raw.mode === "question" || raw.mode === "mock" ? raw.mode : "hub";
  if (mode === "question" && !currentId) mode = "hub";
  if (mode === "mock" && (mockQueue.length === 0 || mockIndex >= mockQueue.length)) mode = "hub";
  const helpLevel = raw.helpLevel === 1 || raw.helpLevel === 2 || raw.helpLevel === 3 ? raw.helpLevel : 0;
  return {
    version: 1,
    progress,
    mode,
    currentId,
    mockQueue,
    mockIndex,
    mockDone: raw.mockDone === true,
    category,
    groupFilter,
    helpLevel,
    updatedAt: safeCount(raw.updatedAt),
  };
}

export function loadTop30CvState(): Top30CvState {
  try {
    const raw = window.localStorage.getItem(TOP30_CV_STORAGE_KEY);
    return raw ? parseTop30CvState(JSON.parse(raw)) : emptyTop30CvState();
  } catch {
    return emptyTop30CvState();
  }
}

export function saveTop30CvState(state: Top30CvState): void {
  try {
    window.localStorage.setItem(TOP30_CV_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Private mode / quota: the in-memory session still works.
  }
}
