/**
 * فرنسية الشارع والعبارات — street French engine.
 * Authored street phrases (data/street.ts) merged with the existing oral
 * entries + ready chunks, deduped by normalized street form. Every phrase
 * carries a safe version, a street version and a register level:
 * safe (آمن — say anywhere) / street (شارع — friends & peers) /
 * understand (فهم غير — recognize only, never to a boss or stranger).
 */
import { chunks, oralEntries, type ChunkGroup, type OralSection } from "../data/oral";
import {
  streetCategories, streetDialogues, streetPhrases, streetStories,
  type StreetCategoryId, type StreetDialogue, type StreetPhrase, type StreetRegister, type StreetStory,
} from "../data/street";
import { normalizeFr, shuffle } from "./evaluate";
import { enroll } from "./guided";
import { dayKey, withXp, type ProgressState } from "./storage";

export { streetCategories, streetDialogues, streetStories };
export type { StreetCategoryId, StreetDialogue, StreetPhrase, StreetRegister, StreetStory };

export const REGISTER_LABEL: Record<StreetRegister, { darija: string; en: string; fr: string }> = {
  safe: { darija: "آمن", en: "Safe", fr: "Sûr" },
  street: { darija: "شارع", en: "Street", fr: "Rue" },
  understand: { darija: "فهم غير", en: "Understand only", fr: "Comprendre seulement" },
};

const ORAL_CATEGORY: Record<OralSection, StreetCategoryId> = {
  contractions: "contractions",
  fillers: "reactions",
  reactions: "reactions",
  accord: "friends",
  argot: "slang-verlan",
  verlan: "slang-verlan",
  expressions: "friends",
  connecteurs: "reactions",
  quantite: "shops-money",
  temps: "street-transport",
};

const CHUNK_CATEGORY: Record<string, StreetCategoryId> = {
  salutations: "friends", presentation: "friends", demander: "street-transport",
  accepter: "friends", refuser: "conflict", excuses: "conflict", clarifier: "reactions",
  politesse: "street-transport", quotidien: "friends", telephone: "phone-messages",
  travail: "work", entretien: "work", banque: "shops-money", logement: "street-transport",
  transport: "street-transport", courses: "shops-money", restaurant: "shops-money",
  sante: "street-transport", urgence: "conflict", "rendez-vous": "phone-messages",
  remercier: "friends", amis: "friends", sentiments: "friends", opinions: "friends",
  raconter: "friends", association: "street-transport",
};

function registerOf(r: string): StreetRegister {
  return r === "attention" ? "understand" : r === "amis" ? "street" : "safe";
}

/** Existing oral entries + chunks, reshaped as street phrases. */
export function legacyStreetPhrases(): StreetPhrase[] {
  const fromOral: StreetPhrase[] = oralEntries.map((e) => ({
    id: `oral:${e.id}`,
    category: ORAL_CATEGORY[e.section],
    safe: e.written,
    street: e.oral,
    register: registerOf(e.register),
    meaningDarija: e.darija,
    meaningEn: e.english,
    whenDarija: e.noteDarija,
    whenEn: e.noteEn,
    example: e.example,
    level: (e.level === "B2" ? "B1" : e.level) ?? "A1",
  }));
  const fromChunks: StreetPhrase[] = chunks.map((c) => ({
    id: `chunk:${c.id}`,
    category: CHUNK_CATEGORY[c.group as ChunkGroup] ?? "friends",
    safe: c.fr,
    street: c.fr,
    register: "safe",
    meaningDarija: c.darija,
    meaningEn: c.english,
    whenDarija: c.whenDarija,
    whenEn: c.whenEn,
    example: c.fr,
    level: (c.level === "B2" ? "B1" : c.level) ?? "A1",
  }));
  return [...fromOral, ...fromChunks];
}

/** All phrases: authored first, legacy merged in, deduped by street form. */
export const allStreetPhrases: StreetPhrase[] = (() => {
  const seen = new Set<string>();
  const out: StreetPhrase[] = [];
  for (const p of [...streetPhrases, ...legacyStreetPhrases()]) {
    const key = normalizeFr(p.street);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(p);
  }
  return out;
})();

export function phrasesByCategory(category: StreetCategoryId): StreetPhrase[] {
  return allStreetPhrases.filter((p) => p.category === category);
}

export function filterStreetPhrases(opts: {
  category?: StreetCategoryId | "all";
  register?: StreetRegister | "all";
  query?: string;
}): StreetPhrase[] {
  const q = normalizeFr(opts.query ?? "");
  const raw = (opts.query ?? "").trim();
  return allStreetPhrases.filter((p) =>
    (!opts.category || opts.category === "all" || p.category === opts.category) &&
    (!opts.register || opts.register === "all" || p.register === opts.register) &&
    (!raw || normalizeFr(`${p.safe} ${p.street} ${p.meaningEn} ${p.example}`).includes(q) ||
      p.meaningDarija.includes(raw) || p.whenDarija.includes(raw)));
}

