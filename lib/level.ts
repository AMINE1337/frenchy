import type { LearnerLevel } from "../data/seasons-types";
import type { Dialogue, GrammarLesson, Word } from "./types";
import type { ProgressState } from "./storage";
import { allWords } from "../data/content";
import { allGrammarLessons } from "./lessons";
import { dialogues } from "../data/dialogues";
import { oralEntries, chunks, type OralEntry, type Chunk } from "../data/oral";
import { allChapters } from "../data/seasons";
import type { Chapter } from "../data/seasons-types";
import { readingUnits, readingPassages } from "../data/reading";
import { stories, type Story } from "../data/stories";

export type { LearnerLevel };
export const LEVELS: LearnerLevel[] = ["A1", "A2", "B1", "B2"];
export const levelIndex = (l: LearnerLevel) => LEVELS.indexOf(l);
export const atMostLevel = (item: LearnerLevel, current: LearnerLevel) =>
  levelIndex(item) <= levelIndex(current);

export interface LevelMeta {
  id: LearnerLevel;
  emoji: string;
  color: string;
  titleDarija: string; titleEn: string; titleFr: string;
  canDarija: string; canEn: string; canFr: string;
}
export const LEVEL_META: Record<LearnerLevel, LevelMeta> = {
  A1: {
    id: "A1", emoji: "🌱", color: "#178A4C",
    titleDarija: "Lbedya — n3ich lyoum", titleEn: "Start — survive the day", titleFr: "Début — vivre la journée",
    canDarija: "Tsallem, tqaddem rasek, tchri, tsawwel 3la tri9, w tgol chnou bghiti b kalimat sahlin.",
    canEn: "Greet, introduce yourself, shop, ask directions, say what you need in simple words.",
    canFr: "Saluer, te présenter, acheter, demander ton chemin, dire tes besoins simplement.",
  },
  A2: {
    id: "A2", emoji: "💼", color: "#0B6B8A",
    titleDarija: "Khedma w routine", titleEn: "Work & routines", titleFr: "Travail et routine",
    canDarija: "Tehder 3la lkhedma, lpassé w lmosta9bal, planning, w t7ell machakil sghar f nhar.",
    canEn: "Talk about work, past and future, schedules, and solve small daily problems.",
    canFr: "Parler du travail, du passé et du futur, des horaires, et régler les petits problèmes.",
  },
  B1: {
    id: "B1", emoji: "🗣️", color: "#6A28C9",
    titleDarija: "Nfassar w na3ti ra2yi", titleEn: "Explain & give opinions", titleFr: "Expliquer et donner son avis",
    canDarija: "Tfassar tajribtek, ra2yek w machakil, w tna9ech m3a chef, client wla administration.",
    canEn: "Explain your experience, opinions and problems; discuss with a boss, client or office.",
    canFr: "Expliquer ton expérience, ton avis et tes problèmes ; discuter avec chef, client, administration.",
  },
  B2: {
    id: "B2", emoji: "🏆", color: "#9A3412",
    titleDarija: "Nna9ech b di99a", titleEn: "Argue with nuance", titleFr: "Argumenter avec nuance",
    canDarija: "Tna9ech, t9na3, w tehder b tari9a professionnelle w da9i9a, b humour w nuance.",
    canEn: "Argue, convince, and speak precisely and professionally, with humour and nuance.",
    canFr: "Argumenter, convaincre, parler avec précision et nuance, au travail et entre amis.",
  },
};

