/* Real-life story seasons: shared schema.
   Content files: seasons-a.ts (emploi + restaurant), seasons-b.ts (hôtel + retail),
   seasons-c.ts (logistique + étudiant/vie quotidienne). Aggregated in seasons.ts. */

export type PathId =
  | "emploi"
  | "restaurant"
  | "hotel"
  | "retail"
  | "logistique"
  | "etudiant"
  | "quotidien";

export type LearnerLevel = "A1" | "A2" | "B1" | "B2";

export type GoalId =
  | "travail"
  | "parler-travail"
  | "quotidien"
  | "etudes"
  | "delf"
  | "amis";

export type TenseId = "present" | "passeCompose" | "futurSimple" | "imparfait";

export interface TriText {
  darija: string;
  english: string;
  francais: string; // français facile
}

export interface DialogueLine {
  speaker: string;
  formal: string;
  oral: string;
  darija: string;
  english: string;
  /** when to use which register (recruteur vs collègue vs ami) */
  register: TriText;
}

export interface Decision {
  promptFr: string;
  prompt: TriText;
  options: { text: string; outcome: TriText; good?: boolean }[];
}

export interface Roleplay {
  npc: string;
  npcLine: string;
  prompt: TriText;
  /** accent-insensitive keyword groups; each group = alternatives, need most groups */
  keywordGroups: string[][];
  /** tense markers expected in the reply (accent-insensitive substrings) */
  tenseMarkers: string[];
  polite: "vous" | "tu" | "either";
  modelFormal: string;
  modelOral: string;
  correction: TriText;
}

export interface ChapterQuestion {
  q: string;
  options: string[];
  answer: number;
  whyDarija: string;
  whyEn: string;
}

export interface ChapterVocab {
  fr: string;
  darija: string;
  english: string;
  defFr: string; // français facile definition
  pos: "nom" | "verbe" | "adjectif" | "expression" | "adverbe";
}

export interface TenseNote {
  /** exact form as it appears in paragraphs/dialogue text */
  form: string;
  tense: TenseId;
  infinitive: string;
  person: string;
}

export interface Chapter {
  id: string;
  seasonId: string;
  n: number; // 1..6
  titleFr: string;
  titleDarija: string;
  titleEn: string;
  emoji: string;
  scene: TriText;
  /** narration; paragraphs + dialogue formal lines together = 180-260 words */
  paragraphs: string[];
  dialogue: DialogueLine[];
  decisions: Decision[]; // >= 2
  roleplay: Roleplay;
  questions: ChapterQuestion[]; // 4
  keyPhrases: { fr: string; oral?: string; darija: string; english: string }[]; // 6
  vocab: ChapterVocab[]; // 10-12
  grammar: { title: string; note: TriText; linkView?: string };
  tenses: TenseNote[]; // >= 8, all 4 tenses present
  expressions: { text: string; darija: string; english: string; defFr: string }[];
  /** B1/B2 extension line + challenge question (extension, not a full B2 course) */
  extension: { line: string; question: string; answerHint: TriText };
  /** authored core band; extension is the B1/B2 challenge layer */
  level?: LearnerLevel;
}

export interface Season {
  id: string;
  path: PathId;
  titleFr: string;
  titleDarija: string;
  titleEn: string;
  emoji: string;
  color: string;
  characters: string[];
  chapters: Chapter[];
}

export const PATHS: { id: PathId; emoji: string; fr: string; darija: string; english: string }[] = [
  { id: "emploi", emoji: "🔍", fr: "Recherche d'emploi", darija: "T9elleb 3la khedma", english: "Job search" },
  { id: "restaurant", emoji: "🍽️", fr: "Restaurant & cuisine", darija: "مطعم وكوزينة", english: "Restaurant & kitchen" },
  { id: "hotel", emoji: "🏨", fr: "Hôtel & housekeeping", darija: "فندق وتنظيف الغرف", english: "Hotel & housekeeping" },
  { id: "retail", emoji: "🛍️", fr: "Retail & service client", darija: "محل وخدمة الزبناء", english: "Retail & customer service" },
  { id: "logistique", emoji: "📦", fr: "Logistique & livraison", darija: "اللوجستيك والتوصيل", english: "Logistics & delivery" },
  { id: "etudiant", emoji: "🎓", fr: "Étudiant & tech/dev", darija: "طالب وتقنية وبرمجة", english: "Student & tech/dev" },
  { id: "quotidien", emoji: "🏠", fr: "Vie quotidienne", darija: "Hyat yawmiya", english: "Everyday life" },
];

export const GOALS: { id: GoalId; emoji: string; fr: string; darija: string; english: string }[] = [
  { id: "travail", emoji: "💼", fr: "Trouver un travail", darija: "Nl9a khedma", english: "Find a job" },
  { id: "parler-travail", emoji: "🗣️", fr: "Parler au travail", darija: "Nehder f lkhedma", english: "Speak at work" },
  { id: "quotidien", emoji: "🏠", fr: "Vie quotidienne", darija: "Hyat yawmiya", english: "Everyday life" },
  { id: "etudes", emoji: "🎓", fr: "Études", darija: "القراية والدراسة", english: "Studies" },
  { id: "delf", emoji: "📜", fr: "DELF", darija: "امتحان الشهادة", english: "DELF exam" },
  { id: "amis", emoji: "😄", fr: "Amis & humour", darija: "Shab w dehk", english: "Friends & humour" },
];

export const TENSE_META: Record<TenseId, { emoji: string; fr: string; darija: string; english: string; color: string }> = {
  present: { emoji: "🟢", fr: "Présent", darija: "Daba", english: "Present", color: "#178A4C" },
  passeCompose: { emoji: "🟠", fr: "Passé composé", darija: "في الماضي، سالا", english: "Past (finished)", color: "#C75B12" },
  futurSimple: { emoji: "🔵", fr: "Futur simple", darija: "غدا / من بعد", english: "Future", color: "#2563EB" },
  imparfait: { emoji: "🟣", fr: "Imparfait", darija: "العادة والوصف في الماضي", english: "Past habits/experience", color: "#9B5DE5" },
};
