/**
 * Hands-free shadowing for the train / the road, earbuds in:
 * ONE tap to start, then no clicking at all.
 *
 *   model line -> silence to repeat it aloud -> model again
 *   -> silence -> next line automatically -> loop the whole thing
 *
 * Honesty rules (same as everywhere in frenchy):
 * - A line is only *heard* when a verified real human recording of
 *   that exact line exists. There is no synthetic voice, ever.
 * - Interview lines mostly have no exact recording, so their model
 *   phase is a timed read-along: respelling chunks light up at a
 *   speakable pace, then the repeat gap. The screen says so.
 * - The «real voices only» playlist contains ONLY lines with a real
 *   recording, for pure listening with the phone in a pocket.
 */
import { REAL_RECORDINGS, type RealRecording } from "../data/audio-manifest";
import {
  recordingForLine, respellingChunks, scriptForTopic, youLines,
  type RespellingChunk,
} from "./shadowing";

/** Conversations in the hands-free playlist, in order. */
export const HANDS_FREE_TOPICS = [
  "manutentionnaire-tour-full",
  "manutentionnaire-full",
  "cantinier-full",
] as const;

export type HandsFreeSource = "story" | (typeof HANDS_FREE_TOPICS)[number] | "real-voices";

export interface HandsFreeItem {
  id: string;
  /** The line he repeats. French stays French. */
  fr: string;
  /** The other person's line before it (context), when there is one. */
  promptFr?: string;
  /** Conversation title in Darija, for the setup list / media session. */
  titleDarija: string;
  titleEn: string;
  /** Verified human recording of this exact line, or null. */
  recording: RealRecording | null;
  chunks: RespellingChunk[];
}

export interface HandsFreePlaylist {
  source: HandsFreeSource;
  titleDarija: string;
  titleEn: string;
  items: HandsFreeItem[];
  /** How many items can actually be heard (real recording). */
  withAudio: number;
}

/** One interview conversation as a hands-free playlist. */
export function handsFreePlaylist(source: HandsFreeSource): HandsFreePlaylist {
  if (source === "story") {
    // All phrases heard like one big story, in conversation order:
    // warehouse tour, then manutentionnaire, then cantinier.
    const parts = HANDS_FREE_TOPICS.map((t) => handsFreePlaylist(t));
    const items = parts.flatMap((p) => p.items);
    return {
      source,
      titleDarija: "الحكاية كاملة",
      titleEn: "The whole story",
      items,
      withAudio: items.filter((it) => it.recording).length,
    };
  }
  if (source === "real-voices") {
    const items = REAL_RECORDINGS.map((rec, i) => ({
      id: `real-${i}`,
      fr: rec.text,
      titleDarija: "أصوات حقيقية فقط",
      titleEn: "Real voices only",
      recording: rec,
      chunks: respellingChunks(rec.text),
    }));
    return {
      source,
      titleDarija: "أصوات حقيقية فقط",
      titleEn: "Real voices only",
      items,
      withAudio: items.length,
    };
  }
  const script = scriptForTopic(source);
  if (!script) {
    return { source, titleDarija: "", titleEn: "", items: [], withAudio: 0 };
  }
  const items = youLines(script).map((line, i) => {
    const at = script.lines.indexOf(line);
    return {
      id: `${script.topic}-${i}`,
      fr: line.fr,
      promptFr: script.lines[at - 1]?.fr,
      titleDarija: script.titleDarija,
      titleEn: script.titleEn,
      recording: recordingForLine(line),
      chunks: respellingChunks(line.fr),
    };
  });
  return {
    source,
    titleDarija: script.titleDarija,
    titleEn: script.titleEn,
    items,
    withAudio: items.filter((it) => it.recording).length,
  };
}

export function handsFreePlaylists(): HandsFreePlaylist[] {
  return ["story" as const, ...HANDS_FREE_TOPICS, "real-voices" as const].map(handsFreePlaylist);
}

/* ---------------- sequence timing ---------------- */

/**
 * The automatic sequence for one line. No taps inside, no pausing:
 * (model -> timed repeat gap) x repeats, then the next line.
 * Repeat count and gap length are chosen BEFORE start only.
 */
export type HandsFreePhase = "model" | "repeat";
/** Total model plays per line: 1 = no repeat, 2 = repeat once. */
export const HANDS_FREE_REPEATS = [1, 2] as const;
export type HandsFreeRepeats = (typeof HANDS_FREE_REPEATS)[number];
export const HANDS_FREE_GAP_MULTIPLIERS = [1, 1.5, 2] as const;
export type HandsFreeGapMultiplier = (typeof HANDS_FREE_GAP_MULTIPLIERS)[number];

