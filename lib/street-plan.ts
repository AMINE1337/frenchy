/**
 * Full street plan engine: deep lessons, long season, simulations,
 * quick-reply, register map, outside missions, clear path.
 */
import { streetDeepEntries, type StreetDeepEntry, type StreetDeepLevel, type StreetDeepRegister, type StreetDeepEra } from "../data/street-deep";
import { streetSeason, type StreetSeasonEpisode } from "../data/street-season";
import {
  situationSimulations, quickReplyPrompts, registerMap, outsideMissions, streetPathStages,
  type SituationSimulation, type QuickReplyPrompt, type OutsideMission,
} from "../data/street-features";
import { normalizeFr, shuffle } from "./evaluate";
import { enroll } from "./guided";
import { dayKey, withXp, type ProgressState } from "./storage";
import { checkStreetTyped } from "./street";

export { streetDeepEntries, streetSeason, situationSimulations, quickReplyPrompts, registerMap, outsideMissions, streetPathStages };
export type { StreetDeepEntry, StreetDeepLevel, StreetSeasonEpisode, SituationSimulation, QuickReplyPrompt, OutsideMission };

export function deepCounts() {
  const byLevel = { A1: 0, A2: 0, B1: 0, B2: 0 } as Record<StreetDeepLevel, number>;
  const byRegister = { safe: 0, street: 0, understand: 0 } as Record<StreetDeepRegister, number>;
  const byEra = { current: 0, dated: 0, new: 0 } as Record<StreetDeepEra, number>;
  const byCategory: Record<string, number> = {};
  for (const e of streetDeepEntries) {
    byLevel[e.level]++; byRegister[e.register]++; byEra[e.era]++;
    byCategory[e.category] = (byCategory[e.category] ?? 0) + 1;
  }
  return { total: streetDeepEntries.length, byLevel, byRegister, byEra, byCategory };
}

export function filterDeep(opts: {
  level?: StreetDeepLevel | "all"; register?: StreetDeepRegister | "all";
  category?: string; query?: string;
}): StreetDeepEntry[] {
  const q = normalizeFr(opts.query ?? "");
  const raw = (opts.query ?? "").trim();
  return streetDeepEntries.filter((e) =>
    (!opts.level || opts.level === "all" || e.level === opts.level) &&
    (!opts.register || opts.register === "all" || e.register === opts.register) &&
    (!opts.category || opts.category === "all" || e.category === opts.category) &&
    (!raw || normalizeFr(`${e.safe} ${e.street} ${e.meaningEn}`).includes(q) ||
      e.meaningDarija.includes(raw) || e.whenDarija.includes(raw) || e.whoDarija.includes(raw)));
}

export function seasonStats() {
  return {
    episodes: streetSeason.length,
    scenes: streetSeason.reduce((n, e) => n + e.scenes.length, 0),
    lines: streetSeason.reduce((n, e) => n + e.scenes.reduce((m, s) => m + s.lines.length, 0), 0),
    choices: streetSeason.reduce((n, e) => n + e.scenes.filter((s) => s.choice).length, 0),
    keyPhrases: streetSeason.reduce((n, e) => n + e.keyPhrases.length, 0),
  };
}

function withBest(
  record: Record<string, { best: number; done: boolean; attempts: number }> | undefined,
  id: string, pct: number,
) {
  const prev = record?.[id] ?? { best: 0, done: false, attempts: 0 };
  const best = Math.max(prev.best, Math.min(100, Math.max(0, Math.round(pct))));
  return { ...(record ?? {}), [id]: { best, done: prev.done || best >= 60, attempts: prev.attempts + 1 } };
}

export function withDeepKnown(state: ProgressState, e: StreetDeepEntry, now = Date.now()): ProgressState {
  const id = `deep:${e.id}`;
  const seen = state.streetSeen ?? [];
  const next = seen.includes(id) ? state : { ...state, streetSeen: [...seen, id].slice(-3000) };
  return enroll(next, [{
    id: `street:${id}`, kind: "phrase", front: e.street,
    back: e.meaningEn, backDarija: e.meaningDarija,
    example: e.examples.friend, source: "فرنسية الشارع والعبارات",
  }], now);
}

