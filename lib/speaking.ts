/**
 * "ANA LI KANDWI" — logic for first-person speaking scripts.
 * Data: data/speaking-scripts.ts. No audio: memorise by reading chunks,
 * cloze (blanked keywords) and typed recall with accent-insensitive scoring.
 */
import { speakingScripts } from "../data/speaking-scripts";
import { getPersonalName } from "./identity";
import type { ScriptLine, SpeakingScript } from "../data/speaking-scripts";

export interface ScriptProfile {
  prenom?: string;
  metier?: string;
  ville?: string;
  experience?: string;
  telephone?: string;
}

/** Placeholder defaults so every script reads complete before personalisation. */
const SLOT_DEFAULTS: Required<ScriptProfile> = {
  prenom: "Adam",
  metier: "plongeur",
  ville: "Paris",
  experience: "deux ans d'expérience",
  // Obviously a placeholder, never a real-looking number.
  telephone: "06 00 00 00 00",
};

const SLOT_KEYS = Object.keys(SLOT_DEFAULTS) as (keyof ScriptProfile)[];

/**
 * Replace {prenom} {metier} {ville} {experience} {telephone} in `text`.
 * Missing or blank profile values fall back to the defaults above.
 * Unknown {tokens} are left untouched.
 */
export function fillSlots(text: string, p: ScriptProfile): string {
  let out = text;
  for (const key of SLOT_KEYS) {
    const fallback = key === "prenom" ? (getPersonalName() ?? SLOT_DEFAULTS.prenom) : SLOT_DEFAULTS[key];
    const value = p[key]?.trim() ? p[key]!.trim() : fallback;
    out = out.split(`{${key}}`).join(value);
  }
  return out;
}

/** Lowercase, strip accents/punctuation, unify apostrophes and spaces. */
export function normalizeFr(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[’‘`]/g, "'")
    .replace(/[^a-z0-9' ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const LETTER = "[A-Za-zÀ-ÖØ-öø-ÿ]";

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Blank the line's keywords in its formal French with ____ (cloze drill).
 * Longest keywords first so phrases win over single words; only whole-word
 * matches are blanked (a keyword inside another word is left alone).
 * `answers` lists the keywords that were actually blanked, in data order.
 */
export function clozeLine(line: ScriptLine): { prompt: string; answers: string[] } {
  let prompt = line.fr;
  const blanked = new Set<string>();
  const byLength = [...line.keywords].sort((a, b) => b.length - a.length);
  for (const keyword of byLength) {
    const re = new RegExp(
      `(^|[^${LETTER.slice(1, -1)}])(${escapeRegExp(keyword)})(?!${LETTER})`,
      "i",
    );
    if (re.test(prompt)) {
      prompt = prompt.replace(re, "$1____");
      blanked.add(keyword);
    }
  }
  return { prompt, answers: line.keywords.filter((k) => blanked.has(k)) };
}

/** Spoken contractions expanded so oral recall still matches the formal line. */
const ORAL_EXPANSIONS: Record<string, string[]> = {
  "j'suis": ["je", "suis"],
  chuis: ["je", "suis"],
  "ch'uis": ["je", "suis"],
  "j'sais": ["je", "sais"],
  "chais": ["je", "sais"],
  "j'vais": ["je", "vais"],
  "j'veux": ["je", "veux"],
  "j'peux": ["je", "peux"],
  "j'fais": ["je", "fais"],
  "t'es": ["tu", "es"],
  "t'as": ["tu", "as"],
  "y'a": ["il", "y", "a"],
  "j'vous": ["je", "vous"],
  "j'te": ["je", "te"],
};

/**
 * Default slot values — never scored (the learner's own name/number/city
 * must not decide recall). Slot token names are NOT filtered: "métier"
 * is a real word too, and a raw "{metier}" typed back is a harmless
 * extra token since the expected side is filled before scoring.
 */
const SLOT_WORDS = new Set(
  Object.values(SLOT_DEFAULTS).flatMap((v) => normalizeFr(v).split(" ")),
);

function tokens(text: string): string[] {
  return normalizeFr(text)
    .split(" ")
    .filter(Boolean)
    .flatMap((w) => ORAL_EXPANSIONS[w] ?? [w]);
}

/**
 * Score typed recall of a line, accent-insensitively.
 * Half the score is keyword coverage, half is overall word overlap with the
 * formal line (slot tokens/defaults excluded, oral contractions expanded).
 * `ok` at score >= 0.6. `missing` lists keywords not found in `typed`.
 */
export function checkRecall(
  line: ScriptLine,
  typed: string,
): { score: number; ok: boolean; missing: string[]; notes: string[] } {
  const typedTokens = tokens(typed).filter((w) => !SLOT_WORDS.has(w));
  const typedSet = new Set(typedTokens);
  const typedJoined = ` ${typedTokens.join(" ")} `;

  const missing = line.keywords.filter((keyword) => {
    const kw = tokens(keyword).join(" ");
    return !typedJoined.includes(` ${kw} `);
  });
  const keywordScore =
    line.keywords.length === 0 ? 1 : (line.keywords.length - missing.length) / line.keywords.length;

  const expected = [...new Set(tokens(fillSlots(line.fr, {})).filter((w) => !SLOT_WORDS.has(w)))];
  const hit = expected.filter((w) => typedSet.has(w)).length;
  const wordScore = expected.length === 0 ? 1 : hit / expected.length;

  const score = typedTokens.length === 0 ? 0 : 0.5 * keywordScore + 0.5 * wordScore;
  const ok = score >= 0.6;

  const notes: string[] = [];
  if (typedTokens.length === 0) {
    notes.push("Ma ktebti walou — 3awed 9ra l phrase w ktebha men rassek. / Nothing typed yet.");
  } else if (ok && missing.length === 0) {
    notes.push("Mzyan bzaf! L phrase kamla. / Great — you recalled the whole line.");
  } else if (ok) {
    notes.push("Mzyan, l ma3na wasel. / Good, the meaning is there.");
  } else {
    notes.push("9rib! 3awed 9ra les chunks w jarreb mera khra. / Close — re-read the chunks and try again.");
  }
  if (missing.length > 0 && typedTokens.length > 0) {
    notes.push(`Kelmat mohimmin na9sin: ${missing.join(", ")}. / Missing key words: ${missing.join(", ")}.`);
  }
  return { score, ok, missing, notes };
}

/** Deterministic Fisher–Yates shuffle (mulberry32). Input is not mutated. */
export function shuffleDeterministic<T>(arr: T[], seed: number): T[] {
  const out = [...arr];
  let state = seed >>> 0;
  const rng = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function scriptById(id: string): SpeakingScript | undefined {
  return speakingScripts.find((s) => s.id === id);
}
