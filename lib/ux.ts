/**
 * UX structure (2026-12-21 reorganization): the app has exactly three
 * destinations — اليوم (today) / الطريق (path) / اكتشف (explore).
 * Everything else lives inside Explore as simple grouped rows, one entry
 * per job. Deep links to old views keep working; they just highlight
 * the destination that contains them.
 */
import type { HelpLang } from "./types";
import { pick as L } from "./i18n";

export type NavDestination = "home" | "curriculum" | "explore";

export const NAV_DESTINATIONS: { name: NavDestination; label: (lang: HelpLang) => string }[] = [
  { name: "home", label: (lang) => L(lang, "اليوم", "Today", "Aujourd'hui") },
  { name: "curriculum", label: (lang) => L(lang, "الطريق", "Path", "Parcours") },
  { name: "explore", label: (lang) => L(lang, "اكتشف", "Explore", "Explorer") },
];

/** Which of the 3 destinations a view belongs to (nav highlight). */
export function destinationForView(viewName: string): NavDestination {
  if (viewName === "home" || viewName === "session" || viewName === "guided-review" ||
      viewName === "speaking" || viewName === "daily" || viewName === "review" || viewName === "story-audio" || viewName === "day-audio") {
    return "home";
  }
  if (viewName === "curriculum") return "curriculum";
  return "explore";
}

export interface ExploreEntry {
  /** view name passed to onExtra */
  view: string;
  title: (lang: HelpLang) => string;
  /** tiny count shown on the right, e.g. "48" — no description text */
  count?: string;
}

export interface ExploreGroup {
  id: string;
  title: (lang: HelpLang) => string;
  entries: ExploreEntry[];
}

/**
 * Explore = grouped rows, title + count only. Duplicates merged:
 * Methods lives inside Labo, Pronunciation inside Lecture,
 * Phrasebook inside Oral (all still reachable from those sections
 * and by deep link).
 */
export const EXPLORE_GROUPS: ExploreGroup[] = [
  {
    id: "read",
    title: (lang) => L(lang, "اقرأ", "Read", "Lire"),
    entries: [
      { view: "stories", title: (lang) => L(lang, "قصص", "Stories", "Histoires"), count: "53" },
      { view: "scroll", title: () => "Scroll" },
      { view: "reading", title: (lang) => L(lang, "قراءة ونطق", "Reading & pronunciation", "Lecture et prononciation"), count: "12" },
    ],
  },
  {
    id: "speak",
    title: (lang) => L(lang, "اهضر", "Speak", "Parler"),
    entries: [
      { view: "entretien", title: () => "Décrocher un entretien", count: "18" },
      { view: "ana", title: (lang) => L(lang, "أنا اللي كنهضر", "I am the one speaking", "C'est moi qui parle"), count: "21" },
      { view: "dialogues", title: (lang) => L(lang, "محادثات", "Conversations", "Conversations"), count: "22" },
      { view: "oral", title: (lang) => L(lang, "فرنسية الشارع والعبارات", "Street French & phrases", "Français de rue et phrases"), count: "997" },
    ],
  },
  {
    id: "learn",
    title: (lang) => L(lang, "تعلم", "Learn", "Apprendre"),
    entries: [
      { view: "categories", title: (lang) => L(lang, "كلمات", "Words", "Mots"), count: "25" },
      { view: "grammar", title: (lang) => L(lang, "قواعد", "Grammar", "Grammaire"), count: "62" },
      { view: "verbs", title: (lang) => L(lang, "أفعال", "Verbs", "Verbes"), count: "131" },
      { view: "adjectives", title: (lang) => L(lang, "صفات", "Adjectives", "Adjectifs"), count: "162" },
      { view: "darija", title: (lang) => L(lang, "الفرنسية في الدارجة", "French in your Darija", "Le français dans ta darija"), count: "283" },
      { view: "dictionary", title: (lang) => L(lang, "قاموسي", "My dictionary", "Mon dictionnaire") },
    ],
  },
  {
    id: "play",
    title: (lang) => L(lang, "العب", "Play", "Jouer"),
    entries: [
      { view: "games", title: (lang) => L(lang, "ألعاب", "Games", "Jeux"), count: "8" },
    ],
  },
  {
    id: "tools",
    title: (lang) => L(lang, "أدوات", "Tools", "Outils"),
    entries: [
      { view: "decoder", title: (lang) => L(lang, "فكّك كلمة", "Word decoder", "Décodeur") },
      { view: "lab", title: (lang) => L(lang, "مختبر الطرق", "Methods lab", "Labo des méthodes"), count: "16" },
      { view: "placement", title: (lang) => L(lang, "اختبار المستوى", "Level test", "Test de niveau") },
      { view: "delf", title: () => "DELF A1" },
      { view: "progress", title: (lang) => L(lang, "تقدمي والإعدادات", "Progress & settings", "Progrès et réglages") },
    ],
  },
];

/** Views intentionally NOT separate Explore entries (merged into a parent). */
export const MERGED_VIEWS: Record<string, string> = {
  methods: "lab",
  pronunciation: "reading",
  phrasebook: "oral",
};