export function withSimResult(state: ProgressState, simId: string, pct: number, xp = 0): ProgressState {
  const next = { ...state, streetSimProgress: withBest(state.streetSimProgress, simId, pct), sessionsDone: state.sessionsDone + 1 };
  return xp > 0 ? withXp(next, xp) : next;
}

export function withSeasonResult(state: ProgressState, episodeId: string, pct: number, xp = 0): ProgressState {
  const next = { ...state, streetSeasonProgress: withBest(state.streetSeasonProgress, episodeId, pct), sessionsDone: state.sessionsDone + 1 };
  return xp > 0 ? withXp(next, xp) : next;
}

export function withStreetChoice(state: ProgressState, key: string, flag: string): ProgressState {
  return { ...state, streetChoices: { ...(state.streetChoices ?? {}), [key]: flag } };
}

/** Simulation answer check with register feedback. */
export function checkSimAnswer(input: string, sim: SituationSimulation, stepIndex: number) {
  const step = sim.steps[stepIndex];
  if (!step) return { correct: false, close: false, wrongRegister: false };
  const r = checkStreetTyped(input, step.expectedFr);
  const wrongRegister = Boolean(step.wrongRegisterFr) &&
    normalizeFr(input) === normalizeFr(step.wrongRegisterFr ?? "");
  return { ...r, correct: r.correct && !wrongRegister, wrongRegister };
}

export function quickReplyRound(count = 10, rng: () => number = Math.random): QuickReplyPrompt[] {
  return shuffle([...quickReplyPrompts], rng).slice(0, count);
}

export function checkQuickReply(input: string, p: QuickReplyPrompt) {
  return checkStreetTyped(input, p.answersFr);
}

/** Outside mission of the day + report-back. */
export function outsideMissionForDay(day: string = dayKey(new Date())): OutsideMission {
  let h = 0;
  for (const ch of day) h = (h * 37 + ch.charCodeAt(0)) >>> 0;
  return outsideMissions[h % outsideMissions.length];
}

export function withMissionReport(state: ProgressState, missionId: string, note: string, day: string = dayKey(new Date())): ProgressState {
  const key = `${day}:${missionId}`;
  if (state.streetMissionReports?.[key]) {
    return { ...state, streetMissionReports: { ...state.streetMissionReports, [key]: note.slice(0, 500) } };
  }
  const next = { ...state, streetMissionReports: { ...(state.streetMissionReports ?? {}), [key]: note.slice(0, 500) } };
  return withXp(next, 20, day);
}

/** Path stage unlocks from real mastery signals. */
export function pathStageStates(state: ProgressState) {
  const seen = (state.streetSeen ?? []).length;
  const simsDone = Object.values(state.streetSimProgress ?? {}).filter((r) => r.done).length;
  const epsDone = Object.values(state.streetSeasonProgress ?? {}).filter((r) => r.done).length;
  const deepSeen = (state.streetSeen ?? []).filter((id) => id.startsWith("deep:")).length;
  const score = seen + simsDone * 10 + epsDone * 15 + deepSeen;
  return streetPathStages.map((stage, i) => ({
    stage,
    unlocked: i === 0 || score >= i * 25,
    done: score >= (i + 1) * 25,
    score,
  }));
}

export function streetPlanStats() {
  return {
    deep: deepCounts(),
    season: seasonStats(),
    simulations: situationSimulations.length,
    simSteps: situationSimulations.reduce((n, s) => n + s.steps.length, 0),
    quickReply: quickReplyPrompts.length,
    registerAudiences: registerMap.length,
    registerExamples: registerMap.reduce((n, a) => n + a.examples.length, 0),
    missions: outsideMissions.length,
    pathStages: streetPathStages.length,
  };
}
