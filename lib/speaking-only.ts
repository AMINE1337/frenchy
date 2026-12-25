/**
 * Speaking-only scoring: no typing, no speech recognition, no upload.
 * Score comes from completion + pace (recording duration vs the
 * model's word count) + the learner's own compare judgement.
 */

export type PaceVerdict = "good" | "too-short" | "too-long" | "none";

/** Expected seconds to say `words` words at a natural learner pace. */
export function expectedSeconds(words: number): number {
  return Math.max(2, words / 2.2);
}

export function paceVerdict(seconds: number, modelFr: string): PaceVerdict {
  if (!seconds) return "none";
  const words = modelFr.trim().split(/\s+/).filter(Boolean).length;
  const expected = expectedSeconds(words);
  if (seconds < expected * 0.45) return "too-short";
  if (seconds > expected * 2.4) return "too-long";
  return "good";
}

/**
 * 0-100 speaking score. Completion is the base; a natural pace and
 * the learner's "I said it close" self-compare lift it. Honest:
 * nothing here claims to understand the recording.
 */
export function speakingScore(opts: {
  recorded: boolean;
  seconds: number;
  modelFr: string;
  selfClose?: boolean | null;
  loops?: number;
}): number {
  let score = 50; // said it aloud / completed the line
  if (opts.recorded) score += 15;
  const pace = paceVerdict(opts.seconds, opts.modelFr);
  if (pace === "good") score += 15;
  else if (pace === "too-long") score += 5;
  if (opts.selfClose === true) score += 20;
  else if (opts.selfClose === false) score -= 10;
  if ((opts.loops ?? 0) >= 3) score += 5;
  return Math.max(0, Math.min(100, score));
}
