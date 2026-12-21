/**
 * قاموسي — personal dictionary.
 * Any word tapped anywhere (easy stories, Scroll, entretien, verbs,
 * adjectives, vocab, dialogues) can be saved here with its gloss
 * (Darija Arabic + English + français facile + type + example),
 * enrolled into the unified SRS, searched/filtered by type, removed,
 * and reviewed as flashcards. Unknown words save as honest candidates.
 */
import type { DictionaryEntry, ProgressState, SrsKind } from "./storage";
import { enroll, gradeEntry, type Grade } from "./guided";
import { normalizeFr } from "./evaluate";
import type { LookupResult } from "./lookup";

export type { DictionaryEntry };

export function dictionaryId(fr: string, pos: string): string {
  return `dict:${normalizeFr(fr).replace(/\s+/g, "-")}:${normalizeFr(pos) || "mot"}`;
}

export interface DictionaryInput {
  fr: string;
  pos: string;
  darija: string;
  english: string;
  defFr: string;
  example?: string;
  source?: string;
  candidate?: boolean;
}

function srsKindFor(pos: string): SrsKind {
  if (pos === "verbe") return "verb";
  if (pos === "adjectif") return "adjective";
  if (pos === "expression" || pos === "oral") return "phrase";
  return "word";
}

export function isInDictionary(state: ProgressState, fr: string, pos: string): boolean {
  return Boolean(state.myDictionary?.[dictionaryId(fr, pos)]);
}

/** Add (idempotent) + enroll into SRS. Returns new state. */
export function addToDictionary(state: ProgressState, input: DictionaryInput, now = Date.now()): ProgressState {
  const fr = input.fr.trim();
  if (!fr) return state;
  const id = dictionaryId(fr, input.pos);
  if (state.myDictionary?.[id]) return state;
  const entry: DictionaryEntry = {
    id, fr, pos: input.pos || "mot",
    darija: input.darija, english: input.english, defFr: input.defFr,
    ...(input.example ? { example: input.example } : {}),
    ...(input.source ? { source: input.source } : {}),
    addedAt: now,
    ...(input.candidate ? { candidate: true } : {}),
  };
  const withEntry: ProgressState = {
    ...state,
    myDictionary: { ...(state.myDictionary ?? {}), [id]: entry },
  };
  return enroll(withEntry, [{
    id: `dict-srs:${id}`,
    kind: srsKindFor(entry.pos),
    front: entry.fr,
    back: entry.english || entry.darija, backDarija: entry.darija, backFr: entry.defFr,
    example: entry.example,
    source: entry.source ?? "قاموسي",
  }], now);
}

export function removeFromDictionary(state: ProgressState, id: string): ProgressState {
  if (!state.myDictionary?.[id]) return state;
  const myDictionary = { ...state.myDictionary };
  delete myDictionary[id];
  const srs = { ...state.srs };
  delete srs[`dict-srs:${id}`];
  return { ...state, myDictionary, srs };
}

export function toggleDictionary(state: ProgressState, input: DictionaryInput, now = Date.now()): ProgressState {
  const id = dictionaryId(input.fr, input.pos);
  return state.myDictionary?.[id] ? removeFromDictionary(state, id) : addToDictionary(state, input, now);
}

/** Build a dictionary input from a tap-a-word lookup result. */
export function inputFromLookup(result: LookupResult, source?: string): DictionaryInput {
  return {
    fr: result.canonical || result.title,
    pos: result.pos,
    darija: result.darija,
    english: result.english,
    defFr: result.defFr,
    example: result.example,
    source,
    candidate: !result.found,
  };
}

export const DICTIONARY_TYPES = ["tous", "verbe", "adjectif", "nom", "expression", "mot"] as const;
export type DictionaryTypeFilter = (typeof DICTIONARY_TYPES)[number];

export function dictionaryEntries(state: ProgressState): DictionaryEntry[] {
  return Object.values(state.myDictionary ?? {}).sort((a, b) => b.addedAt - a.addedAt);
}

export function filterDictionary(
  entries: DictionaryEntry[],
  query: string,
  type: DictionaryTypeFilter,
): DictionaryEntry[] {
  const q = normalizeFr(query);
  return entries.filter((e) => {
    if (type !== "tous") {
      if (type === "mot") {
        if (["verbe", "adjectif", "nom", "expression"].includes(e.pos)) return false;
      } else if (e.pos !== type) return false;
    }
    const raw = query.trim();
    if (!raw) return true;
    const hay = normalizeFr(`${e.fr} ${e.english} ${e.defFr} ${e.pos}`);
    return (q !== "" && hay.includes(q)) || e.darija.includes(raw);
  });
}

/** Flashcards due first, then newest. */
export function dictionaryReviewQueue(state: ProgressState, now = Date.now()): DictionaryEntry[] {
  return dictionaryEntries(state).sort((a, b) => {
    const da = state.srs?.[`dict-srs:${a.id}`]?.dueAt ?? 0;
    const db = state.srs?.[`dict-srs:${b.id}`]?.dueAt ?? 0;
    const dueA = da <= now ? 0 : 1;
    const dueB = db <= now ? 0 : 1;
    return dueA - dueB || da - db || b.addedAt - a.addedAt;
  });
}

export function gradeDictionaryCard(state: ProgressState, entryId: string, grade: Grade, now = Date.now()): ProgressState {
  const srsId = `dict-srs:${entryId}`;
  const entry = state.srs?.[srsId];
  if (!entry) return state;
  return { ...state, srs: { ...state.srs, [srsId]: gradeEntry(entry, grade, now) } };
}

export function dictionaryStats(state: ProgressState, now = Date.now()): { total: number; due: number; candidates: number; byType: Record<string, number> } {
  const entries = dictionaryEntries(state);
  const byType: Record<string, number> = {};
  let due = 0; let candidates = 0;
  for (const e of entries) {
    byType[e.pos] = (byType[e.pos] ?? 0) + 1;
    if (e.candidate) candidates += 1;
    const srs = state.srs?.[`dict-srs:${e.id}`];
    if (!srs || srs.dueAt <= now) due += 1;
  }
  return { total: entries.length, due, candidates, byType };
}
