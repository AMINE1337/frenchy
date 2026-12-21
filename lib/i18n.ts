import type { HelpLang } from "./types";
import { darijaAr } from "./darija-ar";
import { personalize } from "./identity";

export { darijaAr };

export const strings = {
  home: { darija: "Accueil", english: "Home", francais: "Accueil" },
  categories: { darija: "Categories", english: "Categories", francais: "Catégories" },
  dialogues: { darija: "Mohadatat", english: "Conversations", francais: "Conversations" },
  grammar: { darija: "Grammaire", english: "Grammar", francais: "Grammaire" },
  scroll: { darija: "Scroll", english: "Scroll", francais: "Scroll" },
  progress: { darija: "Taqaddom", english: "Progress", francais: "Progrès" },
  learn: { darija: "T3allem", english: "Learn", francais: "Apprendre" },
  explore: { darija: "Explore", english: "Explore", francais: "Explorer" },
  quiz: { darija: "Quiz", english: "Quiz", francais: "Quiz" },
  match: { darija: "Match", english: "Match", francais: "Associer" },
  daily: { darija: "Tahaddi dyal lyoum", english: "Daily challenge", francais: "Défi du jour" },
  review: { darija: "Moraja3a", english: "Review", francais: "Révision" },
  start: { darija: "Bda!", english: "Start!", francais: "Commencer !" },
  continue: { darija: "Kammel", english: "Continue", francais: "Continuer" },
  check: { darija: "T2akked", english: "Check", francais: "Vérifier" },
  correct: { darija: "S7i7! Bravo 🎉", english: "Correct! Bravo 🎉", francais: "Correct ! Bravo 🎉" },
  wrong: { darija: "Machy hadi…", english: "Not quite…", francais: "Pas tout à fait…" },
  correctAnswer: { darija: "Ljawb s7i7", english: "Correct answer", francais: "La bonne réponse" },
  iKnow: { darija: "Kan3refha ✓", english: "I know it ✓", francais: "Je connais ✓" },
  reviewAgain: { darija: "À revoir ↺", english: "Review again ↺", francais: "À revoir ↺" },
  tapToFlip: { darija: "9iss bach t9leb lcarte", english: "Tap to flip the card", francais: "Touche la carte pour la retourner" },
  words: { darija: "kalemat", english: "words", francais: "mots" },
  seen: { darija: "tchafet", english: "seen", francais: "vus" },
  mastered: { darija: "t7afdat", english: "mastered", francais: "appris" },
  level: { darija: "Niveau", english: "Level", francais: "Niveau" },
  streak: { darija: "iyam mora ba3dhom", english: "day streak", francais: "jours de suite" },
  accuracy: { darija: "Di99a", english: "Accuracy", francais: "Précision" },
  achievements: { darija: "Injazat", english: "Achievements", francais: "Succès" },
  searchWords: { darija: "9alleb 3la kelma…", english: "Search a word…", francais: "Chercher un mot…" },
  typeFrench: { darija: "Kteb b lfrançais…", english: "Type in French…", francais: "Écris en français…" },
  buildSentence: { darija: "Rakkeb ljomla", english: "Build the sentence", francais: "Fais la phrase" },
  whatMeans: { darija: "Chno kat3ni hadi?", english: "What does this mean?", francais: "Qu'est-ce que ça veut dire ?" },
  howSay: { darija: "Kifach katgol hadi b lfrançais?", english: "How do you say this in French?", francais: "Comment on dit ça en français ?" },
  fillBlank: { darija: "3ammer lfaragh", english: "Fill in the blank", francais: "Complète la phrase" },
  sessionDone: { darija: "Saliti! 🎉", english: "Session complete! 🎉", francais: "Terminé ! 🎉" },
  playAgain: { darija: "3awed l3ab", english: "Play again", francais: "Rejouer" },
  backHome: { darija: "Rje3 l Accueil", english: "Back home", francais: "Retour à l'accueil" },
  keyPhrases: { darija: "Jomal mohimma", english: "Key phrases", francais: "Phrases importantes" },
  tapBubble: { darija: "9iss lbubble bach tchouf tarjama", english: "Tap a bubble to see the translation", francais: "Touche une bulle pour voir l'explication simple" },
  yourTurn: { darija: "Dor dyalek!", english: "Your turn!", francais: "À toi !" },
  bestTime: { darija: "A7sen wa9t", english: "Best time", francais: "Meilleur temps" },
  locked: { darija: "Msadod daba — kammel li 9bel", english: "Locked — finish the previous unit", francais: "Fermé pour le moment — finis l'unité d'avant" },
  freeBrowse: { darija: "Wla tferrej f categories b horriya 👇", english: "Or browse all categories freely 👇", francais: "Ou regarde toutes les catégories librement 👇" },
  dailyDone: { darija: "Tahaddi dyal lyoum tsala ✓ Rje3 ghadda!", english: "Daily challenge done ✓ Come back tomorrow!", francais: "Défi du jour terminé ✓ Reviens demain !" },
  nothingReview: {
    darija: "Ma kayn walo l moraja3a daba. T3allem kalemat jdad!",
    english: "Nothing to review right now. Learn some new words!",
    francais: "Rien à réviser maintenant. Apprends des mots nouveaux !",
  },
  reset: { darija: "Msa7 taqaddom", english: "Reset progress", francais: "Effacer les progrès" },
  verbTables: { darija: "Tableaux dyal les verbes (présent)", english: "Verb tables (present tense)", francais: "Tableaux des verbes (présent)" },
} as const;

export type StringKey = keyof typeof strings;

export function t(lang: HelpLang, key: StringKey): string {
  const v = strings[key][lang];
  return personalize(lang === "darija" ? darijaAr(v) : v);
}

export const mascotLines: Record<HelpLang, string[]> = {
  darija: [
    "Yallah, nbdaw! 🦊",
    "Kelma b kelma, ghadi twsal!",
    "Bravo, kammel hakda!",
    "Lfrançais sahla m3a ttamrin!",
    "Ana m3ak, ma tkhafch men lghalat!",
  ],
  francais: [
    "On commence ! 🦊",
    "Un mot après l'autre, tu vas y arriver !",
    "Bravo, continue comme ça !",
    "Le français devient facile avec la pratique !",
    "Je suis avec toi. Les erreurs, c'est normal !",
  ],
  english: [
    "Let's go! 🦊",
    "Word by word, you'll get there!",
    "Bravo, keep it up!",
    "French gets easy with practice!",
    "I'm with you — mistakes are fine!",
  ],
};

/** Pick a help-language string; français facile falls back to English only when no simple-French version exists yet. */
export function pick(lang: HelpLang, darija: string, english: string, francais?: string): string {
  if (lang === "darija") return darijaAr(darija);
  return personalize(lang === "francais" ? (francais ?? english) : english);
}
