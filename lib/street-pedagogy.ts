/**
 * Senior-pedagogy layer for street French: how people actually become
 * able to talk like natives, not just read phrases.
 * Noticing -> collocations -> pronunciation -> hearing-in-head ->
 * automatization -> pushed output -> interaction repair -> fluency,
 * with a weak-point diagnosis that prescribes the next training.
 * No audio: reading aloud, respelling, timers and typed recall.
 */
import { decodePhrase } from "./decoder";
import { withXp, type ProgressState } from "./storage";
import { allStreetPhrases, checkStreetTyped, type StreetPhrase } from "./street";
import { normalizeFr } from "./evaluate";
import { streetProductionMetrics } from "./street-method";
import {
  canDoMilestones, collocationFamilies, fluencyTopics, microReadings,
  minimalPairs, repairPhrases,
} from "../data/street-pedagogy";

export {
  canDoMilestones, collocationFamilies, fluencyTopics, microReadings,
  minimalPairs, repairPhrases,
};

export type PedagogyMode =
  | "noticing" | "families" | "pronunciation" | "dictation" | "ladder"
  | "retell" | "repair" | "fluency" | "micro" | "diagnosis";

export const MODE_LABEL: Record<PedagogyMode, { darija: string; en: string; fr: string; descDarija: string }> = {
  noticing: { darija: "لاحظ الفرق", en: "Notice the difference", fr: "Remarque la différence", descDarija: "شوف العبارة الآمنة وعبارة الشارع جنب بعضهم ولاحظ شنو تبدل" },
  families: { darija: "عائلات الكلمات", en: "Word families", fr: "Familles de mots", descDarija: "كلمة وحدة كتولد عبارات كثيرة كتستعمل كل نهار" },
  pronunciation: { darija: "النطق والإيقاع", en: "Pronunciation and rhythm", fr: "Prononciation et rythme", descDarija: "كيفاش كتقرا العبارة بصوت عالي بلا ما تغلط في الأصوات" },
  dictation: { darija: "سمع في راسك", en: "Hear it in your head", fr: "Entends-la dans ta tête", descDarija: "شوف النطق المكتوب وخمن الكلمات، بحال إلا سمعتيها" },
  ladder: { darija: "سلم السرعة", en: "Speed ladder", fr: "Échelle de vitesse", descDarija: "نفس العبارات بسرعة كتكبر، مخلطة القديمة والجديدة" },
  retell: { darija: "عاود بكلماتك", en: "Retell in your words", fr: "Raconte avec tes mots", descDarija: "عاود القصة ولا عطي رأيك، الهضرة ديالك نتا" },
  repair: { darija: "صلح المحادثة", en: "Repair the conversation", fr: "Répare la conversation", descDarija: "إلا ما فهمتيش، ما تسكتش: هاد العبارات كينقذوك" },
  fluency: { darija: "دقيقة هضرة", en: "One minute of talk", fr: "Une minute de parole", descDarija: "موضوع واحد ودقيقة كاملة ديال الهضرة بلا وقوف" },
  micro: { darija: "قراءة سريعة", en: "Quick reading", fr: "Lecture rapide", descDarija: "رسائل ولافتات وقوائم حقيقية من الشارع" },
  diagnosis: { darija: "تشخيصي ووصفتي", en: "My diagnosis and prescription", fr: "Mon diagnostic", descDarija: "فين ضعيف بالضبط وشنو خاصك تدرب عليه دابا" },
};

/* ---------------- progress ---------------- */

export function withSkillResult(
  state: ProgressState, skill: string, pct: number, xp = 0,
): ProgressState {
  const prev = state.streetSkillProgress?.[skill] ?? { best: 0, done: false, attempts: 0 };
  const next: ProgressState = {
    ...state,
    streetSkillProgress: {
      ...(state.streetSkillProgress ?? {}),
      [skill]: {
        best: Math.max(prev.best, Math.min(100, Math.max(0, Math.round(pct)))),
        done: prev.done || pct >= 70,
        attempts: prev.attempts + 1,
      },
    },
  };
  return xp > 0 && pct >= 50 ? withXp(next, xp) : next;
}

export function skillBest(state: ProgressState, skill: string): number {
  return state.streetSkillProgress?.[skill]?.best ?? 0;
}

/* ---------------- noticing ---------------- */

export interface NoticeItem {
  phrase: StreetPhrase;
  /** words that changed between safe and street forms */
  changedSafe: string[];
  changedStreet: string[];
  contractions: string[];
}