export function streetStats() {
  const byCategory = Object.fromEntries(
    streetCategories.map((c) => [c.id, phrasesByCategory(c.id).length]),
  ) as Record<StreetCategoryId, number>;
  const byRegister = { safe: 0, street: 0, understand: 0 } as Record<StreetRegister, number>;
  for (const p of allStreetPhrases) byRegister[p.register] += 1;
  return {
    total: allStreetPhrases.length,
    authored: streetPhrases.length,
    dialogues: streetDialogues.length,
    stories: streetStories.length,
    byCategory,
    byRegister,
  };
}

/* ---------------- progress / mastery ---------------- */

export function categoryMastery(state: ProgressState, category: StreetCategoryId) {
  const phrases = phrasesByCategory(category);
  const seenIds = new Set(state.streetSeen ?? []);
  const seen = phrases.filter((p) => seenIds.has(p.id)).length;
  const best = state.streetProgress?.[category]?.best ?? 0;
  const pct = phrases.length ? Math.round((seen / phrases.length) * 100) : 0;
  return { seen, total: phrases.length, pct, best, done: state.streetProgress?.[category]?.done ?? false };
}

export function streetPhraseSrsId(phraseId: string): string {
  return `street:${phraseId}`;
}

/** Mark a phrase known: seen list + unified SRS enrollment. */
export function withStreetPhraseKnown(state: ProgressState, phrase: StreetPhrase, now = Date.now()): ProgressState {
  const seen = state.streetSeen ?? [];
  const next: ProgressState = seen.includes(phrase.id)
    ? state
    : { ...state, streetSeen: [...seen, phrase.id].slice(-2000) };
  return enroll(next, [{
    id: streetPhraseSrsId(phrase.id),
    kind: "phrase",
    front: phrase.street,
    back: phrase.meaningEn || phrase.meaningDarija, backDarija: phrase.meaningDarija,
    example: phrase.example,
    source: "فرنسية الشارع والعبارات",
  }], now);
}

function withBest(
  record: Record<string, { best: number; done: boolean; attempts: number }> | undefined,
  id: string,
  pct: number,
) {
  const prev = record?.[id] ?? { best: 0, done: false, attempts: 0 };
  const best = Math.max(prev.best, Math.min(100, Math.max(0, Math.round(pct))));
  return { ...(record ?? {}), [id]: { best, done: prev.done || best >= 60, attempts: prev.attempts + 1 } };
}

export function withStreetResult(state: ProgressState, category: StreetCategoryId, pct: number, xp = 0): ProgressState {
  const next: ProgressState = {
    ...state,
    streetProgress: withBest(state.streetProgress, category, pct),
    sessionsDone: state.sessionsDone + 1,
  };
  return xp > 0 ? withXp(next, xp) : next;
}

export function withStreetStoryResult(state: ProgressState, storyId: string, pct: number, xp = 0): ProgressState {
  const next: ProgressState = {
    ...state,
    streetStoriesProgress: withBest(state.streetStoriesProgress, storyId, pct),
    sessionsDone: state.sessionsDone + 1,
  };
  return xp > 0 ? withXp(next, xp) : next;
}

/* ---------------- daily street mission ---------------- */

export interface StreetMission {
  phrase: StreetPhrase;
  missionDarija: string;
  missionEn: string;
}

const MISSION_TEMPLATES: { darija: string; en: string }[] = [
  { darija: "قول هاد العبارة اليوم لشي واحد في الحقيقة، من بعد رجع وعلم عليها", en: "Say this phrase to a real person today, then come back and mark it" },
  { darija: "استعمل هاد العبارة اليوم في الزنقة ولا في الخدمة، بلا خوف", en: "Use this phrase today in the street or at work, no fear" },
  { darija: "قولها بصوت عالي ثلاثة مرات، من بعد جربها مع شي واحد", en: "Say it aloud three times, then try it with someone" },
  { darija: "صيفط هاد العبارة في رسالة لصاحبك اليوم", en: "Send this phrase in a message to a friend today" },
];

function hashDay(day: string): number {
  let h = 0;
  for (const ch of day) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h;
}

/** One sayable (never understand-only) phrase to use outside today. */
export function streetMissionForDay(day: string = dayKey(new Date())): StreetMission {
  const pool = allStreetPhrases.filter((p) => p.register !== "understand" && p.level !== "B1");
  const h = hashDay(day);
  const phrase = pool[h % pool.length];
  const t = MISSION_TEMPLATES[h % MISSION_TEMPLATES.length];
  return { phrase, missionDarija: t.darija, missionEn: t.en };
}