export type GlossDensity = "full" | "medium" | "light" | "minimal";
export interface LevelDifficulty {
  reviewCap: number;
  newPerSession: number;
  xpMultiplier: number;
  speakingExpressions: number;
  speakingMinWords: number;
  gloss: GlossDensity;
  /** oral registers allowed in quizzes/feed at this level */
  oralSections: string[];
  gameSeconds: number;
  bossHp: number;
  bossQuestions: number;
  hangmanLives: number;
  wordMinLen: number;
  wordMaxLen: number;
  readingMarks: "all" | "most" | "few" | "none";
  /** review test style: recognition → production */
  reviewStyle: "recognition" | "mixed" | "production" | "production+";
  tenses: string[];
}
export const LEVEL_DIFFICULTY: Record<LearnerLevel, LevelDifficulty> = {
  A1: { reviewCap: 12, newPerSession: 6, xpMultiplier: 1, speakingExpressions: 8, speakingMinWords: 3, gloss: "full",
    oralSections: ["contractions", "fillers", "reactions", "accord", "temps"], gameSeconds: 60, bossHp: 8, bossQuestions: 8,
    hangmanLives: 8, wordMinLen: 3, wordMaxLen: 7, readingMarks: "all", reviewStyle: "recognition",
    tenses: ["present", "passeCompose", "futurSimple", "imparfait"] },
  A2: { reviewCap: 16, newPerSession: 8, xpMultiplier: 1.2, speakingExpressions: 9, speakingMinWords: 6, gloss: "medium",
    oralSections: ["contractions", "fillers", "reactions", "accord", "temps", "expressions", "connecteurs", "quantite"],
    gameSeconds: 50, bossHp: 10, bossQuestions: 10, hangmanLives: 7, wordMinLen: 4, wordMaxLen: 9,
    readingMarks: "most", reviewStyle: "mixed", tenses: ["present", "passeCompose", "futurSimple", "imparfait"] },
  B1: { reviewCap: 20, newPerSession: 10, xpMultiplier: 1.5, speakingExpressions: 10, speakingMinWords: 10, gloss: "light",
    oralSections: ["contractions", "fillers", "reactions", "accord", "temps", "expressions", "connecteurs", "quantite", "argot", "verlan"],
    gameSeconds: 45, bossHp: 12, bossQuestions: 12, hangmanLives: 6, wordMinLen: 5, wordMaxLen: 12,
    readingMarks: "few", reviewStyle: "production", tenses: ["present", "passeCompose", "futurSimple", "imparfait", "conditionnel"] },
  B2: { reviewCap: 24, newPerSession: 12, xpMultiplier: 2, speakingExpressions: 10, speakingMinWords: 14, gloss: "minimal",
    oralSections: ["contractions", "fillers", "reactions", "accord", "temps", "expressions", "connecteurs", "quantite", "argot", "verlan"],
    gameSeconds: 40, bossHp: 15, bossQuestions: 15, hangmanLives: 5, wordMinLen: 6, wordMaxLen: 16,
    readingMarks: "none", reviewStyle: "production+", tenses: ["present", "passeCompose", "futurSimple", "imparfait", "conditionnel", "subjonctif"] },
};
export const difficultyFor = (l: LearnerLevel) => LEVEL_DIFFICULTY[l];

/* ---------- current level / switching ---------- */
export function currentLevel(state: ProgressState): LearnerLevel {
  return state.profile?.level ?? "A1";
}
/** Switch level, preserving path/goals; creates a minimal profile if none. */
export function withLevel(state: ProgressState, level: LearnerLevel): ProgressState {
  const prev = state.profile;
  return {
    ...state,
    profile: {
      path: prev?.path ?? "emploi",
      goals: prev?.goals ?? [],
      level,
      gloss: LEVEL_DIFFICULTY[level].gloss === "full" || LEVEL_DIFFICULTY[level].gloss === "medium" ? "full" : "light",
      setAt: Date.now(),
    },
  };
}

/* ---------- authored level tagging (no length heuristics) ---------- */
/**
 * Core 852 words are authored in frequency order inside each category.
 * Band = curated category rule: [share A1, share A2] of the category list;
 * the tail of hard categories is B1. Pack words carry their own level.
 */
