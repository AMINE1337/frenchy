/**
 * Street speaking method: produce, don't just read.
 * Daily 10-minute flow: read aloud fast chunks -> substitution drills ->
 * answer in 5 seconds aloud then type -> real situation -> mistakes return
 * through SRS tomorrow / next week. Phrases climb production stages:
 * 0 understand, 1 say it in training, 2 say it fast unseen, 3 use it outside.
 * The measure is phrases producible unseen + fast situations answered,
 * never how many phrases were merely read.
 */
import { situationSimulations, type SituationSimulation } from "../data/street-features";
import { streetBookChapters, type BookChapter } from "../data/street-book";
import { enroll } from "./guided";
import { dayKey, withXp, type ProgressState } from "./storage";
import { allStreetPhrases, checkStreetTyped, streetPhraseSrsId, type StreetPhrase } from "./street";

export { streetBookChapters };
export type { BookChapter };

export const STAGE_LABEL = [
  { darija: "كنفهمها", en: "I understand it", fr: "Je la comprends" },
  { darija: "كنقولها في التدريب", en: "I say it in training", fr: "Je la dis en entraînement" },
  { darija: "كنقولها بسرعة بلا ما نشوفها", en: "I say it fast, unseen", fr: "Je la dis vite, sans la voir" },
  { darija: "استعملتها برا", en: "I used it outside", fr: "Je l'ai utilisée dehors" },
] as const;

export function phraseStage(state: ProgressState, phraseId: string): number {
  return Math.min(3, Math.max(0, state.streetPhraseStage?.[phraseId] ?? 0));
}

export function withPhraseStage(state: ProgressState, phraseId: string, stage: number): ProgressState {
  const next = Math.min(3, Math.max(phraseStage(state, phraseId), stage));
  if (next === phraseStage(state, phraseId) && state.streetPhraseStage?.[phraseId] !== undefined) return state;
  return { ...state, streetPhraseStage: { ...(state.streetPhraseStage ?? {}), [phraseId]: next } };
}

/** Real measure: producible unseen (stage>=2) + fast situations answered. */
export function streetProductionMetrics(state: ProgressState) {
  const stages = Object.values(state.streetPhraseStage ?? {});
  const producible = stages.filter((s) => s >= 2).length;
  const usedOutside = stages.filter((s) => s >= 3).length;
  const inTraining = stages.filter((s) => s >= 1).length;
  const sessions = Object.values(state.streetSessionDone ?? {});
  const fastSituations = sessions.reduce((n, s) => n + (s.fast ?? 0), 0);
  return { producible, usedOutside, inTraining, fastSituations, sessionsDone: sessions.length };
}

/* ---------------- substitution drills ---------------- */

export interface SubstitutionFrame {
  id: string;
  /** French frame with one {slot} */
  frameFr: string;
  meaningDarija: string;
  meaningEn: string;
  slots: { fr: string; darija: string; en: string }[];
}

