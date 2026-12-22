/**
 * Listening training built ONLY on verified human recordings
 * (data/audio-manifest.ts). Items join a recording to the street
 * phrase it pronounces, so meaning/register questions are real.
 */
import { REAL_RECORDINGS, type RealRecording } from "../data/audio-manifest";
import { streetPhrases, type StreetRegister } from "../data/street";
import { streetDeepEntries } from "../data/street-deep";
import { normalizeFr } from "./real-audio";

export type ListeningMode = "meaning" | "dictation" | "register" | "shadow";

export interface ListeningItem {
  recording: RealRecording;
  /** French text being heard (stays French) */
  text: string;
  meaningDarija?: string;
  meaningEn?: string;
  register?: StreetRegister;
  level: string;
}

const phraseByNorm = new Map<string, { meaningDarija: string; meaningEn: string; register: StreetRegister; level: string }>();
for (const p of streetPhrases) {
  for (const form of [p.safe, p.street]) {
    const key = normalizeFr(form);
    if (!phraseByNorm.has(key)) {
      phraseByNorm.set(key, { meaningDarija: p.meaningDarija, meaningEn: p.meaningEn, register: p.register, level: p.level });
    }
  }
}
for (const e of streetDeepEntries) {
  for (const form of [e.safe, e.street]) {
    const key = normalizeFr(form);
    if (!phraseByNorm.has(key)) {
      phraseByNorm.set(key, { meaningDarija: e.meaningDarija, meaningEn: e.meaningEn, register: e.register, level: e.level });
    }
  }
}

/**
 * Every verified recording. Those pronouncing a known street phrase
 * carry meaning/register; extra real sentences train dictation/shadowing.
 */
export function listeningItems(): ListeningItem[] {
  const items: ListeningItem[] = [];
  const seen = new Set<string>();
  for (const recording of REAL_RECORDINGS) {
    const key = normalizeFr(recording.text);
    if (seen.has(key)) continue;
    seen.add(key);
    const phrase = phraseByNorm.get(key);
    items.push(phrase
      ? { recording, text: recording.text, ...phrase }
      : { recording, text: recording.text, level: "A1/A2" });
  }
  return items;
}

export function matchedListeningItems(): ListeningItem[] {
  return listeningItems().filter((i) => i.meaningDarija && i.register);
}

/** All verified recordings (words + phrases), for the café shelf. */
export function allRecordings(): RealRecording[] {
  return REAL_RECORDINGS;
}

function seededShuffle<T>(arr: T[], seed: number): T[] {
  const out = [...arr];
  let s = seed >>> 0 || 1;
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export interface ListeningQuestion {
  item: ListeningItem;
  mode: ListeningMode;
  /** meaning options (Darija) for meaning mode, answer included */
  options: string[];
}

const MODES: ListeningMode[] = ["meaning", "dictation", "register", "shadow"];

/** One adult listening round: mixed modes, deterministic per seed. */
export function listeningRound(seed: number, count = 8): ListeningQuestion[] {
  const all = listeningItems();
  const matched = seededShuffle(matchedListeningItems(), seed);
  const rest = seededShuffle(all.filter((i) => !i.meaningDarija), seed + 7);
  // Lead with phrase-matched items (meaning/register), fill with real
  // sentences for dictation/shadowing.
  const items = [...matched.slice(0, Math.ceil(count / 2)), ...rest]
    .slice(0, count);
  while (items.length < count && matched.length > items.length) {
    items.push(matched[items.length]);
  }
  const pool = matchedListeningItems();
  return items.map((item, i) => {
    const seenMeanings = new Set([item.meaningDarija]);
    const distractors: string[] = [];
    for (const p of seededShuffle(pool, seed + i * 97)) {
      if (!p.meaningDarija || seenMeanings.has(p.meaningDarija)) continue;
      seenMeanings.add(p.meaningDarija);
      distractors.push(p.meaningDarija);
      if (distractors.length === 2) break;
    }
    const wanted = MODES[i % MODES.length];
    const mode: ListeningMode = item.meaningDarija
      ? wanted
      : (i % 2 === 0 ? "dictation" : "shadow");
    return {
      item,
      mode,
      options: item.meaningDarija
        ? seededShuffle([item.meaningDarija, ...distractors], seed + i * 31)
        : [],
    };
  });
}