const CORE_CATEGORY_BANDS: Record<string, [number, number]> = {
  salutations: [1, 1], presentation: [1, 1], routine: [0.85, 1], nombres: [0.9, 1],
  calendrier: [0.85, 1], famille: [0.9, 1], emotions: [0.6, 0.9], nourriture: [0.85, 1],
  restaurant: [0.8, 1], maison: [0.8, 1], technologie: [0.5, 0.8], ville: [0.75, 1],
  urgence: [0.45, 0.75], transport: [0.75, 1], shopping: [0.75, 1], quantites: [0.6, 0.9],
  vetements: [0.85, 1], corps: [0.7, 0.97], travail: [0.55, 0.85], professions: [0.6, 0.85],
  meteo: [0.8, 1], loisirs: [0.75, 1], animaux: [0.85, 1], verbes: [0.7, 0.97],
  "mots-utiles": [0.65, 0.9],
};
const coreWordLevels = new Map<string, LearnerLevel>();
{
  const byCat = new Map<string, Word[]>();
  for (const w of allWords) if (!w.level) byCat.set(w.categoryId, [...(byCat.get(w.categoryId) ?? []), w]);
  for (const [cat, words] of byCat) {
    const [a1Share, a2Share] = CORE_CATEGORY_BANDS[cat] ?? [0.8, 1];
    words.forEach((w, i) => {
      const r = words.length <= 1 ? 0 : i / words.length;
      coreWordLevels.set(w.id, r < a1Share ? "A1" : r < a2Share ? "A2" : "B1");
    });
  }
}
export function wordLevel(w: Word): LearnerLevel {
  return w.level ?? coreWordLevels.get(w.id) ?? "A1";
}

const GRAMMAR_A2 = new Set(["imparfait", "verbes-irreguliers", "possessifs", "partitif-quantites", "verbes-reflechis",
  "imperatif", "comparatif", "superlatif", "pronoms-cod-coi", "y-en", "relatif", "conditionnel-politesse",
  "passe-recent-progressif", "modaux-infinitif", "negation-complete"]);
export function grammarLevel(lesson: GrammarLesson): LearnerLevel {
  if (lesson.level) return lesson.level;
  return GRAMMAR_A2.has(lesson.id) ? "A2" : "A1";
}

/** Authored band for every dialogue — se-presenter is A1, louer-appartement B1. */
export const DIALOGUE_LEVELS: Record<string, LearnerLevel> = {
  "se-presenter": "A1", "au-cafe": "A1", "boulangerie": "A1", "restaurant": "A1",
  "chemin": "A1", "hotel": "A1", "medecin": "A2", "vetements": "A1", "gare": "A1",
  "telephone": "A2", "meteo-weekend": "A1", "entretien": "A2", "appel-entreprise": "A2",
  "entretien-approfondi": "B2", "demande-polie": "B1", "coiffeur": "A2",
  "louer-appartement": "B1", "urgence-probleme": "B1", "pharmacie": "A2",
  "banque-virement": "B2", "association-aide": "A2", "perte-papiers": "B1",
};
export function dialogueLevel(d: Dialogue): LearnerLevel {
  return d.level ?? DIALOGUE_LEVELS[d.id] ?? "A2";
}

/** Authored oral bands by section + register (argot/verlan = B1/B2 challenge). */
export function oralLevel(e: OralEntry): LearnerLevel {
  if (e.level) return e.level;
  if (e.section === "verlan") return "B1";
  if (e.section === "argot") return e.register === "attention" ? "B2" : "B1";
  if (e.section === "expressions" || e.section === "connecteurs") return e.register === "attention" ? "B1" : "A2";
  if (e.register === "attention") return "B1";
  if (e.register === "amis") return "A2";
  return "A1";
}
const CHUNK_GROUP_LEVELS: Record<string, LearnerLevel> = {
  salutations: "A1", presentation: "A1", demander: "A1", telephone: "A2", travail: "A2",
  entretien: "A2", banque: "A2", logement: "A2", transport: "A1", courses: "A1",
  restaurant: "A1", sante: "A2", urgence: "A2", "rendez-vous": "A2", refuser: "A2",
  remercier: "A1", amis: "A2", sentiments: "A2", opinions: "B1", raconter: "B1",
  association: "A2",
};
export function chunkLevel(c: Chunk): LearnerLevel {
  if (c.level) return c.level;
  // authored: long opinion/storytelling chunks are B2 challenge
  if ((c.group === "opinions" || c.group === "raconter") && c.fr.split(/\s+/).length >= 9) return "B2";
  return CHUNK_GROUP_LEVELS[c.group] ?? "A2";
}

/** Authored chapter progression per season: ch1-2 A1, ch3-6 A2 core.
 *  The extension line is the B1 (ch1-4) / B2 (ch5-6) challenge layer —
 *  counted separately, never as B1/B2 chapters. */