export interface HandsFreeStep { phase: HandsFreePhase; round: number }

/** Next automatic step, or "next-line" when the repeats are done. */
export function nextStep(
  step: HandsFreeStep, repeats: number,
): HandsFreeStep | "next-line" {
  if (step.phase === "model") return { phase: "repeat", round: step.round };
  if (step.round + 1 < repeats) return { phase: "model", round: step.round + 1 };
  return "next-line";
}

export const HANDS_FREE_SPEEDS = [0.75, 1, 1.15] as const;
export type HandsFreeSpeed = (typeof HANDS_FREE_SPEEDS)[number];

const words = (fr: string) => fr.split(/\s+/).filter(Boolean).length;

/**
 * Silence left for him to repeat the line aloud: proportional to the
 * line's length at a natural spoken pace (~2.2 words/second), a
 * little generous, clamped so short lines still breathe and long
 * lines do not stall the train ride.
 */
export function repeatGapMs(
  fr: string, speed: number = 1, gapMultiplier: number = 1.5,
): number {
  const spoken = (words(fr) / 2.2) * 1000;
  const gap = Math.min(16000, Math.max(2200, spoken * gapMultiplier));
  return Math.round(gap / speed);
}

/**
 * How long the model phase lasts when there is no recording: the
 * respelling chunks light up one by one at the same slow speakable
 * pace as the tap-by-tap shadowing read-along.
 */
export function readAlongMs(item: HandsFreeItem, speed: number = 1): number {
  // Natural spoken pace (~2 words/second), so the full story of all
  // three conversations runs about half an hour with repeat gaps.
  const total = Math.max(1800, (words(item.fr) / 2) * 1000);
  return Math.round(total / speed);
}

/** Chunk index lit at `elapsedMs` into a read-along model phase. */
export function litChunkAt(item: HandsFreeItem, elapsedMs: number, speed: number = 1): number {
  const total = readAlongMs(item, speed);
  const totalWords = Math.max(1, words(item.fr));
  let acc = 0;
  for (let i = 0; i < item.chunks.length; i++) {
    acc += (words(item.chunks[i].chunk) / totalWords) * total;
    if (elapsedMs < acc) return i;
  }
  return item.chunks.length - 1;
}

/** Estimated length of one full loop, for the setup screen. */
export function playlistMinutes(
  playlist: HandsFreePlaylist, speed: number = 1,
  repeats: number = 2, gapMultiplier: number = 1.5,
): number {
  let ms = 0;
  for (const item of playlist.items) {
    const model = item.recording ? (words(item.fr) / 2.2) * 1000 : readAlongMs(item, speed);
    ms += (model + repeatGapMs(item.fr, speed, gapMultiplier)) * repeats;
  }
  return Math.max(1, Math.round(ms / 60000));
}

/** Next / previous line, wrapping so the conversation loops forever. */
export function stepIndex(index: number, delta: 1 | -1, length: number): number {
  if (length <= 0) return 0;
  return ((index + delta) % length + length) % length;
}

/* ---------------- media session (earbud buttons) ---------------- */

export interface HandsFreeMediaMeta {
  title: string;
  artist: string;
  album: string;
}

/** What the lock screen / earbuds show for the current line. */
export function mediaMetaFor(item: HandsFreeItem, index: number, total: number): HandsFreeMediaMeta {
  return {
    title: item.fr,
    artist: item.titleEn,
    album: `Frenchy · ${index + 1}/${total}`,
  };
}

export const HANDS_FREE_MEDIA_ACTIONS = [
  "play", "pause", "stop", "nexttrack", "previoustrack",
] as const;

/** Estimated milliseconds left in this loop from the current step. */
export function remainingMs(
  playlist: HandsFreePlaylist, index: number,
  phase: HandsFreePhase, round: number,
  speed: number = 1, repeats: number = 2, gapMultiplier: number = 1,
): number {
  let ms = 0;
  for (let i = index; i < playlist.items.length; i++) {
    const item = playlist.items[i];
    const model = item.recording
      ? (words(item.fr) / 2.2) * 1000 / speed
      : readAlongMs(item, speed);
    const gap = repeatGapMs(item.fr, speed, gapMultiplier);
    if (i === index) {
      ms += phase === "model" ? (model + gap) * (repeats - round) : gap + (model + gap) * (repeats - round - 1);
    } else {
      ms += (model + gap) * repeats;
    }
  }
  return Math.round(ms);
}
