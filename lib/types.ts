export type HelpLang = "darija" | "english" | "francais";

/** Compact vocab tuple: [french, darijaArabizi, english, exampleFr, exampleEn] */
export type WordTuple = [string, string, string, string, string];

export interface RawCategory {
  id: string;
  words: WordTuple[];
}

export interface Word {
  id: string; // categoryId:index
  categoryId: string;
  fr: string;
  darija: string;
  english: string;
  exampleFr: string;
  exampleEn: string;
  /** simple-French definition (français facile) */
  definitionFr: string;
  /** CEFR band for level packs; core words use authored category rules in lib/level */
  level?: "A1" | "A2" | "B1" | "B2";
}

export interface Category {
  id: string;
  titleFr: string;
  titleDarija: string;
  titleEn: string;
  emoji: string;
  /** hex used inline for category color */
  color: string;
  dark: string;
  words: Word[];
}

export interface DialogueOption {
  text: string;
  correct?: boolean;
  whyDarija: string;
  whyEn: string;
}

export interface NpcLine {
  speaker: string;
  fr: string;
  darija: string;
  english: string;
}

export interface BranchOption {
  text: string;
  /** NPC line that changes depending on this choice */
  reply: NpcLine;
}

export type DialogueTurn =
  | { kind: "npc"; speaker: string; fr: string; darija: string; english: string }
  | { kind: "choice"; promptDarija: string; promptEn: string; options: DialogueOption[] }
  | { kind: "build"; promptDarija: string; promptEn: string; answer: string; tiles: string[] }
  | { kind: "branch"; promptDarija: string; promptEn: string; options: BranchOption[] }
  | {
      kind: "freewrite";
      promptDarija: string;
      promptEn: string;
      /** natural model answer shown after checking */
      model: string;
      modelDarija: string;
      modelEn: string;
      /** keyword groups: every group must match (any alternative inside a group) */
      groups: string[][];
      hintDarija: string;
      hintEn: string;
    };

export interface Dialogue {
  id: string;
  titleFr: string;
  titleDarija: string;
  titleEn: string;
  emoji: string;
  color: string;
  categoryId: string;
  introDarija: string;
  introEn: string;
  turns: DialogueTurn[];
  keyPhrases: { fr: string; darija: string; english: string }[];
  /** authored CEFR band (lib/level DIALOGUE_LEVELS is source of truth) */
  level?: "A1" | "A2" | "B1" | "B2";
}

export interface GrammarQuestion {
  q: string;
  options: string[];
  answer: number;
  whyDarija: string;
  whyEn: string;
}

export interface GrammarLesson {
  id: string;
  titleFr: string;
  titleDarija: string;
  titleEn: string;
  emoji: string;
  introDarija: string;
  introEn: string;
  blocks: { heading: string; lines: string[] }[];
  table?: { caption: string; rows: [string, string][] };
  questions: GrammarQuestion[];
  level?: "A1" | "A2" | "B1" | "B2";
}

export interface VerbTable {
  verb: string;
  darija: string;
  english: string;
  forms: [string, string, string, string, string, string]; // je tu il/elle nous vous ils/elles
}

export type Tense = "present" | "passeCompose" | "futurSimple" | "imparfait";

export interface VerbConjugation {
  verb: string;
  darija: string;
  english: string;
  auxiliary: "avoir" | "être";
  participle: string;
  forms: Record<Tense, [string, string, string, string, string, string]>;
}