export const CHAPTER_LEVELS: LearnerLevel[] = ["A1", "A1", "A2", "A2", "A2", "A2"];
export function chapterLevel(ch: Chapter): LearnerLevel {
  return ch.level ?? CHAPTER_LEVELS[Math.min(5, Math.max(0, ch.n - 1))];
}
export function chapterChallengeLevel(ch: Chapter): LearnerLevel {
  return ch.n >= 5 ? "B2" : "B1";
}
/** Authored Saison 1 story bands. */
export const STORY_LEVELS: Record<string, LearnerLevel> = {
  "recherche-emploi": "A1", "appel-recruteur": "A2", "entretien-embauche": "A2",
  "au-travail": "A2", "a-la-banque": "A2", "les-associations": "A1",
  "les-transports": "A1", "le-logement": "A2", "les-courses": "A1",
  "les-amis-paris": "A1", "problemes-quotidien": "A2", "aventure-lina": "A2",
};
export function storyLevel(st: Story): LearnerLevel {
  return st.level ?? STORY_LEVELS[st.id] ?? "A2";
}
export const readingUnitLevel = (index: number): LearnerLevel =>
  index < 6 ? "A1" : index < 10 ? "A2" : "B1";
export const passageLevel = (index: number): LearnerLevel =>
  index < 5 ? "A1" : index < 9 ? "A2" : index < 11 ? "B1" : "B2";

/** B1/B2 are challenge/extension layers over an A1-A2 core — say so. */
export const LEVEL_KIND: Record<LearnerLevel, { darija: string; en: string; fr: string }> = {
  A1: { darija: "Cours kamel", en: "Full course", fr: "Cours complet" },
  A2: { darija: "Cours kamel", en: "Full course", fr: "Cours complet" },
  B1: { darija: "Challenge / extension — machi cours kamel", en: "Challenge / extension — not a full course", fr: "Challenge / extension — pas un cours complet" },
  B2: { darija: "Challenge / extension — machi cours kamel", en: "Challenge / extension — not a full course", fr: "Challenge / extension — pas un cours complet" },
};
/** Nearest level that actually has items, for honest empty states. */
export function nearestLevelWith<T>(items: T[], levelOf: (x: T) => LearnerLevel, current: LearnerLevel): LearnerLevel | null {
  if (items.some((x) => levelOf(x) === current)) return current;
  const sorted = [...LEVELS].sort((a, b) =>
    Math.abs(levelIndex(a) - levelIndex(current)) - Math.abs(levelIndex(b) - levelIndex(current)));
  return sorted.find((l) => items.some((x) => levelOf(x) === l)) ?? null;
}

/** Sort so current-level items first, then easier, then harder. Stable. */
export function sortByLevel<T>(items: T[], levelOf: (x: T) => LearnerLevel, current: LearnerLevel): T[] {
  const rank = (l: LearnerLevel) => {
    const d = levelIndex(l) - levelIndex(current);
    return d === 0 ? 0 : d < 0 ? 1 - d : 10 + d; // current, then below (near first), then above
  };
  return items
    .map((x, i) => ({ x, i, r: rank(levelOf(x)) }))
    .sort((a, b) => a.r - b.r || a.i - b.i)
    .map((e) => e.x);
}
export function filterAtOrBelow<T>(items: T[], levelOf: (x: T) => LearnerLevel, current: LearnerLevel): T[] {
  return items.filter((x) => atMostLevel(levelOf(x), current));
}
/** DEFAULT list filter: exact current level only — switching level must visibly change lists. */
export function filterExactLevel<T>(items: T[], levelOf: (x: T) => LearnerLevel, current: LearnerLevel): T[] {
  return items.filter((x) => levelOf(x) === current);
}

