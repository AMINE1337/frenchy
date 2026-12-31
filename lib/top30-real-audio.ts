/**
 * Real human audio for Top 30 phrases — exact matches only.
 *
 * A recording is returned only when a verified entry in
 * `data/audio-manifest.ts` (Tatoeba / Lingua Libre, CC BY / CC BY-SA / CC0)
 * has exactly the same normalized text as the phrase: case, punctuation,
 * apostrophes and accents are normalized (see `normalizeFr`), but every
 * word must match. Near misses ("Je dois partir." for
 * "Je dois partir tôt demain.") deliberately return null — there is no
 * TTS and no fake or approximate audio anywhere in this file.
 *
 * Playback uses the existing same-origin proxy (`/api/audio/{id}`, see
 * `lib/audio-proxy.ts`), never the cross-origin upstream URL directly.
 * The manifest (~24 KB) is already imported by `lib/real-audio.ts` and
 * `lib/audio-proxy.ts`, so reusing those helpers adds no second copy of
 * the data to the bundle.
 *
 * Credit the speaker and licence wherever a recording is played.
 */
import { recordingFor } from "./real-audio";
import { proxyUrlFor, recordingProxyId } from "./audio-proxy";

export interface Top30RealAudio {
  /** Stable proxy id: `t<tatoebaAudioId>` or `l<manifestIndex>`. */
  id: string;
  /** Same-origin playback URL: `/api/audio/{id}`. */
  url: string;
  speaker?: string;
  source?: string;
  licence?: string;
}

/**
 * Verified human recording for this exact phrase text, or null when the
 * manifest has no exact normalized match (the common case today).
 */
export function top30RealAudioFor(text: string): Top30RealAudio | null {
  if (!text.trim()) return null;
  const recording = recordingFor(text);
  if (!recording) return null;
  const id = recordingProxyId(recording);
  const url = proxyUrlFor(recording);
  if (!id || !url) return null;
  return {
    id,
    url,
    speaker: recording.speaker,
    source: recording.source,
    licence: recording.licence,
  };
}

/** How many of `texts` have an exact verified recording, out of the total given. */
export function top30RealAudioCoverage(texts: string[]): { matched: number; total: number } {
  let matched = 0;
  for (const text of texts) {
    if (top30RealAudioFor(text)) matched += 1;
  }
  return { matched, total: texts.length };
}