export function withStreetMissionDone(state: ProgressState, day: string = dayKey(new Date())): ProgressState {
  if (state.streetMissionDone?.[day]) return state;
  const mission = streetMissionForDay(day);
  const next = withStreetPhraseKnown(
    { ...state, streetMissionDone: { ...(state.streetMissionDone ?? {}), [day]: mission.phrase.id } },
    mission.phrase,
  );
  return withXp(next, 15, day);
}

/* ---------------- training games (pure) ---------------- */

export type Audience = "boss" | "friend" | "stranger";
export const AUDIENCE_LABEL: Record<Audience, { darija: string; en: string }> = {
  boss: { darija: "المدير ولا المسؤول", en: "Your boss" },
  friend: { darija: "صاحبك", en: "Your friend" },
  stranger: { darija: "واحد ما كتعرفوش", en: "A stranger" },
};

export interface RightLevelQuestion {
  phrase: StreetPhrase;
  audience: Audience;
  options: string[];
  answer: string;
  whyDarija: string;
  whyEn: string;
}

/**
 * Pick the right level: boss/stranger -> safe version, friend -> street
 * version. Distractor is a different phrase's street form.
 */
export function rightLevelQuestions(
  count = 8,
  rng: () => number = Math.random,
  category?: StreetCategoryId,
): RightLevelQuestion[] {
  const pool = allStreetPhrases.filter((p) =>
    p.register === "street" &&
    normalizeFr(p.safe) !== normalizeFr(p.street) &&
    (!category || p.category === category));
  const picked = shuffle([...pool], rng).slice(0, count);
  const audiences: Audience[] = ["boss", "friend", "stranger"];
  return picked.map((phrase, i) => {
    const audience = audiences[Math.floor(rng() * audiences.length)] ?? audiences[i % 3];
    const answer = audience === "friend" ? phrase.street : phrase.safe;
    const others = shuffle(pool.filter((p) => p.id !== phrase.id), rng);
    const distractor = others[0]?.street ?? phrase.safe;
    const options = shuffle([...new Set([phrase.safe, phrase.street, distractor])], rng);
    return {
      phrase,
      audience,
      options,
      answer,
      whyDarija: audience === "friend"
        ? "مع صاحبك، صيغة الشارع طبيعية وقريبة"
        : "مع المسؤول ولا واحد ما كتعرفوش، الصيغة الآمنة هي الصحيحة",
      whyEn: audience === "friend"
        ? "With a friend, the street version sounds natural and close."
        : "With a boss or a stranger, the safe version is the right one.",
    };
  });
}

export interface FastRecallItem {
  phrase: StreetPhrase;
  promptDarija: string;
  promptEn: string;
  /** accepted answers: street version, safe version too */
  answers: string[];
}

export function fastRecallItems(
  count = 8,
  rng: () => number = Math.random,
  category?: StreetCategoryId,
): FastRecallItem[] {
  const pool = allStreetPhrases.filter((p) =>
    p.register !== "understand" && (!category || p.category === category));
  return shuffle([...pool], rng).slice(0, count).map((phrase) => ({
    phrase,
    promptDarija: phrase.meaningDarija,
    promptEn: phrase.meaningEn,
    answers: [...new Set([phrase.street, phrase.safe])],
  }));
}

/** Typed recall check: accents/case/punctuation forgiving, partial credit. */
export function checkStreetTyped(input: string, answers: string[]): { correct: boolean; close: boolean } {
  const got = normalizeFr(input);
  if (!got) return { correct: false, close: false };
  const wants = answers.map((a) => normalizeFr(a));
  if (wants.includes(got)) return { correct: true, close: true };
  const gotWords = new Set(got.split(" ").filter(Boolean));
  const close = wants.some((w) => {
    const words = w.split(" ").filter(Boolean);
    if (!words.length) return false;
    const hit = words.filter((x) => gotWords.has(x)).length;
    return hit / words.length >= 0.6;
  });
  return { correct: false, close };
}

/** Roleplay: the user's lines of a dialogue, in order, with help chunks. */
export function roleplayLines(dialogue: StreetDialogue) {
  return dialogue.lines
    .map((line, index) => ({ line, index }))
    .filter(({ line }) => line.speaker === "user")
    .map(({ line, index }) => ({
      index,
      expected: line.fr,
      chunks: line.fr.replace(/[.!?…]+$/g, "").split(/\s+/).filter(Boolean),
      noteDarija: line.noteDarija ?? "",
    }));
}

export function dialogueById(id: string): StreetDialogue | undefined {
  return streetDialogues.find((d) => d.id === id);
}

export function storyById(id: string): StreetStory | undefined {
  return streetStories.find((s) => s.id === id);
}