/** Same sentence, change one word, until it comes out by itself. */
export const substitutionFrames: SubstitutionFrame[] = [
  { id: "sub-creve", frameFr: "Je suis crevé, j'ai besoin de {slot}.", meaningDarija: "أنا عييت بزاف، خاصني شي حاجة", meaningEn: "I am exhausted, I need something",
    slots: [{ fr: "dormir", darija: "نعس", en: "sleep" }, { fr: "un café", darija: "قهوة", en: "a coffee" }, { fr: "une pause", darija: "استراحة", en: "a break" }, { fr: "m'asseoir", darija: "نجلس", en: "to sit down" }] },
  { id: "sub-ca-marche", frameFr: "Ça marche pour {slot} ?", meaningDarija: "واش هاد الشي خدام ليك في هاد الوقت", meaningEn: "Does that work for you at that time?",
    slots: [{ fr: "demain", darija: "غدا", en: "tomorrow" }, { fr: "ce soir", darija: "هاد الليلة", en: "tonight" }, { fr: "samedi", darija: "السبت", en: "Saturday" }, { fr: "lundi matin", darija: "الاثنين في الصباح", en: "Monday morning" }] },
  { id: "sub-jai-pas", frameFr: "J'ai pas {slot} sur moi.", meaningDarija: "ما عنديش هاد الشي معايا دابا", meaningEn: "I do not have that on me",
    slots: [{ fr: "de monnaie", darija: "الصرف", en: "change" }, { fr: "mon passe", darija: "بطاقة النقل", en: "my travel pass" }, { fr: "les clés", darija: "المفاتيح", en: "the keys" }, { fr: "de chargeur", darija: "الشاحن", en: "a charger" }] },
  { id: "sub-tu-peux", frameFr: "Tu peux me passer {slot} ?", meaningDarija: "تقدر تعطيني هاد الشي", meaningEn: "Can you pass me that?",
    slots: [{ fr: "le sel", darija: "الملحة", en: "the salt" }, { fr: "une assiette", darija: "طبق", en: "a plate" }, { fr: "ton téléphone", darija: "الهاتف ديالك", en: "your phone" }, { fr: "un sac", darija: "كيس", en: "a bag" }] },
  { id: "sub-ca-depend", frameFr: "Ça dépend de {slot}.", meaningDarija: "هاد الشي على حساب شي حاجة أخرى", meaningEn: "It depends on something",
    slots: [{ fr: "l'heure", darija: "الوقت", en: "the time" }, { fr: "mon travail", darija: "الخدمة ديالي", en: "my work" }, { fr: "la météo", darija: "الطقس", en: "the weather" }, { fr: "toi", darija: "نتا", en: "you" }] },
  { id: "sub-je-vais", frameFr: "Je vais {slot}, tu viens ?", meaningDarija: "غادي نمشي لشي بلاصة، واش تجي معايا", meaningEn: "I am going somewhere, are you coming?",
    slots: [{ fr: "au marché", darija: "للسوق", en: "to the market" }, { fr: "prendre un café", darija: "نشرب قهوة", en: "for a coffee" }, { fr: "à la gare", darija: "للمحطة", en: "to the station" }, { fr: "chez Karim", darija: "عند كريم", en: "to Karim's place" }] },
  { id: "sub-cest-trop", frameFr: "C'est trop {slot} pour moi.", meaningDarija: "هاد الشي زايد عليا بزاف", meaningEn: "That is too much for me",
    slots: [{ fr: "cher", darija: "غالي", en: "expensive" }, { fr: "loin", darija: "بعيد", en: "far" }, { fr: "tôt", darija: "بكري", en: "early" }, { fr: "compliqué", darija: "معقد", en: "complicated" }] },
  { id: "sub-on-se", frameFr: "On se voit {slot} ?", meaningDarija: "واش نتلاقاو في هاد الوقت", meaningEn: "Shall we meet then?",
    slots: [{ fr: "demain", darija: "غدا", en: "tomorrow" }, { fr: "après le travail", darija: "من بعد الخدمة", en: "after work" }, { fr: "ce week-end", darija: "هاد نهاية الأسبوع", en: "this weekend" }, { fr: "à midi", darija: "في الظهر", en: "at noon" }] },
  { id: "sub-je-cherche", frameFr: "Je cherche {slot}, vous savez où c'est ?", meaningDarija: "كنقلب على بلاصة، واش عارف فين هي", meaningEn: "I am looking for a place, do you know where it is?",
    slots: [{ fr: "la gare", darija: "المحطة", en: "the station" }, { fr: "une pharmacie", darija: "صيدلية", en: "a pharmacy" }, { fr: "la mairie", darija: "البلدية", en: "the town hall" }, { fr: "un café ouvert", darija: "مقهى محلول", en: "an open café" }] },
  { id: "sub-ca-me", frameFr: "Ça me dit bien, {slot}.", meaningDarija: "هاد الفكرة عجباتني، وكنزيد سبب", meaningEn: "That sounds good to me, with a reason",
    slots: [{ fr: "j'ai faim", darija: "أنا جيعان", en: "I am hungry" }, { fr: "il fait beau", darija: "الجو زوين", en: "the weather is nice" }, { fr: "j'ai le temps", darija: "عندي الوقت", en: "I have time" }, { fr: "ça fait longtemps", darija: "شحال هادي ما درناها", en: "it has been a while" }] },
  { id: "sub-attends", frameFr: "Attends, je {slot} et j'arrive.", meaningDarija: "تسنى شوية، غادي نسالي شي حاجة ونجي", meaningEn: "Wait, I will finish something and come",
    slots: [{ fr: "finis ça", darija: "نسالي هاد الشي", en: "finish this" }, { fr: "prends mon sac", darija: "نهز الكيس ديالي", en: "grab my bag" }, { fr: "paie", darija: "نخلص", en: "pay" }, { fr: "ferme la porte", darija: "نسد الباب", en: "close the door" }] },
  { id: "sub-chez-moi", frameFr: "Chez moi, on dit {slot}.", meaningDarija: "عندنا في البلاد كنقولو هاد الكلمة", meaningEn: "Back home, we say this word",
    slots: [{ fr: "sahbi pour un ami", darija: "صاحبي للصديق", en: "sahbi for a friend" }, { fr: "bslama pour au revoir", darija: "بالسلامة للوداع", en: "bslama for goodbye" }, { fr: "choukran pour merci", darija: "شكرا", en: "choukran for thanks" }, { fr: "yallah pour on y va", darija: "يالاه باش نمشيو", en: "yallah for let us go" }] },
];

