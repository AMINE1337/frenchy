/**
 * Real human audio only — Lingua Libre (Wikimedia Commons) native word
 * recordings and Tatoeba volunteer sentence recordings.
 * There is deliberately NO synthetic speech anywhere in this file:
 * a play button exists only where a verified human recording exists.
 */
import { REAL_RECORDINGS, type RealRecording } from "../data/audio-manifest";

export type { RealRecording };

/** Normalize French text for matching: case, punctuation, apostrophes. */
export function normalizeFr(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[’‘`]/g, "'")
    .replace(/[^a-z0-9' ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const byNormalized = new Map<string, RealRecording>();
for (const rec of REAL_RECORDINGS) {
  const key = normalizeFr(rec.text);
  if (!byNormalized.has(key)) byNormalized.set(key, rec);
}

/** Verified recording for this exact phrase/word, or null (no fake audio). */
export function recordingFor(text: string): RealRecording | null {
  return byNormalized.get(normalizeFr(text)) ?? null;
}

export function hasRecording(text: string): boolean {
  return recordingFor(text) !== null;
}

export const LICENCE_URLS: Record<string, string> = {
  "CC BY 2.0 FR": "https://creativecommons.org/licenses/by/2.0/fr/",
  "CC BY 3.0": "https://creativecommons.org/licenses/by/3.0/",
  "CC BY 4.0": "https://creativecommons.org/licenses/by/4.0/",
  "CC BY-SA 3.0": "https://creativecommons.org/licenses/by-sa/3.0/",
  "CC BY-SA 4.0": "https://creativecommons.org/licenses/by-sa/4.0/",
  "CC0 1.0": "https://creativecommons.org/publicdomain/zero/1.0/",
  CC0: "https://creativecommons.org/publicdomain/zero/1.0/",
};

export function licenceUrl(rec: RealRecording): string | null {
  return rec.licenceUrl ?? LICENCE_URLS[rec.licence] ?? null;
}

const ACCEPTED_LICENCE = /^(CC BY(?!-NC)|CC BY-SA|CC0)/;

/**
 * Runtime fallback: ask Tatoeba for an exact-match human recording.
 * Returns null offline / on any error / when only NC licences exist.
 * Never synthesizes anything.
 */
export async function fetchTatoebaRecording(text: string): Promise<RealRecording | null> {
  const cached = recordingFor(text);
  if (cached) return cached;
  try {
    const url =
      "https://api.tatoeba.org/v1/sentences?lang=fra&sort=relevance&limit=10&include=audios&has_audio=yes&q=" +
      encodeURIComponent(text);
    const res = await fetch(url);
    if (!res.ok) return null;
    const json = (await res.json()) as {
      data?: Array<{
        id: number; text: string;
        audios?: Array<{ id: number; author?: string; license?: string; attribution_url?: string; download_url?: string }>;
      }>;
    };
    const target = normalizeFr(text);
    for (const sentence of json.data ?? []) {
      if (normalizeFr(sentence.text) !== target) continue;
      for (const audio of sentence.audios ?? []) {
        if (!audio.license || !ACCEPTED_LICENCE.test(audio.license)) continue;
        return {
          text: sentence.text,
          normalized: target,
          source: "tatoeba",
          url: `https://tatoeba.org/en/audio/download/${audio.id}`, // api download_url 404s (verified 2026-12-22)
          pageUrl: `https://tatoeba.org/en/sentences/show/${sentence.id}`,
          speaker: audio.author,
          licence: audio.license,
        };
      }
    }
    return null;
  } catch {
    return null;
  }
}

/** Dictation check: forgiving on accents/punctuation, strict on words. */
export function checkDictation(heard: string, expected: string): {
  correct: boolean; missing: string[]; extra: string[];
} {
  const a = normalizeFr(heard).split(" ").filter(Boolean);
  const b = normalizeFr(expected).split(" ").filter(Boolean);
  const missing = b.filter((w) => !a.includes(w));
  const extra = a.filter((w) => !b.includes(w));
  return { correct: missing.length === 0 && a.length === b.length, missing, extra };
}
