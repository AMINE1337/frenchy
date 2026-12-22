/**
 * Adult street session engine: analyse -> transform/fix -> continue the
 * dialogue -> timed unseen production. Level-specific pools: switching
 * level changes the tasks, the difficulty and the situations.
 */
import {
  adultTasksForLevel, type AdultKind, type AdultLevel, type AdultTask,
} from "../data/street-adult";
import { normalizeFr } from "./evaluate";
import { enroll } from "./guided";
import { dayKey, withXp, type ProgressState } from "./storage";

export type { AdultTask, AdultLevel, AdultKind };
export { adultLevelCounts, adultTasksForLevel } from "../data/street-adult";

export const ADULT_PHASES = [
  { darija: "حلل الموقف", en: "Analyse the situation", fr: "Analyse la situation",
    kinds: ["analyse", "choose", "register", "justify"] as AdultKind[] },
  { darija: "حوّل وصلّح", en: "Transform and fix", fr: "Transforme et corrige",
    kinds: ["transform", "fix"] as AdultKind[] },
  { darija: "كمل الحوار", en: "Continue the dialogue", fr: "Continue le dialogue",
    kinds: ["complete", "continue"] as AdultKind[] },
  { darija: "إنتاج بلا تحضير", en: "Unseen production", fr: "Production sans préparation",
    kinds: ["timed"] as AdultKind[] },
] as const;

export function learnerStreetLevel(state: ProgressState): AdultLevel {
  const level = state.profile?.level;
  return level === "A2" || level === "B1" || level === "B2" ? level : "A1";
}

function hash(s: string): number {
  let h = 0;
  for (const ch of s) h = (h * 33 + ch.charCodeAt(0)) >>> 0;
  return h;
}

export interface AdultSessionPlan {
  day: string;
  level: AdultLevel;
  /** 4 phases x 2 tasks, all from this level's pool */
  phases: AdultTask[][];
  tasks: AdultTask[];
  minutes: number;
  /** seconds allowed per timed-production task at this level */
  timedSeconds: number;
}

/** Deterministic per day + level; weakest production stages first. */
export function adultSessionForDay(
  state: ProgressState, day: string = dayKey(new Date()),
): AdultSessionPlan {
  const level = learnerStreetLevel(state);
  const pool = adultTasksForLevel(level);
  const stage = (t: AdultTask) => state.streetPhraseStage?.[t.id] ?? 0;
  const ranked = [...pool].sort((a, b) =>
    stage(a) - stage(b) || hash(day + level + a.id) - hash(day + level + b.id));
  const used = new Set<string>();
  const phases = ADULT_PHASES.map((phase) => {
    const picked: AdultTask[] = [];
    for (const t of ranked) {
      if (picked.length >= 2) break;
      if (used.has(t.id) || !phase.kinds.includes(t.kind)) continue;
      picked.push(t); used.add(t.id);
    }
    for (const t of ranked) { // fallback: any remaining task of this level
      if (picked.length >= 2) break;
      if (used.has(t.id)) continue;
      picked.push(t); used.add(t.id);
    }
    return picked;
  });
  return {
    day, level, phases, tasks: phases.flat(), minutes: 12,
    timedSeconds: level === "A1" ? 20 : level === "A2" ? 25 : 30,
  };
}

export interface AdultCheck {
  correct: boolean;
  close: boolean;
  /** keywords the answer missed (typed tasks) */
  missing: string[];
  /** typed answer used friend forms where a safe register was required */
  wrongRegister: boolean;
}

const FRIEND_MARKERS = ["ouais", "t'inquiète", "tinquiète", "vas-y", "chais pas", "t'as", "tu peux me"];

export function checkAdultChoice(task: AdultTask, index: number): AdultCheck {
  const correct = index === task.answerIndex;
  return { correct, close: false, missing: [], wrongRegister: false };
}

export function checkAdultTyped(task: AdultTask, input: string): AdultCheck {
  const got = normalizeFr(input);
  const accepted = (task.accepted ?? []).map((a) => normalizeFr(a));
  const keywords = task.keywords ?? [];
  const missing = keywords.filter((k) => !got.includes(normalizeFr(k)));
  const exact = accepted.includes(got);
  const keywordHit = keywords.length > 0 && missing.length === 0;
  const words = got.split(" ").filter(Boolean).length;
  const correct = exact || (keywordHit && words >= 3);
  const close = !correct && keywords.length > 0 && missing.length < keywords.length;
  const wrongRegister = task.register === "safe"
    && FRIEND_MARKERS.some((m) => got.includes(normalizeFr(m)));
  return { correct: correct && !wrongRegister, close, missing, wrongRegister };
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** A missed adult task returns through SRS tomorrow, then next week. */
export function withAdultMistake(state: ProgressState, task: AdultTask, now = Date.now()): ProgressState {
  const id = `street-adult-${task.id}`;
  const enrolled = enroll(state, [{
    id, kind: "phrase", front: task.modelFr,
    back: task.whyEn, backDarija: task.whyDarija,
    example: task.promptFr.split("\n")[0], source: "فرنسية الشارع والعبارات",
  }], now);
  const entry = enrolled.srs[id];
  if (!entry) return enrolled;
  const lapses = (entry.lapses ?? 0) + 1;
  return {
    ...enrolled,
    srs: { ...enrolled.srs, [id]: { ...entry, lapses, box: 0,
      dueAt: now + (lapses >= 2 ? 7 * DAY_MS : DAY_MS) } },
  };
}

export function withAdultTaskStage(state: ProgressState, task: AdultTask, stage: number): ProgressState {
  const prev = state.streetPhraseStage?.[task.id] ?? 0;
  const next = Math.min(3, Math.max(prev, stage));
  if (next === prev && state.streetPhraseStage?.[task.id] !== undefined) return state;
  return { ...state, streetPhraseStage: { ...(state.streetPhraseStage ?? {}), [task.id]: next } };
}

export function withAdultSessionDone(
  state: ProgressState, day: string,
  result: { score: number; total: number; fast: number },
): ProgressState {
  const prev = state.streetSessionDone?.[day];
  const best = prev && prev.score >= result.score ? prev : result;
  const next: ProgressState = {
    ...state,
    streetSessionDone: { ...(state.streetSessionDone ?? {}), [day]: best },
    sessionsDone: state.sessionsDone + 1,
  };
  return prev ? next : withXp(next, 30, day);
}