export interface SubstitutionDrill {
  frame: SubstitutionFrame;
  slotIndex: number;
  /** sentence with the slot shown in Darija/English: say the full French */
  promptDarija: string;
  promptEn: string;
  answerFr: string;
  /** previous full sentence, shown first so only one word changes */
  previousFr: string;
}

export function substitutionDrills(frame: SubstitutionFrame): SubstitutionDrill[] {
  return frame.slots.map((slot, i) => ({
    frame,
    slotIndex: i,
    promptDarija: slot.darija,
    promptEn: slot.en,
    answerFr: frame.frameFr.replace("{slot}", slot.fr),
    previousFr: frame.frameFr.replace("{slot}", frame.slots[Math.max(0, i - 1)].fr),
  }));
}

/* ---------------- daily session plan ---------------- */

export interface StreetSessionPlan {
  day: string;
  /** read aloud fast, chunk by chunk */
  readAloud: StreetPhrase[];
  frames: SubstitutionFrame[];
  /** answer in 5 seconds: meaning shown, phrase hidden */
  fast: StreetPhrase[];
  simulation: SituationSimulation;
  minutes: number;
}

function hash(s: string): number {
  let h = 0;
  for (const ch of s) h = (h * 33 + ch.charCodeAt(0)) >>> 0;
  return h;
}

/** Deterministic daily plan: weakest-stage phrases first, then the day rotation. */
export function streetSessionForDay(state: ProgressState, day: string = dayKey(new Date())): StreetSessionPlan {
  const sayable = allStreetPhrases.filter((p) => p.register !== "understand" && p.level !== "B1");
  const h = hash(day);
  const byStage = [...sayable].sort((a, b) =>
    phraseStage(state, a.id) - phraseStage(state, b.id) || hash(day + a.id) - hash(day + b.id));
  const readAloud = byStage.slice(0, 6);
  const fast = byStage.slice(6, 12).length === 6 ? byStage.slice(6, 12) : byStage.slice(0, 6);
  const frames = [0, 1].map((i) => substitutionFrames[(h + i * 5) % substitutionFrames.length]);
  const simulation = situationSimulations[h % situationSimulations.length];
  return { day, readAloud, frames, fast, simulation, minutes: 10 };
}

/** Split a phrase into speakable chunks for fast read-aloud. */
export function speakChunks(fr: string): string[] {
  const words = fr.replace(/\s+/g, " ").trim().split(" ");
  const chunks: string[] = [];
  for (let i = 0; i < words.length; i += 3) chunks.push(words.slice(i, i + 3).join(" "));
  return chunks.length ? chunks : [fr];
}

/* ---------------- mistakes return + session result ---------------- */

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * A mistake enrolls the phrase in SRS and pulls it back tomorrow;
 * a second mistake pushes the return to next week with a lapse recorded.
 */