/** Today's focus per level — home banner copy that changes on switch. */
export const LEVEL_FOCUS: Record<LearnerLevel, { darija: string; en: string; fr: string; grammar: string }> = {
  A1: { darija: "Survie: présenter rasek, tchri, tsawwel 3la tri9", en: "Survival: introduce yourself, shop, ask directions", fr: "Survie : te présenter, acheter, demander ton chemin", grammar: "présent · passé composé · futur · imparfait (reconnaître)" },
  A2: { darija: "Raconter lpassé w lkhedma: PC vs imparfait, planning", en: "Tell the past & work life: passé composé vs imparfait, schedules", fr: "Raconter le passé et le travail : passé composé / imparfait", grammar: "passé composé · imparfait · futur simple" },
  B1: { darija: "Autonomie: fassar tajribtek, conditionnel, il faut que + subjonctif", en: "Autonomy: explain experience, conditionnel, il faut que + subjonctif", fr: "Autonomie : expliquer, conditionnel, il faut que + subjonctif", grammar: "conditionnel · subjonctif · discours rapporté" },
  B2: { darija: "Nuance pro: argumenter, négocier, connecteurs, registres", en: "Pro nuance: argue, negotiate, connectors, registers", fr: "Nuance pro : argumenter, négocier, connecteurs, registres", grammar: "concordance · connecteurs · nominalisation" },
};
export function levelSummary(level: LearnerLevel): string {
  const c = levelCounts()[level];
  return `${level}: ${c.words} mots · ${c.grammar} grammaire · ${c.dialogues} dialogues · ${c.oral} oral · ${c.chapters} chapitres`;
}

/* ---------- counts + real mastery per level ---------- */
export interface LevelCounts { words: number; grammar: number; dialogues: number; oral: number; chapters: number; stories: number; challenge: number }
export function levelCounts(): Record<LearnerLevel, LevelCounts> {
  const out = Object.fromEntries(LEVELS.map((l) => [l, { words: 0, grammar: 0, dialogues: 0, oral: 0, chapters: 0, stories: 0, challenge: 0 }])) as Record<LearnerLevel, LevelCounts>;
  for (const w of allWords) out[wordLevel(w)].words++;
  for (const g of allGrammarLessons()) out[grammarLevel(g)].grammar++;
  for (const d of dialogues) out[dialogueLevel(d)].dialogues++;
  for (const o of oralEntries) out[oralLevel(o)].oral++;
  for (const c of chunks) out[chunkLevel(c)].oral++;
  for (const ch of allChapters) { out[chapterLevel(ch)].chapters++; out[chapterChallengeLevel(ch)].challenge++; }
  for (const st of stories) out[storyLevel(st)].stories++;
  return out;
}

/** Real mastery: mastered/seen share of the tagged content in each band. */
export function levelMastery(state: ProgressState): { level: LearnerLevel; pct: number; mastered: number; total: number }[] {
  return LEVELS.map((level) => {
    const words = allWords.filter((w) => wordLevel(w) === level);
    const wordsMastered = words.filter((w) => (state.words[w.id]?.box ?? 0) >= 4).length;
    const wordsSeen = words.filter((w) => (state.words[w.id]?.seen ?? 0) > 0).length;
    const lessons = allGrammarLessons().filter((g) => grammarLevel(g) === level);
    const lessonsDone = lessons.filter((g) => state.grammar[g.id]?.done).length;
    const chapters = allChapters.filter((c) => chapterLevel(c) === level);
    const chaptersDone = chapters.filter((c) => state.seasonChapters[c.id]?.done).length;
    const total = words.length + lessons.length * 10 + chapters.length * 10;
    const got = wordsMastered + wordsSeen * 0.3 + lessonsDone * 10 + chaptersDone * 10;
    return {
      level,
      pct: total ? Math.min(100, Math.round((got / total) * 100)) : 0,
      mastered: wordsMastered + lessonsDone + chaptersDone,
      total: words.length + lessons.length + chapters.length,
    };
  });
}

/** Recommended level from placement + mastery (free switching always allowed). */
export function recommendedLevel(state: ProgressState): LearnerLevel {
  const m = levelMastery(state);
  if (m[2].pct >= 50) return "B2";
  if (m[1].pct >= 50 || m[2].pct >= 20) return "B1";
  if (m[0].pct >= 45 || state.unlockedUpTo >= 13) return "A2";
  return "A1";
}
export function placementLevel(correct: number, total: number): LearnerLevel {
  const pct = total ? correct / total : 0;
  return pct >= 0.92 ? "B2" : pct >= 0.8 ? "B1" : pct >= 0.6 ? "A2" : "A1";
}

export { readingUnits, readingPassages };
