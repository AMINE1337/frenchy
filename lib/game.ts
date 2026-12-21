/**
 * Gamified polish, calm edition: progression numbers for the home HUD,
 * basics mini-bars, path-map nodes and completion rewards. Pure logic,
 * no emoji — the game feel comes from progress, not decoration.
 */
import type { ProgressState } from "./storage";

export interface Hud {
  xp: number;
  streak: number;
  xpToday: number;
  dailyGoal: number;
  goalPct: number; // 0..1
}

export function hud(state: ProgressState, today: string): Hud {
  const dailyGoal = state.dailyGoalXp ?? 30;
  const xpToday = state.xpDay === today ? (state.xpToday ?? 0) : 0;
  return {
    xp: state.xp ?? 0,
    streak: state.streakCount ?? 0,
    xpToday,
    dailyGoal,
    goalPct: dailyGoal > 0 ? Math.min(1, xpToday / dailyGoal) : 0,
  };
}

export interface BasicProgress { done: number; total: number; pct: number }

/** Basics rows progress (mastered/done over total), no icons needed. */
export function basicsProgress(state: ProgressState): Record<"verbs" | "reading" | "ana" | "stories", BasicProgress> {
  const mk = (done: number, total: number, started = done): BasicProgress => ({
    done: Math.min(done, total), total,
    // bar reflects started work too, so XP-earning activity never looks like 0
    pct: total ? Math.min(1, Math.max(done, started * 0.5) / total) : 0,
  });
  const verbsDone = Math.min(30, Object.keys(state.top30DaysDone ?? {}).length * 5);
  const readingDone = Object.values(state.readingUnits ?? {}).filter((u) => u.done).length;
  const anaDone = Object.values(state.speakingProgress ?? {}).filter((s) => s.done).length;
  const storiesDone =
    Object.values(state.seasonChapters ?? {}).filter((c) => c.done).length +
    Object.values(state.stories ?? {}).filter((s) => s.done).length;
  return {
    verbs: mk(verbsDone, 30, Math.min(30, verbsDone + Object.keys(state.verbProgress ?? {}).length)),
    reading: mk(readingDone, 12, Object.keys(state.readingUnits ?? {}).length),
    ana: mk(anaDone, 21, Object.keys(state.speakingProgress ?? {}).length),
    stories: mk(storiesDone, 53,
      Object.keys(state.seasonChapters ?? {}).length + Object.keys(state.stories ?? {}).length),
  };
}

export type NodeState = "done" | "current" | "future";

/** Path-map node state: done check, current pulse, future muted. */
export function nodeState(done: boolean, isCurrent: boolean): NodeState {
  return done ? "done" : isCurrent ? "current" : "future";
}

/** Unit progress % from its exit-check best (done = 100). */
export function unitPct(progress: { done: boolean; best: number } | undefined, total = 5): number {
  if (!progress) return 0;
  if (progress.done) return 100;
  return Math.min(100, Math.round((progress.best / total) * 100));
}

/** 1-3 stars for a finished session from accuracy. */
export function sessionStars(correct: number, total: number): number {
  if (total <= 0) return 1;
  const pct = correct / total;
  return pct >= 0.85 ? 3 : pct >= 0.55 ? 2 : 1;
}