export function withStreetMistake(state: ProgressState, phrase: StreetPhrase, now = Date.now()): ProgressState {
  const enrolled = enroll(state, [{
    id: streetPhraseSrsId(phrase.id), kind: "phrase", front: phrase.street,
    back: phrase.meaningEn || phrase.meaningDarija, backDarija: phrase.meaningDarija,
    example: phrase.example, source: "فرنسية الشارع والعبارات",
  }], now);
  const id = streetPhraseSrsId(phrase.id);
  const entry = enrolled.srs[id];
  if (!entry) return enrolled;
  const lapses = (entry.lapses ?? 0) + 1;
  return {
    ...enrolled,
    srs: {
      ...enrolled.srs,
      [id]: { ...entry, lapses, box: 0, dueAt: now + (lapses >= 2 ? 7 * DAY_MS : DAY_MS) },
    },
  };
}

export function withStreetSessionDone(
  state: ProgressState,
  day: string,
  result: { score: number; total: number; fast: number },
): ProgressState {
  const prev = state.streetSessionDone?.[day];
  const best = prev && prev.score >= result.score ? prev : result;
  const next: ProgressState = {
    ...state,
    streetSessionDone: { ...(state.streetSessionDone ?? {}), [day]: best },
    sessionsDone: state.sessionsDone + 1,
  };
  return prev ? next : withXp(next, 30, day);
}

export function checkFastAnswer(input: string, phrase: StreetPhrase) {
  return checkStreetTyped(input, [phrase.street, phrase.safe]);
}

/* ---------------- the book ---------------- */

export function bookWordCount(chapter: BookChapter): number {
  return chapter.paragraphs.reduce((n, p) => n + p.fr.split(/\s+/).filter(Boolean).length, 0);
}

export function bookStats() {
  const words = streetBookChapters.reduce((n, c) => n + bookWordCount(c), 0);
  return {
    chapters: streetBookChapters.length,
    words,
    paragraphs: streetBookChapters.reduce((n, c) => n + c.paragraphs.length, 0),
    minutes: Math.max(1, Math.round(words / 130)),
  };
}

export function chapterMinutes(chapter: BookChapter): number {
  return Math.max(1, Math.round(bookWordCount(chapter) / 130));
}

export function bookProgressPct(state: ProgressState): number {
  if (!streetBookChapters.length) return 0;
  let read = 0;
  let total = 0;
  for (const c of streetBookChapters) {
    total += c.paragraphs.length;
    const p = state.streetBookProgress?.[c.id];
    read += p?.done ? c.paragraphs.length : Math.min(c.paragraphs.length, p?.paragraph ?? 0);
  }
  return total ? Math.round((read / total) * 100) : 0;
}

/** Exact-paragraph bookmark + progress, never moving backwards. */
export function withBookParagraph(state: ProgressState, chapterId: string, paragraph: number): ProgressState {
  const chapter = streetBookChapters.find((c) => c.id === chapterId);
  const max = chapter ? chapter.paragraphs.length - 1 : paragraph;
  const at = Math.min(Math.max(0, paragraph), Math.max(0, max));
  const prev = state.streetBookProgress?.[chapterId] ?? { paragraph: 0, done: false, best: 0 };
  const pct = chapter && chapter.paragraphs.length
    ? Math.round(((at + 1) / chapter.paragraphs.length) * 100) : prev.best;
  return {
    ...state,
    streetBookBookmark: { chapterId, paragraph: at },
    streetBookProgress: {
      ...(state.streetBookProgress ?? {}),
      [chapterId]: {
        paragraph: Math.max(prev.paragraph, at),
        done: prev.done || pct >= 100,
        best: Math.max(prev.best, pct),
      },
    },
  };
}

export function withBookChapterDone(state: ProgressState, chapterId: string, xp = 30): ProgressState {
  const chapter = streetBookChapters.find((c) => c.id === chapterId);
  const prev = state.streetBookProgress?.[chapterId];
  const next: ProgressState = {
    ...state,
    streetBookProgress: {
      ...(state.streetBookProgress ?? {}),
      [chapterId]: {
        paragraph: chapter ? chapter.paragraphs.length - 1 : prev?.paragraph ?? 0,
        done: true, best: 100,
      },
    },
    sessionsDone: state.sessionsDone + 1,
  };
  return prev?.done ? next : withXp(next, xp);
}
