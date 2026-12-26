/**
 * Shadowing engine: adult conversation scripts shadowed line by line.
 * Listen to a real recording where an exact one exists, otherwise
 * read the model in chunks — never a synthetic voice. Then repeat
 * aloud, hide the text, say it unseen, record your own voice
 * (local only, never uploaded) and self-check keywords.
 */
import {
  interviewChecklists, shadowBranches, shadowScripts, type ShadowArea, type ShadowBranch,
  type ShadowChapter, type ShadowLevel, type ShadowLine, type ShadowScript,
} from "../data/shadowing";
import { normalizeFr, recordingFor, type RealRecording } from "./real-audio";
import { decodePhrase } from "./decoder";

export type { ShadowArea, ShadowBranch, ShadowChapter, ShadowLevel, ShadowLine, ShadowScript };
export { shadowScripts };

export function scriptsFor(area: ShadowArea, level: ShadowLevel): ShadowScript[] {
  return shadowScripts.filter((s) => s.area === area && s.level === level);
}

/** Exact script for a home/deep-link topic (e.g. manutentionnaire-full). */
export function scriptForTopic(topic: string): ShadowScript | null {
  return shadowScripts.find((s) => s.topic === topic) ?? null;
}

export function youLines(script: ShadowScript): ShadowLine[] {
  return script.lines.filter((l) => l.speaker === "you");
}

/** Split a French line into speakable chunks (commas first, then groups). */
export function chunkLine(fr: string): string[] {
  const parts = fr.split(/,\s*/).map((p) => p.trim()).filter(Boolean);
  const chunks: string[] = [];
  for (const part of parts) {
    const words = part.split(/\s+/);
    if (words.length <= 5) { chunks.push(part); continue; }
    for (let i = 0; i < words.length; i += 4) {
      chunks.push(words.slice(i, i + 4).join(" "));
    }
  }
  return chunks.length ? chunks : [fr];
}

/**
 * The whole shadowing flow on one screen, three beats only:
 * hear it and repeat together -> record it alone -> compare, next.
 */
export const SHADOW_STEPS = ["hear", "record", "compare"] as const;
export type ShadowStep = (typeof SHADOW_STEPS)[number];

export interface RespellingChunk {
  chunk: string;
  /** How it sounds, written simply (decoder respelling). */
  sounds: string;
}

/**
 * Slow read-along chunks with respelling, for lines with no real
 * recording: the learner reads each chunk aloud as it lights up.
 * Honest stand-in — never a robot voice.
 */
export function respellingChunks(fr: string): RespellingChunk[] {
  return chunkLine(fr).map((chunk) => ({
    chunk,
    sounds: decodePhrase(chunk).words
      .map((w) => w.decode.respelling)
      .filter(Boolean)
      .join(" "),
  }));
}

/** How long a chunk stays lit in read-along: slow, speakable pace. */
export function chunkStepMs(chunk: string): number {
  const words = chunk.split(/\s+/).filter(Boolean).length;
  return Math.min(3200, Math.max(900, words * 700));
}

/** Exact real recording for a line, or null — honest, never faked. */
export function recordingForLine(line: ShadowLine): RealRecording | null {
  return recordingFor(line.fr);
}

export interface KeywordCheck {
  ok: boolean;
  hit: string[];
  missing: string[];
  pct: number;
}

/** Optional typed self-check: which keywords of the model did you carry? */
export function checkKeywords(typed: string, line: ShadowLine): KeywordCheck {
  const said = ` ${normalizeFr(typed)} `;
  const hit: string[] = [];
  const missing: string[] = [];
  for (const kw of line.keywords) {
    (said.includes(` ${normalizeFr(kw)}`) || said.includes(normalizeFr(kw)) ? hit : missing).push(kw);
  }
  const pct = line.keywords.length ? Math.round((hit.length / line.keywords.length) * 100) : 100;
  return { ok: missing.length === 0, hit, missing, pct };
}

/** Loop speeds for the 3 repetitions: slow model, natural, fast. */
export const LOOP_RATES = [0.85, 1, 1.15] as const;

export type DurationVerdict = "too-short" | "good" | "too-long";

/**
 * Compare your recording duration with a natural estimate for the
 * line (~2.2 words/second spoken French). Feedback, not a grade.
 */
export function durationVerdict(seconds: number, line: ShadowLine): DurationVerdict {
  const words = line.fr.split(/\s+/).filter(Boolean).length;
  const expected = words / 2.2;
  if (seconds < expected * 0.55) return "too-short";
  if (seconds > expected * 1.9) return "too-long";
  return "good";
}

export function shadowStats() {
  const byLevel = { A1: 0, A2: 0, B1: 0 } as Record<ShadowLevel, number>;
  const byArea = { entretien: 0, work: 0 } as Record<ShadowArea, number>;
  let you = 0;
  let withRecording = 0;
  for (const s of shadowScripts) {
    byLevel[s.level]++;
    byArea[s.area]++;
    for (const line of youLines(s)) {
      you++;
      if (recordingForLine(line)) withRecording++;
    }
  }
  return { scripts: shadowScripts.length, byLevel, byArea, youLines: you, withRecording };
}

/** Full interviews train attempt-first: answer before seeing the model. */
export function isFullInterview(script: ShadowScript): boolean {
  return script.topic.endsWith("-full");
}
export function branchesFor(script: ShadowScript): ShadowBranch[] {
  const base = script.topic.replace(/-full$/, "");
  return shadowBranches.filter((b) => b.topic === base);
}

/** Day-of checklist for a priority interview script, if any. */
export function checklistFor(script: ShadowScript) {
  const base = script.topic.replace(/-full$/, "");
  return interviewChecklists.find((c) => c.topic === base) ?? null;
}

/** The interview-day story: leaving home to signing to home again. */
export const STORY_TOPIC = "story-interview-day";
export function storyScript(): ShadowScript | null {
  return scriptForTopic(STORY_TOPIC);
}

/** Ordered chapters of a story script (empty for plain scripts). */
export function chaptersOf(script: ShadowScript): ShadowChapter[] {
  return script.chapters ?? [];
}

/** Chapter of the you-line at `index`, with its position in the story. */
export function chapterAt(script: ShadowScript, index: number) {
  const chapters = chaptersOf(script);
  if (!chapters.length) return null;
  let acc = 0;
  for (let i = 0; i < chapters.length; i++) {
    if (index < acc + chapters[i].lineCount) {
      return { chapter: chapters[i], chapterIndex: i, indexInChapter: index - acc };
    }
    acc += chapters[i].lineCount;
  }
  const last = chapters.length - 1;
  return { chapter: chapters[last], chapterIndex: last, indexInChapter: chapters[last].lineCount - 1 };
}