const CONTRACTION_RE = /\b(chuis|chais|t'as|y'a|j'sais|j'vais|t'es|j'ai|d'accord|qu'est|j'en|t'en|m'en|jusqu'|l'|d'|j'|t'|s'|n'|qu')/gi;

export function contractionsIn(fr: string): string[] {
  return [...new Set((fr.match(CONTRACTION_RE) ?? []).map((c) => c.toLowerCase()))];
}

function wordSet(fr: string): Set<string> {
  return new Set(normalizeFr(fr).split(" ").filter(Boolean));
}

export function noticeItem(phrase: StreetPhrase): NoticeItem {
  const safe = wordSet(phrase.safe);
  const street = wordSet(phrase.street);
  return {
    phrase,
    changedSafe: [...safe].filter((w) => !street.has(w)),
    changedStreet: [...street].filter((w) => !safe.has(w)),
    contractions: contractionsIn(phrase.street),
  };
}

export function noticingItems(count = 8, seed = 0): NoticeItem[] {
  const pool = allStreetPhrases.filter((p) =>
    normalizeFr(p.safe) !== normalizeFr(p.street) && p.street.length <= 60);
  const start = pool.length ? Math.abs(seed) % pool.length : 0;
  const rotated = [...pool.slice(start), ...pool.slice(0, start)];
  // prefer items with visible contractions first, keep deterministic order
  const withC = rotated.filter((p) => contractionsIn(p.street).length > 0);
  const rest = rotated.filter((p) => contractionsIn(p.street).length === 0);
  return [...withC, ...rest].slice(0, count).map(noticeItem);
}

/* ---------------- pronunciation / rhythm ---------------- */

export interface PronunciationGuide {
  fr: string;
  /** respelling per word, joined */
  respelling: string;
  ipa: string;
  /** rhythm chunks with slashes */
  rhythm: string;
  liaisons: { after: string; sound: string; kind: string }[];
  elisions: string[];
}

export function pronunciationGuide(fr: string): PronunciationGuide {
  const decoded = decodePhrase(fr);
  const respelling = decoded.words.map((w) => w.decode.respelling).filter(Boolean).join(" ");
  const ipa = decoded.words.map((w) => w.decode.ipa).filter(Boolean).join(" ");
  const rhythm = decoded.breathGroups.length
    ? decoded.breathGroups.join(" / ")
    : fr;
  const liaisons = decoded.words
    .filter((w) => w.liaisonAfter)
    .map((w) => ({ after: w.raw, sound: w.liaisonAfter!.sound, kind: w.liaisonAfter!.kind }));
  const elisions = [...new Set((fr.match(/\b\w+['’]\w+/g) ?? []))];
  return { fr, respelling, ipa, rhythm, liaisons, elisions };
}

/* ---------------- hearing-in-head: gap fill + dictation ---------------- */

export interface GapItem {
  phrase: StreetPhrase;
  /** street form with one chunk blanked */
  gapped: string;
  missing: string;
  answers: string[];
}

export function gapItems(count = 8, seed = 0): GapItem[] {
  const pool = allStreetPhrases.filter((p) => {
    const words = p.street.replace(/[.!?…]+$/g, "").split(/\s+/);
    return p.register !== "understand" && words.length >= 3 && words.length <= 9;
  });
  const start = pool.length ? Math.abs(seed * 7) % pool.length : 0;
  const rotated = [...pool.slice(start), ...pool.slice(0, start)];
  return rotated.slice(0, count).map((phrase, i) => {
    const clean = phrase.street.replace(/[.!?…]+$/g, "");
    const words = clean.split(/\s+/);
    const candidates = words
      .map((w, j) => ({ w: w.replace(/^[«"'(]+|[.,!?;:"')]+$/g, ""), j }))
      .filter(({ w, j }) => j > 0 && /[A-Za-zÀ-ÿ]{2,}/.test(w));
    const pick = candidates[i % Math.max(1, candidates.length)] ?? { w: words[1] ?? "", j: 1 };
    const idx = pick.j;
    const missing = pick.w;
    const gapped = words.map((w, j) => (j === idx ? "____" : w)).join(" ");
    return { phrase, gapped, missing, answers: [missing] };
  });
}

export function checkGap(input: string, item: GapItem) {
  return checkStreetTyped(input, item.answers);
}

/* ---------------- automatization: timed ladder + interleaving ---------------- */

export interface LadderRound {
  seconds: number;
  phrases: StreetPhrase[];
}

/** Same set, shrinking time: 20s -> 14s -> 9s -> 6s per phrase batch. */
export function ladderRounds(state: ProgressState, seed = 0): LadderRound[] {
  const items = interleavedReview(state, 6, seed);
  return [20, 14, 9, 6].map((seconds) => ({ seconds, phrases: items }));
}

/**
 * Interleaved review: mix phrases already in production (old) with
 * unseen ones (new), weakest stage first — never blocked by category.
 */
export function interleavedReview(
  state: ProgressState, count = 8, seed = 0,
): StreetPhrase[] {
  const sayable = allStreetPhrases.filter((p) => p.register !== "understand" && p.street.length <= 55);
  const stage = (p: StreetPhrase) => state.streetPhraseStage?.[p.id] ?? 0;
  const seen = sayable.filter((p) => stage(p) > 0 || (state.streetSeen ?? []).includes(p.id));
  const fresh = sayable.filter((p) => !seen.includes(p));
  const start = fresh.length ? Math.abs(seed * 13) % fresh.length : 0;
  const freshRotated = [...fresh.slice(start), ...fresh.slice(0, start)];
  const seenSorted = [...seen].sort((a, b) => stage(a) - stage(b));
  const out: StreetPhrase[] = [];
  let i = 0;
  while (out.length < count && (i < seenSorted.length || i < freshRotated.length)) {
    if (i < seenSorted.length && out.length < count) out.push(seenSorted[i]);
    if (i < freshRotated.length && out.length < count) out.push(freshRotated[i]);
    i += 1;
  }
  return out;
}

/* ---------------- pushed output: retell / opinion ---------------- */

export interface RetellCheck {
  hits: string[];
  missing: string[];
  pct: number;
  longEnough: boolean;
}

export function checkRetell(input: string, keywordsFr: string[]): RetellCheck {
  const got = new Set(normalizeFr(input).split(" ").filter(Boolean));
  const hits = keywordsFr.filter((k) =>
    normalizeFr(k).split(" ").every((w) => got.has(w)));
  const missing = keywordsFr.filter((k) => !hits.includes(k));
  const words = input.trim().split(/\s+/).filter(Boolean).length;
  return {
    hits, missing,
    pct: keywordsFr.length ? Math.round((hits.length / keywordsFr.length) * 100) : 0,
    longEnough: words >= 25,
  };
}

/* ---------------- diagnosis + prescription ---------------- */

export type SkillKey = "register" | "contractions" | "vocab" | "speed" | "interaction" | "fluency";

export const SKILL_LABEL: Record<SkillKey, { darija: string; en: string; mode: PedagogyMode }> = {
  register: { darija: "المقام", en: "Register", mode: "noticing" },
  contractions: { darija: "الاختصارات والنطق", en: "Contractions and pronunciation", mode: "pronunciation" },
  vocab: { darija: "العبارات والكلمات", en: "Phrases and words", mode: "families" },
  speed: { darija: "السرعة", en: "Speed", mode: "ladder" },
  interaction: { darija: "التفاعل والتصليح", en: "Interaction and repair", mode: "repair" },
  fluency: { darija: "الطلاقة", en: "Fluency", mode: "fluency" },
};

export interface Diagnosis {
  scores: Record<SkillKey, number>;
  weakest: SkillKey;
  prescriptionMode: PedagogyMode;
  prescriptionDarija: string;
  canDo: { id: string; titleDarija: string; descDarija: string; done: boolean; current: number; target: number }[];
}

function pctOf(n: number, target: number): number {
  return Math.min(100, Math.round((n / Math.max(1, target)) * 100));
}

export function diagnose(state: ProgressState): Diagnosis {
  const metrics = streetProductionMetrics(state);
  const seen = (state.streetSeen ?? []).length;
  const sims = Object.values(state.streetSimProgress ?? {});
  const simBest = sims.length ? Math.max(...sims.map((s) => s.best)) : 0;
  const scores: Record<SkillKey, number> = {
    register: Math.max(skillBest(state, "noticing"), skillBest(state, "right-level")),
    contractions: Math.max(skillBest(state, "pronunciation"), skillBest(state, "dictation")),
    vocab: Math.max(pctOf(seen, 120), skillBest(state, "families")),
    speed: Math.max(pctOf(metrics.producible, 40), skillBest(state, "ladder")),
    interaction: Math.max(simBest, skillBest(state, "repair")),
    fluency: Math.max(skillBest(state, "fluency"), skillBest(state, "retell")),
  };
  const weakest = (Object.keys(scores) as SkillKey[])
    .sort((a, b) => scores[a] - scores[b])[0];
  const mode = SKILL_LABEL[weakest].mode;
  const currentFor = (skill: SkillKey): number => {
    switch (skill) {
      case "vocab": return seen;
      case "speed": return metrics.producible;
      case "fluency": return metrics.usedOutside;
      case "interaction": return sims.filter((s) => s.done).length;
      default: return scores[skill];
    }
  };
  return {
    scores,
    weakest,
    prescriptionMode: mode,
    prescriptionDarija: `أضعف حاجة عندك دابا هي ${SKILL_LABEL[weakest].darija}. تدرب عليها اليوم في «${MODE_LABEL[mode].darija}»`,
    canDo: canDoMilestones.map((m) => {
      const current = currentFor(m.skill as SkillKey);
      return {
        id: m.id, titleDarija: m.titleDarija, descDarija: m.descDarija,
        done: current >= m.target, current: Math.min(current, m.target), target: m.target,
      };
    }),
  };
}

export function pedagogyStats() {
  return {
    families: collocationFamilies.length,
    familyItems: collocationFamilies.reduce((n, f) => n + f.items.length, 0),
    repair: repairPhrases.length,
    fluencyTopics: fluencyTopics.length,
    microReadings: microReadings.length,
    minimalPairs: minimalPairs.length,
    canDo: canDoMilestones.length,
  };
}
