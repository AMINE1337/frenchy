/**
 * Hands-free shadowing for the train / the road, earbuds in:
 * ONE tap to start, then no clicking at all.
 *
 *   model line -> silence to repeat it aloud -> model again
 *   -> silence -> next line automatically -> loop the whole thing
 *
 * Honesty rules (same as everywhere in frenchy):
 * - EVERY line has a verified real human recording and the shown
 *   French is its exact transcript. No synthetic voice, ever.
 * - Script lines without a recording are not in hands-free at all:
 *   in earbuds a silent line looks exactly like broken audio.
 */
import { REAL_RECORDINGS, type RealRecording } from "../data/audio-manifest";
import { respellingChunks, type RespellingChunk } from "./shadowing";

/** Conversations in the hands-free playlist, in order. */
export const HANDS_FREE_TOPICS = [
  "manutentionnaire-tour-full",
  "manutentionnaire-full",
  "cantinier-full",
] as const;

export type HandsFreeSource = "story" | (typeof HANDS_FREE_TOPICS)[number] | "real-voices";

export interface HandsFreeItem {
  id: string;
  /** The line he repeats. French stays French, exactly as recorded. */
  fr: string;
  /** The other person's line before it (context), when there is one. */
  promptFr?: string;
  /** Conversation title in Darija, for the setup list / media session. */
  titleDarija: string;
  titleEn: string;
  /** Story chapter (interview-day order) this line plays in. */
  chapterIndex: number;
  chapterDarija: string;
  chapterEn: string;
  /** Verified human recording of this exact line. Always present:
   *  hands-free only contains lines that can actually be heard. */
  recording: RealRecording;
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

/*
 * Every hands-free line is a verified real human recording and the
 * displayed French is the recording's exact transcript. Interview
 * script lines without a recording were REMOVED from hands-free
 * (they stay in tap-by-tap shadowing, honestly labelled no-sound);
 * in earbuds, a silent line is indistinguishable from broken audio.
 * Chapters order the recordings like one story: greeting, work,
 * school and food, home, learning French, daily life.
 */
/** Interview-day story chapters, in order. Hands-free plays the
 *  audible recordings chapter by chapter in this order; script lines
 *  without a real recording stay out (honest, never silent). */
export const STORY_CHAPTERS = [
  { id: "leaving-home", titleDarija: "الخروج من الدار", titleEn: "Leaving home",
    match: /maison|je dois partir|allons-y|appelle/i },
  { id: "train-road", titleDarija: "القطار والطريق", titleEn: "Train and road",
    match: /attendre|temps|couru|déménager|partir/i },
  { id: "gate-reception", titleDarija: "الباب والاستقبال", titleEn: "Gate and reception",
    match: /comment|téléphoné|restez|pouvons-nous parler|vie/i },
  { id: "warehouse-tour", titleDarija: "جولة المستودع", titleEn: "Warehouse tour",
    match: /attention|gaffe|patron|au travail|grave/i },
  { id: "interview", titleDarija: "أسئلة المقابلة", titleEn: "Interview questions",
    match: /français|je peux|parler|apprendre|étudi|école/i },
  { id: "contract", titleDarija: "توقيع العقد", titleEn: "Signing the contract",
    match: /payer|argent|je veux|ceci|mien|mienne|ça\./i },
  { id: "finish-home", titleDarija: "الختام والرجوع للدار", titleEn: "Finish and going home",
    match: /au revoir|merci|bsahtek|cuisine|manger|pain|œufs|délicieux|excellent|améliore/i },
] as const;

function storyChapterFor(rec: RealRecording): number {
  const i = STORY_CHAPTERS.findIndex((c) => c.match.test(rec.text));
  return i === -1 ? 4 : i; // interview chapter is the honest fallback
}

const CHAPTERS: Array<{
  titleDarija: string; titleEn: string; promptFr: string; match: RegExp;
}> = [
  { titleDarija: "جولة المستودع", titleEn: "Warehouse tour",
    promptFr: "Attention, on commence la visite.",
    match: /attention|gaffe|allons|patron|travail|attendre|partir|payer|argent/i },
  { titleDarija: "مقابلة عامل مناولة كاملة", titleEn: "Manutentionnaire interview",
    promptFr: "Vous pouvez le faire ?",
    match: /je peux|je dois|je veux(?! des œufs)|je vais|laissez|pouvons|parler|téléphoné/i },
  { titleDarija: "مقابلة مطعم مدرسي كاملة", titleEn: "School canteen interview",
    promptFr: "Vous aimez la cuisine ?",
    match: /cuisine|manger|pain|œufs|école|apporte|délicieux|bsahtek/i },
  { titleDarija: "الحياة اليومية", titleEn: "Daily life",
    promptFr: "Comment ça va ?",
    match: /./ },
];

function itemFor(rec: RealRecording, i: number, chapter: (typeof CHAPTERS)[number]): HandsFreeItem {
  const storyChapter = STORY_CHAPTERS[storyChapterFor(rec)];
  return {
    id: `hf-${i}-${rec.normalized.replace(/\s+/g, "-")}`,
    fr: rec.text,
    promptFr: chapter.promptFr,
    titleDarija: chapter.titleDarija,
    titleEn: chapter.titleEn,
    chapterIndex: storyChapterFor(rec),
    chapterDarija: storyChapter.titleDarija,
    chapterEn: storyChapter.titleEn,
    recording: rec,
    chunks: respellingChunks(rec.text),
  };
}

/** All verified recordings, ordered chapter by chapter like a story. */
function storyItems(): HandsFreeItem[] {
  const used = new Set<RealRecording>();
  const items: HandsFreeItem[] = [];
  for (const chapter of CHAPTERS) {
    for (const rec of REAL_RECORDINGS) {
      if (used.has(rec) || !chapter.match.test(rec.text)) continue;
      used.add(rec);
      items.push(itemFor(rec, items.length, chapter));
    }
  }
  // Play like the interview-day story: chapter after chapter.
  return items
    .map((item, i) => ({ item, i }))
    .sort((a, b) => a.item.chapterIndex - b.item.chapterIndex || a.i - b.i)
    .map(({ item }) => item);
}

/** One hands-free playlist. Every item has playable real audio. */
export function handsFreePlaylist(source: HandsFreeSource): HandsFreePlaylist {
  const story = storyItems();
  if (source === "story" || source === "real-voices") {
    return {
      source,
      titleDarija: source === "story" ? "الحكاية كاملة" : "أصوات حقيقية فقط",
      titleEn: source === "story" ? "The whole story" : "Real voices only",
      items: story,
      withAudio: story.length,
    };
  }
  const chapter = CHAPTERS[HANDS_FREE_TOPICS.indexOf(source)] ?? CHAPTERS[0];
  const items = story.filter((it) => it.titleDarija === chapter.titleDarija);
  return {
    source,
    titleDarija: chapter.titleDarija,
    titleEn: chapter.titleEn,
    items,
    withAudio: items.length,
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
