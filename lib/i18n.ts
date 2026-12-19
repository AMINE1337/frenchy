import type { HelpLang } from "./types";

const strings = {
  home: { darija: "Accueil", english: "Home" },
  categories: { darija: "Categories", english: "Categories" },
  dialogues: { darija: "Mohadatat", english: "Conversations" },
  grammar: { darija: "Grammaire", english: "Grammar" },
  progress: { darija: "Taqaddom", english: "Progress" },
  learn: { darija: "T3allem", english: "Learn" },
  quiz: { darija: "Quiz", english: "Quiz" },
  match: { darija: "Match", english: "Match" },
  daily: { darija: "Tahaddi dyal lyoum", english: "Daily challenge" },
  review: { darija: "Moraja3a", english: "Review" },
  start: { darija: "Bda!", english: "Start!" },
  continue: { darija: "Kammel", english: "Continue" },
  check: { darija: "T2akked", english: "Check" },
  correct: { darija: "S7i7! Bravo 🎉", english: "Correct! Bravo 🎉" },
  wrong: { darija: "Machy hadi…", english: "Not quite…" },
  correctAnswer: { darija: "Ljawb s7i7", english: "Correct answer" },
  iKnow: { darija: "Kan3refha ✓", english: "I know it ✓" },
  reviewAgain: { darija: "À revoir ↺", english: "Review again ↺" },
  tapToFlip: { darija: "9iss bach t9leb lcarte", english: "Tap to flip the card" },
  words: { darija: "kalemat", english: "words" },
  seen: { darija: "tchafet", english: "seen" },
  mastered: { darija: "t7afdat", english: "mastered" },
  level: { darija: "Niveau", english: "Level" },
  streak: { darija: "iyam mora ba3dhom", english: "day streak" },
  accuracy: { darija: "Di99a", english: "Accuracy" },
  achievements: { darija: "Injazat", english: "Achievements" },
  searchWords: { darija: "9alleb 3la kelma…", english: "Search a word…" },
  typeFrench: { darija: "Kteb b lfrançais…", english: "Type in French…" },
  buildSentence: { darija: "Rakkeb ljomla", english: "Build the sentence" },
  whatMeans: { darija: "Chno kat3ni hadi?", english: "What does this mean?" },
  howSay: { darija: "Kifach katgol hadi b lfrançais?", english: "How do you say this in French?" },
  fillBlank: { darija: "3ammer lfaragh", english: "Fill in the blank" },
  sessionDone: { darija: "Saliti! 🎉", english: "Session complete! 🎉" },
  playAgain: { darija: "3awed l3ab", english: "Play again" },
  backHome: { darija: "Rje3 l Accueil", english: "Back home" },
  keyPhrases: { darija: "Jomal mohimma", english: "Key phrases" },
  tapBubble: { darija: "9iss lbubble bach tchouf tarjama", english: "Tap a bubble to see the translation" },
  yourTurn: { darija: "Dor dyalek!", english: "Your turn!" },
  bestTime: { darija: "A7sen wa9t", english: "Best time" },
  locked: { darija: "Msadod daba — kammel li 9bel", english: "Locked — finish the previous unit" },
  freeBrowse: { darija: "Wla tferrej f categories b horriya 👇", english: "Or browse all categories freely 👇" },
  dailyDone: { darija: "Tahaddi dyal lyoum tsala ✓ Rje3 ghadda!", english: "Daily challenge done ✓ Come back tomorrow!" },
  nothingReview: {
    darija: "Ma kayn walo l moraja3a daba. T3allem kalemat jdad!",
    english: "Nothing to review right now. Learn some new words!",
  },
  reset: { darija: "Msa7 taqaddom", english: "Reset progress" },
  verbTables: { darija: "Tableaux dyal les verbes (présent)", english: "Verb tables (present tense)" },
} as const;

export type StringKey = keyof typeof strings;

export function t(lang: HelpLang, key: StringKey): string {
  return strings[key][lang];
}

export const mascotLines: Record<HelpLang, string[]> = {
  darija: [
    "Yallah, nbdaw! 🦊",
    "Kelma b kelma, ghadi twsal!",
    "Bravo, kammel hakda!",
    "Lfrançais sahla m3a ttamrin!",
    "Ana m3ak, ma tkhafch men lghalat!",
  ],
  english: [
    "Let's go! 🦊",
    "Word by word, you'll get there!",
    "Bravo, keep it up!",
    "French gets easy with practice!",
    "I'm with you — mistakes are fine!",
  ],
};
