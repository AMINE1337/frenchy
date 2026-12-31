import type { HelpLang } from "./types";
import type { GoalId, LearnerLevel, PathId } from "../data/seasons-types";
import { emptyAnimeCity, mergeAnimeCity, type AnimeCityState } from "./anime-city";
export type { AnimeCityState } from "./anime-city";

export const STORAGE_KEY = "frenchy-a1-v1";

export interface WordProgress {
  box: number; // Leitner 1..5
  seen: number;
  correct: number;
  wrong: number;
  lastSeen: number; // epoch ms
  /** SRS: when this word is due again (epoch ms). Absent in old saves. */
  dueAt?: number;
}

export type Skill = "vocabulaire" | "grammaire" | "oral" | "conversation" | "lecture" | "ecriture";
export const SKILLS: Skill[] = ["vocabulaire", "grammaire", "oral", "conversation", "lecture", "ecriture"];

export interface Mistake {
  id: string;
  prompt: string;
  yourAnswer: string;
  correct: string;
  skill: Skill;
  categoryId?: string;
  wordId?: string;
  at: number;
}

export interface DiaryEntry {
  id: string;
  day: string;
  promptId: string;
  text: string;
  score: number; // 0..100 structure score
  at: number;
}

export interface Calibration {
  sureRight: number;
  sureWrong: number;
  unsureRight: number;
  unsureWrong: number;
  reflection: string;
  at: number;
}

export interface LearnerProfile {
  path: PathId;
  level: LearnerLevel;
  goals: GoalId[];
  /** gloss density default derived from level, user-adjustable in player */
  gloss: "full" | "light";
  setAt: number;
}

export type SrsKind = "word" | "verb" | "adjective" | "oral" | "phrase";
export interface SrsEntry {
  id: string; kind: SrsKind;
  /** French being taught — always rendered raw, never converted. */
  front: string;
  /** English meaning (EN mode only). */
  back: string;
  /** Darija meaning, Arabizi or Arabic script (Darija mode). */
  backDarija?: string;
  /** Français-facile meaning (FR mode), when authored. */
  backFr?: string;
  example?: string; source?: string; // e.g. chapter title / character
  box: number; dueAt: number; lapses: number; reviews: number;
  enrolledAt: number; lastReviewedAt?: number; lastGrade?: "again" | "hard" | "good" | "easy";
}
export interface LastActivity {
  view: string; id?: string; title: string; step?: string; at: number; done?: boolean;
}
export interface GuidedSessionState {
  day: string; phase: "review" | "continue" | "speaking" | "recall" | "done";
  reviewed: number; correct: number; forgotten: number; xp: number; startedAt: number;
  /** speaking block results (optional in old saves) */
  speakingCorrect?: number; speakingTotal?: number;
  /** same-day recall results (optional in old saves) */
  recallCorrect?: number; recallTotal?: number;
}

export interface ProgressState {
  xp: number;
  helpLang: HelpLang;
  streakCount: number;
  streakLastDay: string | null; // YYYY-MM-DD local
  dailyDoneDay: string | null;
  words: Record<string, WordProgress>;
  units: Record<string, { learnDone?: boolean; quizBest?: number; stars?: number }>;
  dialogues: Record<string, { best: number; done: boolean }>;
  grammar: Record<string, { best: number; done: boolean }>;
  matchBest: Record<string, number>; // seconds, lower better
  totalAnswered: number;
  totalCorrect: number;
  sessionsDone: number;
  /* --- expansion fields (all optional in old saves) --- */
  favorites: string[]; // word ids
  favoritePhrases: string[]; // phrase french text
  dailyGoalXp: number | null; // 30 / 60 / 120
  onboarded: boolean;
  xpDay: string | null;
  xpToday: number;
  missionsDone: Record<string, string>; // missionId -> dayKey
  installDismissed: boolean;
  placementDone: boolean;
  unlockedUpTo: number; // path index unlocked by placement test
  stories: Record<string, { best: number; done: boolean }>;
  activities: Record<string, { best: number; done: boolean }>;
  /* --- methods lab fields (all optional in old saves) --- */
  mnemonics: Record<string, { emoji: string; text: string }>;
  mistakes: Mistake[];
  diary: DiaryEntry[];
  skillStats: Record<Skill, { answered: number; correct: number }>;
  xpHistory: Record<string, number>; // dayKey -> xp earned
  sprintBest: number;
  calibration: Calibration | null;
  studyPlan: { minutes: number; goal: string; createdDay: string } | null;
  focusSessions: number;
  /* --- verb / adjective master fields (all optional in old saves) --- */
  verbProgress: Record<string, WordProgress>;
  adjectiveProgress: Record<string, WordProgress>;
  favoriteOral: string[]; // oral entry ids
  /* --- apprendre à lire fields (all optional in old saves) --- */
  readingUnits: Record<string, { best: number; done: boolean; stars?: number }>;
  readingProgress: Record<string, WordProgress>;
  favoriteReading: string[]; // decoded/tricky word ids
  readingTexts: Record<string, { best: number; done: boolean; bestWpm?: number }>;
  /* --- décodeur universel + top-30 verbes (optional in old saves) --- */
  decoderHistory: string[]; // recently decoded words/phrases, newest first
  top30PlanStart: string | null; // dayKey the 5-per-day plan started
  top30DaysDone: Record<string, string>; // plan day "1".."6" -> dayKey completed
  /* --- scroll feed + notifications (optional in old saves) --- */
  scrollDay: string | null; // dayKey of scrollSeenToday counters
  scrollSeenToday: number;
  scrollCorrectToday: number;
  scrollTotal: number; // cards seen, all time
  scrollLiked: string[]; // feed card ids (double-tap ❤️)
  scrollSaved: string[]; // feed card ids (⭐ save)
  /** Fun story reading resume pointer: exact scene in the infinite stream. */
  scrollEpisode: ScrollEpisodeProgress | null;
  /** Reading counters for 📖 Histoires (optional in old saves). */
  storyReadDay: string | null;
  storyScenesToday: number;
  storyStoriesToday: number;
  storyScenesTotal: number;
  storyStoriesTotal: number;
  /** Ana kandwi cards: typed recall instead of answer choices. */
  scrollAnaTyped: boolean;
  notificationSettings: NotificationSettings;
  notificationLog: NotificationLogEntry[];
  /* --- games hub (optional in old saves) --- */
  /* --- real-life story seasons + personalization (optional in old saves) --- */
  profile: LearnerProfile | null;
  seasonChapters: Record<string, { best: number; done: boolean; stars?: number }>;
  seasonVocab: Record<string, WordProgress>; // chapterId:normalizedFr -> SRS
  gameBest: Record<string, number>; // gameId -> best score (higher better)
  gamesPlayed: number; // finished games, all time
  dailyGameDay: string | null; // dayKey the daily-game bonus was claimed
  bossWins: number; // Boss Battle victories
  /* --- guided learning + unified SRS (optional in old saves) --- */
  srs: Record<string, SrsEntry>;
  lastActivity: LastActivity | null;
  guidedSession: GuidedSessionState | null;
  learnedLog: { day: string; label: string; at: number }[];
  /** SRS ids first enrolled/learned today, for same-day recall (optional in old saves) */
  todayLearned: { day: string; ids: string[]; recalledIds: string[] };
  /* --- level curriculum map (optional in old saves) --- */
  /** unitId ("a1-1"…"b2-8") -> exit-check result; done = ≥4/5 */
  unitProgress: Record<string, UnitProgress>;
  /* --- ana li kandwi + category lessons (optional in old saves) --- */
  speakingProgress: Record<string, {
    best: number;
    done: boolean;
    modes: string[];
    /** Ana kandwi Scroll cards answered / correct (script mastery feed). */
    scrollAnswered?: number;
    scrollCorrect?: number;
    /** guided daily speaking block answered / correct */
    dailyAnswered?: number;
    dailyCorrect?: number;
  }>;
  scriptProfile: { prenom: string; metier: string; ville: string; experience: string; telephone: string };
  myScriptLines: Record<string, string>; // scriptId:lineId -> my edited version
  categoryLessons: Record<string, { done: boolean; best: number }>; // lessonId -> result
  /* --- décrocher un entretien (optional in old saves) --- */
  entretienProgress: Record<string, { best: number; done: boolean; attempts: number; readDone?: boolean }>;
  /** visa status is opt-in only; "" = unset (never assumed) */
  entretienProfile: { visaStatus: "" | "vls-ts-etudiant-valide" | "autre"; disponibilites: string };
  entretienResume: { dialogueId: string; step: number; scores: number[] } | null;
  /* --- قاموسي personal dictionary (optional in old saves) --- */
  myDictionary: Record<string, DictionaryEntry>;
  /* --- soul: companion / ritual / Paris world (optional in old saves) --- */
  soul: SoulState;
  /* --- onboarding + admin (optional in old saves) --- */
  /** gentle account prompt already shown/dismissed (once only) */
  accountPromptSeen: boolean;
  /** admin reset / set-level epoch: a higher epoch state wins wholesale in sync merge */
  adminEpoch: number;
  /* --- identity: the app is about the signed-in user (optional in old saves) --- */
  /** «الاسم ديالي» editable name; wins over the account name everywhere */
  /* --- فرنسية الشارع والعبارات (optional in old saves) --- */
  streetProgress: Record<string, { best: number; done: boolean; attempts: number }>;
  streetSeen: string[]; // street phrase ids marked known / enrolled
  streetStoriesProgress: Record<string, { best: number; done: boolean; attempts: number }>;
  streetMissionDone: Record<string, string>; // dayKey -> street phrase id
  streetSimProgress: Record<string, { best: number; done: boolean; attempts: number }>;
  streetSeasonProgress: Record<string, { best: number; done: boolean; attempts: number }>;
  streetMissionReports: Record<string, string>; // mission id -> report-back note (dayKey prefixed)
  streetChoices: Record<string, string>; // episode/scene flag -> chosen flag
  /* --- street speaking method + book (optional in old saves) --- */
  /** phrase id -> production stage 0 understand,1 say in training,2 say fast unseen,3 use outside */
  streetPhraseStage: Record<string, number>;
  streetSessionDone: Record<string, { score: number; total: number; fast: number }>;
  streetBookProgress: Record<string, { paragraph: number; done: boolean; best: number }>;
  streetBookBookmark: { chapterId: string; paragraph: number } | null;
  /* --- street pedagogy skills (optional in old saves) --- */
  streetSkillProgress: Record<string, { best: number; done: boolean; attempts: number }>;
  /* --- Anime City arcade (optional in old saves) --- */
  animeCity: AnimeCityState;
  customName: string;
  /** Google/Firebase display name, remembered for personalization + sync */
  accountName: string;
  /** signed-in e-mail, remembered for the name fallback + sync */
  accountEmail: string;
}

/** Living-app state: daily ritual, district unlock scenes, story choices. */
export interface SoulState {
  /** dayKey -> real-life mission id completed that day */
  missionDone: Record<string, string>;
  /** dayKeys where قهوة الصباح was taken */
  coffeeDays: string[];
  /** district ids whose unlock scene was already shown */
  seenDistricts: string[];
  /** story decision key -> who remembers it + callback line */
  choices: Record<string, { character: string; line: string; at: number }>;
  /** last dayKey the app was opened (first-open-of-day detection) */
  lastSeenDay: string | null;
}

export const emptySoul: SoulState = {
  missionDone: {}, coffeeDays: [], seenDistricts: [], choices: {}, lastSeenDay: null,
};

export interface DictionaryEntry {
  id: string;
  /** canonical headword, e.g. "nettoyage", "rappeler", "ponctuel" */
  fr: string;
  pos: string; // verbe / adjectif / nom / expression / mot…
  darija: string;
  english: string;
  defFr: string;
  example?: string;
  source?: string;
  addedAt: number;
  /** true when saved from an unknown word (honest candidate, gloss pending) */
  candidate?: boolean;
}

export interface ScrollEpisodeProgress {
  episodeId: string;
  /** scene index inside the current story (legacy name kept for old saves) */
  cardIndex: number;
  /** how many times the 53-story pool has looped (0 = first pass) */
  cycle?: number;
  /** decision scene key -> chosen option index (optional, never blocks) */
  decisions: Record<string, number>;
  /** legacy gated answers from the old episode UX; kept for migration */
  answers: Record<string, boolean>;
  answered: number;
  correct: number;
  updatedAt: number;
  completedAt?: number;
}

export interface UnitProgress {
  done: boolean;
  /** best exit-check score, number correct (0..5) */
  best: number;
  /** epoch ms of the last attempt */
  at?: number;
}

/** Topics a memorization notification can draw from. */
export type NotificationTopic = "conversations" | "verbes" | "adjectifs" | "oral" | "lecture" | "histoires";
export const NOTIFICATION_TOPICS: NotificationTopic[] = ["conversations", "verbes", "adjectifs", "oral", "lecture", "histoires"];

export interface NotificationSettings {
  enabled: boolean;
  topics: Record<NotificationTopic, boolean>;
  /** 1, 2 or 3 notifications per day (hard cap, no spam). */
  perDay: 1 | 2 | 3;
  /** Local "HH:MM" times; the first `perDay` are used. */
  times: string[];
  quietStart: string; // "HH:MM" — no notifications at/after this…
  quietEnd: string; // …until this time next morning
  /** Dedupe: "dayKey|itemKey" pairs already notified (capped). */
  sentKeys: string[];
}

export interface NotificationLogEntry {
  id: string;
  day: string;
  topic: NotificationTopic | "streak";
  title: string;
  body: string;
  url: string;
  at: number;
}

export const defaultNotificationSettings: NotificationSettings = {
  enabled: false,
  topics: { conversations: true, verbes: true, adjectifs: true, oral: true, lecture: true, histoires: true },
  perDay: 2,
  times: ["09:00", "19:00", "13:00"],
  quietStart: "22:00",
  quietEnd: "08:00",
  sentKeys: [],
};

export const emptyProgress: ProgressState = {
  xp: 0,
  helpLang: "darija",
  streakCount: 0,
  streakLastDay: null,
  dailyDoneDay: null,
  words: {},
  units: {},
  dialogues: {},
  grammar: {},
  matchBest: {},
  totalAnswered: 0,
  totalCorrect: 0,
  sessionsDone: 0,
  favorites: [],
  favoritePhrases: [],
  dailyGoalXp: null,
  onboarded: false,
  xpDay: null,
  xpToday: 0,
  missionsDone: {},
  installDismissed: false,
  placementDone: false,
  unlockedUpTo: 1,
  stories: {},
  activities: {},
  mnemonics: {},
  mistakes: [],
  diary: [],
  skillStats: {
    vocabulaire: { answered: 0, correct: 0 },
    grammaire: { answered: 0, correct: 0 },
    oral: { answered: 0, correct: 0 },
    conversation: { answered: 0, correct: 0 },
    lecture: { answered: 0, correct: 0 },
    ecriture: { answered: 0, correct: 0 },
  },
  xpHistory: {},
  sprintBest: 0,
  calibration: null,
  studyPlan: null,
  focusSessions: 0,
  verbProgress: {},
  adjectiveProgress: {},
  favoriteOral: [],
  readingUnits: {},
  readingProgress: {},
  favoriteReading: [],
  readingTexts: {},
  decoderHistory: [],
  top30PlanStart: null,
  top30DaysDone: {},
  scrollDay: null,
  scrollSeenToday: 0,
  scrollCorrectToday: 0,
  scrollTotal: 0,
  scrollLiked: [],
  scrollSaved: [],
  scrollEpisode: null,
  storyReadDay: null,
  storyScenesToday: 0,
  storyStoriesToday: 0,
  storyScenesTotal: 0,
  storyStoriesTotal: 0,
  scrollAnaTyped: false,
  notificationSettings: { ...defaultNotificationSettings, topics: { ...defaultNotificationSettings.topics }, times: [...defaultNotificationSettings.times], sentKeys: [] },
  notificationLog: [],
  profile: null,
  seasonChapters: {},
  seasonVocab: {},
  gameBest: {},
  gamesPlayed: 0,
  dailyGameDay: null,
  bossWins: 0,
  srs: {},
  lastActivity: null,
  guidedSession: null,
  learnedLog: [],
  todayLearned: { day: "", ids: [], recalledIds: [] },
  unitProgress: {},
  speakingProgress: {},
  scriptProfile: { prenom: "", metier: "", ville: "", experience: "", telephone: "" },
  myScriptLines: {},
  categoryLessons: {},
  entretienProgress: {},
  entretienProfile: { visaStatus: "", disponibilites: "" },
  entretienResume: null,
  myDictionary: {},
  soul: { missionDone: {}, coffeeDays: [], seenDistricts: [], choices: {}, lastSeenDay: null },
  streetProgress: {},
  streetSeen: [],
  streetStoriesProgress: {},
  streetMissionDone: {},
  streetSimProgress: {},
  streetSeasonProgress: {},
  streetMissionReports: {},
  streetChoices: {},
  streetPhraseStage: {},
  streetSessionDone: {},
  streetBookProgress: {},
  streetBookBookmark: null,
  streetSkillProgress: {},
  animeCity: { ...emptyAnimeCity },
  accountPromptSeen: false,
  adminEpoch: 0,
  customName: "",
  accountName: "",
  accountEmail: "",
};

/**
 * Privacy fictionalization migration: older saves may carry the previous
 * (real) character names in profile fields, story/dialogue ids, SRS cards,
 * favorites, resume pointers and free text. Rewrite them to the fictional
 * Adam/Lina on load so no progress is lost and nothing real is kept.
 * Old names are assembled dynamically so they never appear in source.
 */
const OLD_NAMES: [RegExp, string][] = [
  [new RegExp(`(?<![A-Za-zÀ-ÿ])${["Kha", "oula"].join("")}(?![A-Za-zÀ-ÿ])`, "g"), "Lina"],
  [new RegExp(`(?<![A-Za-zÀ-ÿ])${["kha", "oula"].join("")}(?![A-Za-zÀ-ÿ])`, "g"), "lina"],
  [new RegExp(`(?<![A-Za-zÀ-ÿ])${["Am", "ine"].join("")}(?![A-Za-zÀ-ÿ])`, "g"), "Adam"],
  [new RegExp(`(?<![A-Za-zÀ-ÿ])${["am", "ine"].join("")}(?![A-Za-zÀ-ÿ])`, "g"), "adam"],
];

function fictionalizeSave(value: unknown, depth = 0): unknown {
  if (depth > 12) return value;
  if (typeof value === "string") {
    let out = value;
    for (const [re, to] of OLD_NAMES) out = out.replace(re, to);
    return out;
  }
  if (Array.isArray(value)) return value.map((v) => fictionalizeSave(v, depth + 1));
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      const key = fictionalizeSave(k, depth + 1) as string;
      // on collision keep the already-present (new-name) entry
      if (!(key in out)) out[key] = fictionalizeSave(v, depth + 1);
    }
    return out;
  }
  return value;
}

/** Merge a parsed (possibly old-shape) save over defaults; never throws. */
export function mergeProgress(parsed: unknown): ProgressState {
  if (!parsed || typeof parsed !== "object") return { ...emptyProgress };
  const p = fictionalizeSave(parsed) as Partial<ProgressState>;
  // Identity fields carry the user's OWN account/profile name (set by them,
  // shown back to them) — never fictionalized away.
  const raw = parsed as Partial<ProgressState>;
  for (const k of ["customName", "accountName", "accountEmail"] as const) {
    if (typeof raw[k] === "string") p[k] = raw[k];
  }
  const merged: ProgressState = { ...emptyProgress, ...p };
  // guard array/object fields against corrupted or old saves
  if (!Array.isArray(merged.favorites)) merged.favorites = [];
  if (!Array.isArray(merged.favoritePhrases)) merged.favoritePhrases = [];
  if (!Array.isArray(merged.mistakes)) merged.mistakes = [];
  if (!Array.isArray(merged.diary)) merged.diary = [];
  if (!Array.isArray(merged.favoriteOral)) merged.favoriteOral = [];
  if (!Array.isArray(merged.favoriteReading)) merged.favoriteReading = [];
  if (!Array.isArray(merged.decoderHistory)) merged.decoderHistory = [];
  merged.decoderHistory = merged.decoderHistory.filter((w) => typeof w === "string").slice(0, 30);
  if (typeof merged.top30PlanStart !== "string") merged.top30PlanStart = null;
  for (const k of ["words", "units", "dialogues", "grammar", "matchBest", "missionsDone", "stories", "activities", "mnemonics", "xpHistory", "verbProgress", "adjectiveProgress", "readingUnits", "readingProgress", "readingTexts", "top30DaysDone", "seasonChapters", "seasonVocab"] as const) {
    if (!merged[k] || typeof merged[k] !== "object" || Array.isArray(merged[k])) {
      (merged as unknown as Record<string, unknown>)[k] = {};
    }
  }
  // skill stats: fill any missing skill from defaults
  const rawSkills = (merged.skillStats ?? {}) as Partial<Record<Skill, { answered: number; correct: number }>>;
  merged.skillStats = { ...emptyProgress.skillStats };
  for (const skill of SKILLS) {
    const v = rawSkills[skill];
    if (v && typeof v.answered === "number" && typeof v.correct === "number") merged.skillStats[skill] = v;
  }
  if (typeof merged.sprintBest !== "number" || Number.isNaN(merged.sprintBest)) merged.sprintBest = 0;
  if (typeof merged.focusSessions !== "number" || Number.isNaN(merged.focusSessions)) merged.focusSessions = 0;
  if (!merged.calibration || typeof merged.calibration !== "object") merged.calibration = null;
  if (!merged.studyPlan || typeof merged.studyPlan !== "object") merged.studyPlan = null;
  // SRS migration: old words without dueAt become due from lastSeen + interval
  for (const w of Object.values(merged.words)) {
    if (w && typeof w === "object" && w.seen > 0 && typeof w.dueAt !== "number") {
      w.dueAt = (w.lastSeen || Date.now()) + srsIntervalMs(w.box || 1, true);
    }
  }
  if (typeof merged.xp !== "number" || Number.isNaN(merged.xp)) merged.xp = 0;
  if (merged.helpLang !== "darija" && merged.helpLang !== "english" && merged.helpLang !== "francais") merged.helpLang = "darija";
  // scroll feed counters / likes / saves
  if (typeof merged.scrollDay !== "string") merged.scrollDay = null;
  for (const k of ["scrollSeenToday", "scrollCorrectToday", "scrollTotal"] as const) {
    if (typeof merged[k] !== "number" || Number.isNaN(merged[k]) || merged[k] < 0) merged[k] = 0;
  }
  if (!Array.isArray(merged.scrollLiked)) merged.scrollLiked = [];
  if (!Array.isArray(merged.scrollSaved)) merged.scrollSaved = [];
  merged.scrollLiked = merged.scrollLiked.filter((x) => typeof x === "string").slice(0, 300);
  merged.scrollSaved = merged.scrollSaved.filter((x) => typeof x === "string").slice(0, 300);
  merged.scrollEpisode = mergeScrollEpisode(merged.scrollEpisode);
  if (typeof merged.storyReadDay !== "string") merged.storyReadDay = null;
  for (const k of ["storyScenesToday", "storyStoriesToday", "storyScenesTotal", "storyStoriesTotal"] as const) {
    if (typeof merged[k] !== "number" || !Number.isFinite(merged[k]) || merged[k] < 0) merged[k] = 0;
    else merged[k] = Math.floor(merged[k]);
  }
  merged.scrollAnaTyped = merged.scrollAnaTyped === true;
  merged.notificationSettings = mergeNotificationSettings(merged.notificationSettings);
  if (!Array.isArray(merged.notificationLog)) merged.notificationLog = [];
  merged.notificationLog = merged.notificationLog
    .filter((e) => e && typeof e === "object" && typeof e.title === "string" && typeof e.at === "number")
    .slice(0, 30);
  // games hub: best scores + counters, junk-safe
  if (!merged.gameBest || typeof merged.gameBest !== "object" || Array.isArray(merged.gameBest)) merged.gameBest = {};
  merged.gameBest = Object.fromEntries(
    Object.entries(merged.gameBest).filter(
      ([, v]) => typeof v === "number" && Number.isFinite(v) && v >= 0,
    ),
  );
  for (const k of ["gamesPlayed", "bossWins"] as const) {
    if (typeof merged[k] !== "number" || !Number.isFinite(merged[k]) || merged[k] < 0) merged[k] = 0;
    else merged[k] = Math.floor(merged[k]);
  }
  if (typeof merged.dailyGameDay !== "string") merged.dailyGameDay = null;
  merged.profile = mergeProfile(merged.profile);
  // guided learning: junk-safe SRS queue / resume pointer / session / log
  if (!merged.srs || typeof merged.srs !== "object" || Array.isArray(merged.srs)) merged.srs = {};
  merged.srs = Object.fromEntries(Object.entries(merged.srs).filter(([, e]) =>
    e && typeof e === "object" && typeof e.front === "string" && typeof e.back === "string" &&
    typeof e.dueAt === "number" && Number.isFinite(e.dueAt)));
  if (!merged.lastActivity || typeof merged.lastActivity !== "object" ||
      typeof merged.lastActivity.view !== "string" || typeof merged.lastActivity.title !== "string") {
    merged.lastActivity = null;
  }
  if (!merged.guidedSession || typeof merged.guidedSession !== "object" ||
      typeof merged.guidedSession.day !== "string") merged.guidedSession = null;
  if (!Array.isArray(merged.learnedLog)) merged.learnedLog = [];
  merged.learnedLog = merged.learnedLog.filter((e) => e && typeof e.label === "string" && typeof e.day === "string").slice(-200);
  const tl = (merged.todayLearned ?? {}) as Partial<ProgressState["todayLearned"]>;
  merged.todayLearned = {
    day: typeof tl.day === "string" ? tl.day : "",
    ids: Array.isArray(tl.ids) ? [...new Set(tl.ids.filter((x): x is string => typeof x === "string"))].slice(0, 200) : [],
    recalledIds: Array.isArray(tl.recalledIds) ? [...new Set(tl.recalledIds.filter((x): x is string => typeof x === "string"))].slice(0, 200) : [],
  };
  if (merged.guidedSession && !["review", "continue", "speaking", "recall", "done"].includes(merged.guidedSession.phase)) {
    merged.guidedSession = { ...merged.guidedSession, phase: "review" };
  }
  merged.unitProgress = mergeUnitProgress(merged.unitProgress);
  // ana li kandwi + category lessons: junk-safe
  for (const k of ["speakingProgress", "myScriptLines", "categoryLessons"] as const) {
    if (!merged[k] || typeof merged[k] !== "object" || Array.isArray(merged[k])) {
      (merged as unknown as Record<string, unknown>)[k] = {};
    }
  }
  merged.speakingProgress = Object.fromEntries(
    Object.entries(merged.speakingProgress)
      .filter(([, v]) => v && typeof v === "object" && !Array.isArray(v))
      .map(([id, v]) => {
        const r = v as { best?: unknown; done?: unknown; modes?: unknown; scrollAnswered?: unknown; scrollCorrect?: unknown; dailyAnswered?: unknown; dailyCorrect?: unknown };
        const scrollAnswered = typeof r.scrollAnswered === "number" && Number.isFinite(r.scrollAnswered)
          ? Math.max(0, Math.floor(r.scrollAnswered)) : 0;
        const scrollCorrect = typeof r.scrollCorrect === "number" && Number.isFinite(r.scrollCorrect)
          ? Math.min(scrollAnswered, Math.max(0, Math.floor(r.scrollCorrect))) : 0;
        return [id, {
          best: typeof r.best === "number" && Number.isFinite(r.best) ? Math.min(100, Math.max(0, Math.round(r.best))) : 0,
          done: r.done === true,
          modes: Array.isArray(r.modes) ? r.modes.filter((m): m is string => typeof m === "string").slice(0, 12) : [],
          scrollAnswered,
          scrollCorrect,
          dailyAnswered: typeof r.dailyAnswered === "number" && Number.isFinite(r.dailyAnswered) ? Math.max(0, Math.floor(r.dailyAnswered)) : 0,
          dailyCorrect: typeof r.dailyCorrect === "number" && Number.isFinite(r.dailyCorrect) ? Math.max(0, Math.floor(r.dailyCorrect)) : 0,
        }];
      }),
  );
  merged.myScriptLines = Object.fromEntries(
    Object.entries(merged.myScriptLines).filter(([, v]) => typeof v === "string"),
  );
  const sp = (merged.scriptProfile ?? {}) as Partial<ProgressState["scriptProfile"]>;
  merged.scriptProfile = {
    prenom: typeof sp.prenom === "string" ? sp.prenom.slice(0, 40) : "",
    metier: typeof sp.metier === "string" ? sp.metier.slice(0, 60) : "",
    ville: typeof sp.ville === "string" ? sp.ville.slice(0, 40) : "",
    experience: typeof sp.experience === "string" ? sp.experience.slice(0, 80) : "",
    telephone: typeof sp.telephone === "string" ? sp.telephone.slice(0, 30) : "",
  };
  // décrocher un entretien: junk-safe, visa opt-in never assumed
  if (!merged.entretienProgress || typeof merged.entretienProgress !== "object" || Array.isArray(merged.entretienProgress)) {
    merged.entretienProgress = {};
  }
  merged.entretienProgress = Object.fromEntries(
    Object.entries(merged.entretienProgress)
      .filter(([, v]) => v && typeof v === "object" && !Array.isArray(v))
      .map(([id, v]) => {
        const r = v as { best?: unknown; done?: unknown; attempts?: unknown; readDone?: unknown };
        return [id, {
          best: typeof r.best === "number" && Number.isFinite(r.best) ? Math.min(100, Math.max(0, Math.round(r.best))) : 0,
          done: r.done === true,
          attempts: typeof r.attempts === "number" && Number.isFinite(r.attempts) ? Math.max(0, Math.floor(r.attempts)) : 0,
          readDone: r.readDone === true,
        }];
      }),
  );
  const ep = (merged.entretienProfile ?? {}) as Partial<ProgressState["entretienProfile"]>;
  merged.entretienProfile = {
    visaStatus: ep.visaStatus === "vls-ts-etudiant-valide" || ep.visaStatus === "autre" ? ep.visaStatus : "",
    disponibilites: typeof ep.disponibilites === "string" ? ep.disponibilites.slice(0, 160) : "",
  };
  const er = merged.entretienResume as ProgressState["entretienResume"];
  merged.entretienResume =
    er && typeof er === "object" && typeof er.dialogueId === "string" && er.dialogueId.trim()
      ? {
          dialogueId: er.dialogueId.slice(0, 80),
          step: typeof er.step === "number" && Number.isFinite(er.step) ? Math.min(40, Math.max(0, Math.floor(er.step))) : 0,
          scores: Array.isArray(er.scores)
            ? er.scores.filter((x): x is number => typeof x === "number" && Number.isFinite(x)).map((x) => Math.min(1, Math.max(0, x))).slice(0, 40)
            : [],
        }
      : null;
  // street French: junk-safe progress
  for (const k of ["streetProgress", "streetStoriesProgress", "streetSimProgress", "streetSeasonProgress", "streetSkillProgress"] as const) {
    if (!merged[k] || typeof merged[k] !== "object" || Array.isArray(merged[k])) {
      (merged as unknown as Record<string, unknown>)[k] = {};
    }
    merged[k] = Object.fromEntries(
      Object.entries(merged[k])
        .filter(([, v]) => v && typeof v === "object" && !Array.isArray(v))
        .map(([id, v]) => {
          const r = v as { best?: unknown; done?: unknown; attempts?: unknown };
          return [id.slice(0, 80), {
            best: typeof r.best === "number" && Number.isFinite(r.best) ? Math.min(100, Math.max(0, Math.round(r.best))) : 0,
            done: r.done === true,
            attempts: typeof r.attempts === "number" && Number.isFinite(r.attempts) ? Math.max(0, Math.floor(r.attempts)) : 0,
          }];
        }),
    );
  }
  if (!Array.isArray(merged.streetSeen)) merged.streetSeen = [];
  merged.streetSeen = [...new Set(merged.streetSeen.filter((x): x is string => typeof x === "string"))].slice(0, 2000);
  if (!merged.streetMissionDone || typeof merged.streetMissionDone !== "object" || Array.isArray(merged.streetMissionDone)) merged.streetMissionDone = {};
  merged.streetMissionDone = Object.fromEntries(
    Object.entries(merged.streetMissionDone).filter(([k, v]) => /^\d{4}-\d{2}-\d{2}$/.test(k) && typeof v === "string").slice(-120),
  );
  for (const k of ["streetMissionReports", "streetChoices"] as const) {
    if (!merged[k] || typeof merged[k] !== "object" || Array.isArray(merged[k])) merged[k] = {};
    merged[k] = Object.fromEntries(
      Object.entries(merged[k]).filter(([a,b]) => typeof a === "string" && typeof b === "string").map(([a,b]) => [a.slice(0,120), (b as string).slice(0,500)]).slice(-300),
    );
  }
  // street method + book: junk-safe
  if (!merged.streetPhraseStage || typeof merged.streetPhraseStage !== "object" || Array.isArray(merged.streetPhraseStage)) merged.streetPhraseStage = {};
  merged.streetPhraseStage = Object.fromEntries(Object.entries(merged.streetPhraseStage)
    .filter(([k,v]) => typeof k === "string" && typeof v === "number" && Number.isFinite(v))
    .map(([k,v]) => [k.slice(0,120), Math.min(3, Math.max(0, Math.floor(v as number)))]).slice(-3000));
  if (!merged.streetSessionDone || typeof merged.streetSessionDone !== "object" || Array.isArray(merged.streetSessionDone)) merged.streetSessionDone = {};
  merged.streetSessionDone = Object.fromEntries(Object.entries(merged.streetSessionDone)
    .filter(([k,v]) => /^\d{4}-\d{2}-\d{2}$/.test(k) && !!v && typeof v === "object")
    .map(([k,v]) => { const r=v as {score?:unknown;total?:unknown;fast?:unknown}; const n=(x:unknown)=>typeof x==="number"&&Number.isFinite(x)?Math.max(0,Math.floor(x)):0;
      return [k,{score:n(r.score),total:n(r.total),fast:n(r.fast)}]; }).slice(-180));
  if (!merged.streetBookProgress || typeof merged.streetBookProgress !== "object" || Array.isArray(merged.streetBookProgress)) merged.streetBookProgress = {};
  merged.streetBookProgress = Object.fromEntries(Object.entries(merged.streetBookProgress)
    .filter(([k,v]) => typeof k === "string" && !!v && typeof v === "object")
    .map(([k,v]) => { const r=v as {paragraph?:unknown;done?:unknown;best?:unknown};
      return [k.slice(0,80),{paragraph:typeof r.paragraph==="number"&&Number.isFinite(r.paragraph)?Math.max(0,Math.floor(r.paragraph)):0,
        done:r.done===true,best:typeof r.best==="number"&&Number.isFinite(r.best)?Math.min(100,Math.max(0,Math.round(r.best))):0}]; }).slice(-60));
  const bm = merged.streetBookBookmark as ProgressState["streetBookBookmark"];
  merged.streetBookBookmark = bm && typeof bm === "object" && typeof bm.chapterId === "string" && bm.chapterId.trim()
    ? { chapterId: bm.chapterId.slice(0,80), paragraph: typeof bm.paragraph === "number" && Number.isFinite(bm.paragraph) ? Math.max(0,Math.floor(bm.paragraph)) : 0 }
    : null;
  // قاموسي: junk-safe personal dictionary
  if (!merged.myDictionary || typeof merged.myDictionary !== "object" || Array.isArray(merged.myDictionary)) {
    merged.myDictionary = {};
  }
  merged.myDictionary = Object.fromEntries(
    Object.entries(merged.myDictionary)
      .filter(([, v]) => v && typeof v === "object" && !Array.isArray(v) && typeof (v as DictionaryEntry).fr === "string" && (v as DictionaryEntry).fr.trim())
      .slice(0, 2000)
      .map(([id, v]) => {
        const r = v as Partial<DictionaryEntry>;
        const str = (x: unknown, max: number) => (typeof x === "string" ? x.slice(0, max) : "");
        return [id.slice(0, 120), {
          id: id.slice(0, 120),
          fr: str(r.fr, 120),
          pos: str(r.pos, 30) || "mot",
          darija: str(r.darija, 300),
          english: str(r.english, 300),
          defFr: str(r.defFr, 400),
          ...(str(r.example, 300) ? { example: str(r.example, 300) } : {}),
          ...(str(r.source, 160) ? { source: str(r.source, 160) } : {}),
          addedAt: typeof r.addedAt === "number" && Number.isFinite(r.addedAt) ? r.addedAt : 0,
          ...(r.candidate === true ? { candidate: true } : {}),
        } satisfies DictionaryEntry];
      }),
  );
  merged.soul = mergeSoul(merged.soul);
  for (const k of ["customName", "accountName", "accountEmail"] as const) {
    merged[k] = typeof merged[k] === "string" ? merged[k].replace(/\s+/g, " ").trim().slice(0, 80) : "";
  }
  merged.accountPromptSeen = merged.accountPromptSeen === true;
  merged.adminEpoch =
    typeof merged.adminEpoch === "number" && Number.isFinite(merged.adminEpoch) && merged.adminEpoch > 0
      ? Math.floor(merged.adminEpoch) : 0;
  merged.onboarded = merged.onboarded === true;
  merged.animeCity = mergeAnimeCity(merged.animeCity);
  return merged;
}

/** Validate/repair soul state from any (old/junk) save; never throws. */
export function mergeSoul(raw: unknown): SoulState {
  const out: SoulState = { missionDone: {}, coffeeDays: [], seenDistricts: [], choices: {}, lastSeenDay: null };
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
  const r = raw as Partial<SoulState>;
  const dayRe = /^\d{4}-\d{2}-\d{2}$/;
  if (r.missionDone && typeof r.missionDone === "object" && !Array.isArray(r.missionDone)) {
    for (const [k, v] of Object.entries(r.missionDone).slice(-120)) {
      if (dayRe.test(k) && typeof v === "string" && v.trim()) out.missionDone[k] = v.slice(0, 60);
    }
  }
  if (Array.isArray(r.coffeeDays)) {
    out.coffeeDays = [...new Set(r.coffeeDays.filter((d): d is string => typeof d === "string" && dayRe.test(d)))].slice(-120);
  }
  if (Array.isArray(r.seenDistricts)) {
    out.seenDistricts = [...new Set(r.seenDistricts.filter((d): d is string => typeof d === "string" && !!d.trim()))].slice(0, 32);
  }
  if (r.choices && typeof r.choices === "object" && !Array.isArray(r.choices)) {
    for (const [k, v] of Object.entries(r.choices).slice(-96)) {
      if (v && typeof v === "object" && typeof v.character === "string" && typeof v.line === "string") {
        out.choices[k.slice(0, 120)] = {
          character: v.character.slice(0, 40), line: v.line.slice(0, 240),
          at: typeof v.at === "number" && Number.isFinite(v.at) ? v.at : 0,
        };
      }
    }
  }
  out.lastSeenDay = typeof r.lastSeenDay === "string" && dayRe.test(r.lastSeenDay) ? r.lastSeenDay : null;
  return out;
}

/** Validate/repair story-reading resume state from any (old/junk) save. */
export function mergeScrollEpisode(raw: unknown): ScrollEpisodeProgress | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const r = raw as Partial<ScrollEpisodeProgress>;
  if (typeof r.episodeId !== "string" || !r.episodeId.trim()) return null;
  const cleanCount = (v: unknown, max = 40) =>
    typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(0, Math.floor(v))) : 0;
  const decisions: Record<string, number> = {};
  if (r.decisions && typeof r.decisions === "object" && !Array.isArray(r.decisions)) {
    for (const [k, v] of Object.entries(r.decisions).slice(-96)) {
      if (typeof v === "number" && Number.isFinite(v)) decisions[k] = Math.min(5, Math.max(0, Math.floor(v)));
    }
  }
  const answers: Record<string, boolean> = {};
  if (r.answers && typeof r.answers === "object" && !Array.isArray(r.answers)) {
    for (const [k, v] of Object.entries(r.answers).slice(-96)) {
      if (typeof v === "boolean") answers[k] = v;
    }
  }
  const answered = Math.max(cleanCount(r.answered), Object.keys(answers).length);
  const correct = Math.min(answered, Math.max(cleanCount(r.correct), Object.values(answers).filter(Boolean).length));
  return {
    episodeId: r.episodeId.slice(0, 120),
    cardIndex: cleanCount(r.cardIndex, 60),
    cycle: cleanCount((r as { cycle?: unknown }).cycle, 999),
    decisions,
    answers,
    answered,
    correct,
    updatedAt: typeof r.updatedAt === "number" && Number.isFinite(r.updatedAt) ? r.updatedAt : 0,
    ...(typeof r.completedAt === "number" && Number.isFinite(r.completedAt) && r.completedAt > 0
      ? { completedAt: r.completedAt }
      : {}),
  };
}

/** Validate/repair curriculum unit progress from any (old/junk) save. */
export function mergeUnitProgress(raw: unknown): Record<string, UnitProgress> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const out: Record<string, UnitProgress> = {};
  for (const [unitId, v] of Object.entries(raw as Record<string, unknown>)) {
    if (!v || typeof v !== "object" || Array.isArray(v)) continue;
    const r = v as Partial<UnitProgress>;
    const best = typeof r.best === "number" && Number.isFinite(r.best)
      ? Math.min(5, Math.max(0, Math.floor(r.best)))
      : 0;
    out[unitId] = {
      // done only sticks when the recorded best really clears the ≥4/5 bar
      done: r.done === true && best >= 4,
      best,
      ...(typeof r.at === "number" && Number.isFinite(r.at) && r.at > 0 ? { at: r.at } : {}),
    };
  }
  return out;
}

/**
 * Record a curriculum exit-check result. Done at ≥4/5 (scaled: ≥80% of total).
 * Best score and done never go backwards on a weaker retry.
 */
export function withUnitResult(
  state: ProgressState,
  unitId: string,
  correct: number,
  total: number,
  now: number = Date.now(),
): ProgressState {
  const safeTotal = Number.isFinite(total) && total > 0 ? Math.floor(total) : 5;
  const safeCorrect = Number.isFinite(correct)
    ? Math.min(safeTotal, Math.max(0, Math.floor(correct)))
    : 0;
  const prev = state.unitProgress?.[unitId];
  return {
    ...state,
    unitProgress: {
      ...(state.unitProgress ?? {}),
      [unitId]: {
        done: (prev?.done ?? false) || safeCorrect >= Math.ceil(safeTotal * 0.8),
        best: Math.max(prev?.best ?? 0, safeCorrect),
        at: now,
      },
    },
  };
}

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
export function isValidTime(value: unknown): value is string {
  return typeof value === "string" && TIME_RE.test(value);
}

/** Validate/repair notification settings from any (old/junk) save. */
export function mergeNotificationSettings(raw: unknown): NotificationSettings {
  const base: NotificationSettings = {
    ...defaultNotificationSettings,
    topics: { ...defaultNotificationSettings.topics },
    times: [...defaultNotificationSettings.times],
    sentKeys: [],
  };
  if (!raw || typeof raw !== "object") return base;
  const r = raw as Partial<NotificationSettings>;
  base.enabled = r.enabled === true;
  if (r.topics && typeof r.topics === "object") {
    for (const topic of NOTIFICATION_TOPICS) {
      if (typeof r.topics[topic] === "boolean") base.topics[topic] = r.topics[topic];
    }
  }
  if (r.perDay === 1 || r.perDay === 2 || r.perDay === 3) base.perDay = r.perDay;
  if (Array.isArray(r.times)) {
    const times = r.times.filter(isValidTime).slice(0, 3);
    if (times.length > 0) base.times = [...times, ...base.times].slice(0, 3);
  }
  if (isValidTime(r.quietStart)) base.quietStart = r.quietStart;
  if (isValidTime(r.quietEnd)) base.quietEnd = r.quietEnd;
  if (Array.isArray(r.sentKeys)) base.sentKeys = r.sentKeys.filter((x) => typeof x === "string").slice(0, 90);
  return base;
}

const PATH_IDS = ["emploi", "restaurant", "hotel", "retail", "logistique", "etudiant", "quotidien"] as const;
const LEVEL_IDS = ["A1", "A2", "B1", "B2"] as const;
const GOAL_IDS = ["travail", "parler-travail", "quotidien", "etudes", "delf", "amis"] as const;

/** Validate/repair learner profile from any (old/junk) save. */
export function mergeProfile(raw: unknown): LearnerProfile | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Partial<LearnerProfile>;
  if (!PATH_IDS.includes(r.path as PathId)) return null;
  const level = LEVEL_IDS.includes(r.level as LearnerLevel) ? (r.level as LearnerLevel) : "A1";
  const goals = Array.isArray(r.goals)
    ? [...new Set(r.goals.filter((g): g is GoalId => GOAL_IDS.includes(g as GoalId)))]
    : [];
  return {
    path: r.path as PathId,
    level,
    goals,
    gloss: r.gloss === "light" || r.gloss === "full" ? r.gloss : level === "A1" || level === "A2" ? "full" : "light",
    setAt: typeof r.setAt === "number" && Number.isFinite(r.setAt) ? r.setAt : 0,
  };
}

export function withProfile(state: ProgressState, profile: LearnerProfile | null): ProgressState {
  return { ...state, profile };
}

export function withSeasonChapter(state: ProgressState, chapterId: string, pct: number): ProgressState {
  const prev = state.seasonChapters?.[chapterId];
  return {
    ...state,
    seasonChapters: {
      ...(state.seasonChapters ?? {}),
      [chapterId]: {
        best: Math.max(prev?.best ?? 0, pct),
        done: true,
        stars: Math.max(prev?.stars ?? 0, starsForScore(pct)),
      },
    },
    sessionsDone: state.sessionsDone + 1,
  };
}

/** SRS result for a chapter vocab item (key: chapterId:normalizedFr). */
export function withSeasonVocabResult(
  state: ProgressState,
  key: string,
  correct: boolean,
  now: number = Date.now(),
): ProgressState {
  const prev: WordProgress = state.seasonVocab?.[key] ?? { box: 1, seen: 0, correct: 0, wrong: 0, lastSeen: 0 };
  const newBox = correct ? Math.min(5, prev.box + 1) : 1;
  return {
    ...state,
    seasonVocab: {
      ...(state.seasonVocab ?? {}),
      [key]: {
        box: newBox,
        seen: prev.seen + 1,
        correct: prev.correct + (correct ? 1 : 0),
        wrong: prev.wrong + (correct ? 0 : 1),
        lastSeen: now,
        dueAt: now + srsIntervalMs(newBox, correct, prev.box),
      },
    },
  };
}

export function loadProgress(): ProgressState {
  if (typeof window === "undefined") return emptyProgress;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyProgress;
    return mergeProgress(JSON.parse(raw));
  } catch {
    return emptyProgress;
  }
}

/* ---------- export / import (backup without accounts) ---------- */

export function exportProgress(state: ProgressState): string {
  return JSON.stringify({ app: "frenchy", version: 2, state });
}

export function importProgress(code: string): ProgressState | null {
  try {
    const parsed = JSON.parse(code.trim()) as { app?: string; state?: unknown };
    if (!parsed || typeof parsed !== "object") return null;
    const inner = parsed.app === "frenchy" && parsed.state ? parsed.state : parsed;
    if (!inner || typeof inner !== "object" || !("xp" in (inner as Record<string, unknown>))) return null;
    return mergeProgress(inner);
  } catch {
    return null;
  }
}

export function saveProgress(state: ProgressState) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* storage full / private mode: progress just won't persist */
  }
}

/* ---------- dates & streak ---------- */

export function dayKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function addDaysKey(key: string, delta: number): string {
  const [y, m, d] = key.split("-").map(Number);
  const date = new Date(y, m - 1, d + delta);
  return dayKey(date);
}

/** Touch the streak for "today": same day = no change, yesterday = +1, older = reset to 1. */
export function withStreakTouch(state: ProgressState, today: string): ProgressState {
  if (state.streakLastDay === today) return state;
  const yesterday = addDaysKey(today, -1);
  const count = state.streakLastDay === yesterday ? state.streakCount + 1 : 1;
  return { ...state, streakCount: count, streakLastDay: today };
}

/** Effective streak to display: 0 if last activity was before yesterday. */
export function currentStreak(state: ProgressState, today: string): number {
  if (!state.streakLastDay) return 0;
  if (state.streakLastDay === today || state.streakLastDay === addDaysKey(today, -1)) {
    return state.streakCount;
  }
  return 0;
}

/* ---------- XP & levels ---------- */

export function levelFromXp(xp: number): number {
  return Math.floor(Math.sqrt(Math.max(0, xp) / 100)) + 1;
}

export function xpForLevel(level: number): number {
  return (level - 1) * (level - 1) * 100;
}

/** 0..1 progress inside current level */
export function levelProgress(xp: number): number {
  const level = levelFromXp(xp);
  const start = xpForLevel(level);
  const end = xpForLevel(level + 1);
  return Math.min(1, Math.max(0, (xp - start) / (end - start)));
}

export function withXp(state: ProgressState, amount: number, today?: string): ProgressState {
  const add = Math.max(0, Math.round(amount));
  const day = today ?? dayKey(new Date());
  const xpToday = state.xpDay === day ? state.xpToday + add : add;
  return {
    ...state,
    xp: state.xp + add,
    xpDay: day,
    xpToday,
    xpHistory: { ...(state.xpHistory ?? {}), [day]: ((state.xpHistory ?? {})[day] ?? 0) + add },
  };
}

/** XP earned on each of the last `days` days, oldest first. */
export function xpLastDays(state: ProgressState, today: string, days = 7): { day: string; xp: number }[] {
  return Array.from({ length: days }, (_, i) => {
    const day = addDaysKey(today, i - (days - 1));
    return { day, xp: (state.xpHistory ?? {})[day] ?? (day === state.xpDay ? state.xpToday : 0) };
  });
}

export function xpEarnedToday(state: ProgressState, today: string): number {
  return state.xpDay === today ? state.xpToday : 0;
}

/* ---------- words / Leitner + true SRS ---------- */

/** Spacing intervals: wrong → 10 min; correct climbs 1d → 3d → 7d → 14d → 30d. */
export const SRS_INTERVALS_MS = [
  10 * 60 * 1000,
  24 * 60 * 60 * 1000,
  3 * 24 * 60 * 60 * 1000,
  7 * 24 * 60 * 60 * 1000,
  14 * 24 * 60 * 60 * 1000,
  30 * 24 * 60 * 60 * 1000,
];

/**
 * Interval after an answer. `box` is the NEW box (1..5).
 * Wrong always reschedules soon; correct at the top box stretches to 30 days.
 */
export function srsIntervalMs(box: number, correct: boolean, prevBox?: number): number {
  if (!correct) return SRS_INTERVALS_MS[0];
  if (box >= 5 && (prevBox ?? 0) >= 5) return SRS_INTERVALS_MS[5];
  const idx = Math.min(4, Math.max(1, box - 1));
  return SRS_INTERVALS_MS[idx];
}

export function withWordResult(
  state: ProgressState,
  wordId: string,
  correct: boolean,
  now: number = Date.now(),
): ProgressState {
  const prev: WordProgress = state.words[wordId] ?? { box: 1, seen: 0, correct: 0, wrong: 0, lastSeen: 0 };
  const newBox = correct ? Math.min(5, prev.box + 1) : 1;
  const next: WordProgress = {
    box: newBox,
    seen: prev.seen + 1,
    correct: prev.correct + (correct ? 1 : 0),
    wrong: prev.wrong + (correct ? 0 : 1),
    lastSeen: now,
    dueAt: now + srsIntervalMs(newBox, correct, prev.box),
  };
  return {
    ...state,
    words: { ...state.words, [wordId]: next },
    totalAnswered: state.totalAnswered + 1,
    totalCorrect: state.totalCorrect + (correct ? 1 : 0),
  };
}

export function withWordSeen(state: ProgressState, wordId: string, now: number = Date.now()): ProgressState {
  const prev: WordProgress = state.words[wordId] ?? { box: 1, seen: 0, correct: 0, wrong: 0, lastSeen: 0 };
  return {
    ...state,
    words: { ...state.words, [wordId]: { ...prev, seen: prev.seen + 1, lastSeen: now } },
  };
}

export function wordsSeenCount(state: ProgressState): number {
  return Object.values(state.words).filter((w) => w.seen > 0).length;
}

export function wordsMasteredCount(state: ProgressState): number {
  return Object.values(state.words).filter((w) => w.box >= 4).length;
}

/** Words due for SRS review right now, most overdue first. */
export function dueWordIds(state: ProgressState, now: number = Date.now(), limit = 50): string[] {
  return Object.entries(state.words)
    .filter(([, w]) => w.seen > 0 && typeof w.dueAt === "number" && w.dueAt <= now)
    .sort((a, b) => (a[1].dueAt ?? 0) - (b[1].dueAt ?? 0) || a[1].box - b[1].box)
    .slice(0, limit)
    .map(([id]) => id);
}

export function dueCount(state: ProgressState, now: number = Date.now()): number {
  return dueWordIds(state, now, Number.MAX_SAFE_INTEGER).length;
}

/** Review queue: due words first, then weak words that are not due yet. */
export function reviewWordIds(state: ProgressState, limit = 20, now: number = Date.now()): string[] {
  const due = dueWordIds(state, now, limit);
  if (due.length >= limit) return due;
  const dueSet = new Set(due);
  const weak = Object.entries(state.words)
    .filter(([id, w]) => !dueSet.has(id) && w.seen > 0 && w.box <= 2)
    .sort((a, b) => a[1].box - b[1].box || a[1].lastSeen - b[1].lastSeen)
    .map(([id]) => id);
  return [...due, ...weak].slice(0, limit);
}

export function accuracy(state: ProgressState): number {
  if (state.totalAnswered === 0) return 0;
  return Math.round((state.totalCorrect / state.totalAnswered) * 100);
}

/* ---------- units / dialogues / grammar / match ---------- */

export function starsForScore(pct: number): number {
  if (pct >= 90) return 3;
  if (pct >= 70) return 2;
  if (pct >= 50) return 1;
  return 0;
}

export function withUnitLearn(state: ProgressState, categoryId: string): ProgressState {
  const prev = state.units[categoryId] ?? {};
  return {
    ...state,
    units: { ...state.units, [categoryId]: { ...prev, learnDone: true, stars: Math.max(prev.stars ?? 0, 1) } },
    sessionsDone: state.sessionsDone + 1,
  };
}

export function withUnitQuiz(state: ProgressState, categoryId: string, pct: number): ProgressState {
  const prev = state.units[categoryId] ?? {};
  return {
    ...state,
    units: {
      ...state.units,
      [categoryId]: {
        ...prev,
        quizBest: Math.max(prev.quizBest ?? 0, pct),
        stars: Math.max(prev.stars ?? 0, starsForScore(pct)),
      },
    },
    sessionsDone: state.sessionsDone + 1,
  };
}

export function withDialogue(state: ProgressState, id: string, pct: number): ProgressState {
  const prev = state.dialogues[id];
  return {
    ...state,
    dialogues: { ...state.dialogues, [id]: { best: Math.max(prev?.best ?? 0, pct), done: true } },
    sessionsDone: state.sessionsDone + 1,
  };
}

export function withGrammar(state: ProgressState, id: string, pct: number): ProgressState {
  const prev = state.grammar[id];
  return {
    ...state,
    grammar: { ...state.grammar, [id]: { best: Math.max(prev?.best ?? 0, pct), done: true } },
    sessionsDone: state.sessionsDone + 1,
  };
}

export function withMatchBest(state: ProgressState, categoryId: string, seconds: number): ProgressState {
  const prev = state.matchBest[categoryId];
  if (prev !== undefined && prev <= seconds) return state;
  return { ...state, matchBest: { ...state.matchBest, [categoryId]: seconds } };
}

/* ---------- achievements ---------- */

export interface Achievement {
  id: string;
  emoji: string;
  darija: string;
  english: string;
  test: (s: ProgressState) => boolean;
}

export const achievements: Achievement[] = [
  { id: "first-session", emoji: "🌱", darija: "Awwel 7issa", english: "First session", test: (s) => s.sessionsDone >= 1 },
  { id: "words-50", emoji: "📖", darija: "50 kelma tchafet", english: "50 words seen", test: (s) => wordsSeenCount(s) >= 50 },
  { id: "words-100", emoji: "📚", darija: "100 kelma tchafet", english: "100 words seen", test: (s) => wordsSeenCount(s) >= 100 },
  { id: "words-300", emoji: "🏛️", darija: "300 kelma tchafet", english: "300 words seen", test: (s) => wordsSeenCount(s) >= 300 },
  { id: "master-25", emoji: "🎯", darija: "25 kelma t7afdat", english: "25 words mastered", test: (s) => wordsMasteredCount(s) >= 25 },
  { id: "xp-500", emoji: "⭐", darija: "500 XP", english: "500 XP", test: (s) => s.xp >= 500 },
  { id: "xp-2000", emoji: "🌟", darija: "2000 XP", english: "2000 XP", test: (s) => s.xp >= 2000 },
  { id: "streak-3", emoji: "🔥", darija: "3 iyam mora ba3dhom", english: "3-day streak", test: (s) => s.streakCount >= 3 },
  { id: "streak-7", emoji: "🚀", darija: "7 iyam mora ba3dhom", english: "7-day streak", test: (s) => s.streakCount >= 7 },
  { id: "dialogue-1", emoji: "💬", darija: "Awwel mohadata", english: "First conversation", test: (s) => Object.values(s.dialogues).some((d) => d.done) },
  {
    id: "dialogue-master",
    emoji: "🏆",
    darija: "Master dyal lmohadatat (6+)",
    english: "Conversation master (6+)",
    test: (s) => Object.values(s.dialogues).filter((d) => d.done).length >= 6,
  },
  {
    id: "grammar-5",
    emoji: "📐",
    darija: "5 dourous grammaire",
    english: "5 grammar lessons",
    test: (s) => Object.values(s.grammar).filter((g) => g.done).length >= 5,
  },
  {
    id: "match-fast",
    emoji: "⚡",
    darija: "Match f a9al men 30s",
    english: "Match game under 30s",
    test: (s) => Object.values(s.matchBest).some((t) => t < 30),
  },
];

achievements.push(
  { id: "lab-first", emoji: "🧪", darija: "Awwel tajriba f Labo", english: "First Methods Lab session", test: (s) => Object.keys(s.activities ?? {}).some((k) => k.startsWith("lab-")) },
  { id: "lab-diary-3", emoji: "✍️", darija: "3 entries f journal", english: "3 diary entries", test: (s) => (s.diary ?? []).length >= 3 },
  { id: "lab-mnemonic-5", emoji: "🖼️", darija: "5 mnemonics dyalek", english: "5 personal mnemonics", test: (s) => Object.keys(s.mnemonics ?? {}).length >= 5 },
  { id: "lab-sprint-10", emoji: "⚡", darija: "Sprint: 10 kalemat f 60s", english: "Sprint: 10 words in 60s", test: (s) => (s.sprintBest ?? 0) >= 10 },
  { id: "lab-focus-3", emoji: "🍅", darija: "3 focus sessions", english: "3 focus sessions", test: (s) => (s.focusSessions ?? 0) >= 3 },
  { id: "stories-3", emoji: "📖", darija: "3 histoires t9raw", english: "3 stories read", test: (s) => Object.values(s.stories ?? {}).filter((x) => x.done).length >= 3 },
  { id: "stories-12", emoji: "👑", darija: "12 histoires kamlin", english: "All 12 stories", test: (s) => Object.values(s.stories ?? {}).filter((x) => x.done).length >= 12 },
  { id: "fav-10", emoji: "⭐", darija: "10 kalemat favorites", english: "10 favorite words", test: (s) => (s.favorites ?? []).length >= 10 },
  { id: "words-600", emoji: "🚀", darija: "600 kelma tchafet", english: "600 words seen", test: (s) => wordsSeenCount(s) >= 600 },
  { id: "verbs-25", emoji: "🔤", darija: "25 verbes t7afdou (4 temps)", english: "25 verbs mastered (4 tenses)", test: (s) => Object.values(s.verbProgress ?? {}).filter((v) => v.box >= 4).length >= 25 },
  { id: "verbs-100", emoji: "👑", darija: "100 verbes kamlin", english: "All 100 verbs", test: (s) => Object.values(s.verbProgress ?? {}).filter((v) => v.box >= 4).length >= 100 },
  { id: "adj-25", emoji: "🎨", darija: "25 adjectifs t7afdou", english: "25 adjectives mastered", test: (s) => Object.values(s.adjectiveProgress ?? {}).filter((v) => v.box >= 4).length >= 25 },
  { id: "oral-fav-10", emoji: "🗣️", darija: "10 عبارات شفوية مفضلة", english: "10 favorite spoken expressions", test: (s) => (s.favoriteOral ?? []).length >= 10 },
);

achievements.push(
  { id: "reading-first-unit", emoji: "📖", darija: "Awwel unité dyal l9raya", english: "First reading unit", test: (s) => Object.values(s.readingUnits ?? {}).some((u) => u.done) },
  { id: "reading-6-units", emoji: "🔎", darija: "6 unités dyal décodage", english: "6 decoding units", test: (s) => Object.values(s.readingUnits ?? {}).filter((u) => u.done).length >= 6 },
  { id: "reading-12-units", emoji: "👑", darija: "12 unités dyal l9raya kamlin", english: "All 12 reading units", test: (s) => Object.values(s.readingUnits ?? {}).filter((u) => u.done).length >= 12 },
  { id: "reading-texts-5", emoji: "🗣️", darija: "5 textes t9raw b sout 3ali", english: "5 texts read aloud", test: (s) => Object.values(s.readingTexts ?? {}).filter((u) => u.done).length >= 5 },
  { id: "decoder-10", emoji: "🔍", darija: "10 kalemat jdad tdecodaw", english: "10 new words decoded", test: (s) => (s.decoderHistory ?? []).length >= 10 },
  { id: "top30-plan", emoji: "⭐", darija: "Plan Top 30: 6 iyam kamlin", english: "Top-30 plan: all 6 days done", test: (s) => Object.keys(s.top30DaysDone ?? {}).length >= 6 },
  { id: "scroll-20", emoji: "📱", darija: "Scroll: 20 cartes", english: "Scroll: 20 cards", test: (s) => (s.scrollTotal ?? 0) >= 20 },
  { id: "scroll-100", emoji: "🔥", darija: "Scroll: 100 cartes", english: "Scroll: 100 cards", test: (s) => (s.scrollTotal ?? 0) >= 100 },
  { id: "scroll-saved-10", emoji: "⭐", darija: "10 cartes scroll saved", english: "10 saved scroll cards", test: (s) => (s.scrollSaved ?? []).length >= 10 },
);

achievements.push(
  { id: "game-first", emoji: "🎮", darija: "Awwel jeu tsala", english: "First game finished", test: (s) => (s.gamesPlayed ?? 0) >= 1 },
  { id: "game-boss-win", emoji: "👑", darija: "Rba7ti Boss Battle (Lina 🦊)", english: "Boss Battle won (Lina 🦊)", test: (s) => (s.bossWins ?? 0) >= 1 },
  { id: "game-10", emoji: "🕹️", darija: "10 jeux tsalaw", english: "10 games finished", test: (s) => (s.gamesPlayed ?? 0) >= 10 },
);

achievements.push(
  { id: "season-first-chapter", emoji: "🎬", darija: "Awwel chapitre mn saison", english: "First season chapter", test: (s) => Object.values(s.seasonChapters ?? {}).some((c) => c.done) },
  { id: "season-6-chapters", emoji: "🍿", darija: "6 chapitres kamlin (saison wa7da)", english: "6 chapters done (a full season)", test: (s) => Object.values(s.seasonChapters ?? {}).filter((c) => c.done).length >= 6 },
  { id: "season-18-chapters", emoji: "🏆", darija: "18 chapitres — 3 saisons", english: "18 chapters — 3 seasons", test: (s) => Object.values(s.seasonChapters ?? {}).filter((c) => c.done).length >= 18 },
  { id: "profile-set", emoji: "🧭", darija: "اخترتي طريقك (المهنة والمستوى)", english: "Chose your path (profession + level)", test: (s) => !!s.profile },
);

achievements.push(
  { id: "darija-10", emoji: "🇲🇦", darija: "10 kalemat français f Darija dyalek", english: "10 French words hiding in your Darija", test: (s) => Object.keys(s.srs ?? {}).filter((k) => k.startsWith("loan:") || k.startsWith("loanverb:")).length >= 10 },
  { id: "darija-50", emoji: "🇲🇦🇫🇷", darija: "50 kalemat — nta deja kat3raf français!", english: "50 loanwords — you already speak French!", test: (s) => Object.keys(s.srs ?? {}).filter((k) => k.startsWith("loan:") || k.startsWith("loanverb:")).length >= 50 },
  { id: "darija-mastered-25", emoji: "🏆", darija: "25 kalemat darija-français t7afdou", english: "25 Darija-French words mastered", test: (s) => Object.values(s.srs ?? {}).filter((e) => (e.id.startsWith("loan:") || e.id.startsWith("loanverb:")) && e.box >= 3).length >= 25 },
);

export function unlockedAchievements(state: ProgressState): Achievement[] {
  return achievements.filter((a) => a.test(state));
}

/* ---------- favorites / weak words / activities / missions ---------- */

export function toggleFavorite(state: ProgressState, wordId: string): ProgressState {
  const has = state.favorites.includes(wordId);
  return { ...state, favorites: has ? state.favorites.filter((id) => id !== wordId) : [...state.favorites, wordId] };
}

export function toggleFavoritePhrase(state: ProgressState, fr: string): ProgressState {
  const has = state.favoritePhrases.includes(fr);
  return {
    ...state,
    favoritePhrases: has ? state.favoritePhrases.filter((x) => x !== fr) : [...state.favoritePhrases, fr],
  };
}

/** Weak words: seen, Leitner box 0-1 (box starts at 1), weakest first. */
export function weakWordIds(state: ProgressState, limit = 30): string[] {
  return Object.entries(state.words)
    .filter(([, w]) => w.seen > 0 && w.box <= 1)
    .sort((a, b) => b[1].wrong - a[1].wrong || a[1].lastSeen - b[1].lastSeen)
    .slice(0, limit)
    .map(([id]) => id);
}

export function withStory(state: ProgressState, id: string, pct: number): ProgressState {
  const prev = state.stories[id];
  return {
    ...state,
    stories: { ...state.stories, [id]: { best: Math.max(prev?.best ?? 0, pct), done: true } },
    sessionsDone: state.sessionsDone + 1,
  };
}

export function withActivity(state: ProgressState, id: string, pct: number): ProgressState {
  const prev = state.activities[id];
  return {
    ...state,
    activities: { ...state.activities, [id]: { best: Math.max(prev?.best ?? 0, pct), done: true } },
    sessionsDone: state.sessionsDone + 1,
  };
}

export function withMissionDone(state: ProgressState, missionId: string, today: string): ProgressState {
  if (state.missionsDone[missionId] === today) return state;
  return { ...state, missionsDone: { ...state.missionsDone, [missionId]: today } };
}

/* ---------- methods lab: skills, mistakes, mnemonics, diary ---------- */

export const MISTAKE_CAP = 100;
export const DIARY_CAP = 60;

export function withSkillResult(
  state: ProgressState,
  skill: Skill,
  correct: number,
  answered: number,
): ProgressState {
  if (answered <= 0) return state;
  const prev = state.skillStats?.[skill] ?? { answered: 0, correct: 0 };
  return {
    ...state,
    skillStats: {
      ...emptyProgress.skillStats,
      ...(state.skillStats ?? {}),
      [skill]: { answered: prev.answered + answered, correct: prev.correct + Math.min(correct, answered) },
    },
  };
}

export function skillAccuracy(state: ProgressState, skill: Skill): number | null {
  const s = state.skillStats?.[skill];
  if (!s || s.answered === 0) return null;
  return Math.round((s.correct / s.answered) * 100);
}

export function withMistake(
  state: ProgressState,
  mistake: Omit<Mistake, "id" | "at">,
  now: number = Date.now(),
): ProgressState {
  const entry: Mistake = { ...mistake, id: `${now}-${Math.random().toString(36).slice(2, 8)}`, at: now };
  return { ...state, mistakes: [entry, ...(state.mistakes ?? [])].slice(0, MISTAKE_CAP) };
}

export function withMnemonic(state: ProgressState, wordId: string, emoji: string, text: string): ProgressState {
  return { ...state, mnemonics: { ...(state.mnemonics ?? {}), [wordId]: { emoji, text } } };
}

export function withDiaryEntry(
  state: ProgressState,
  entry: Omit<DiaryEntry, "id" | "at">,
  now: number = Date.now(),
): ProgressState {
  const full: DiaryEntry = { ...entry, id: `${now}-${Math.random().toString(36).slice(2, 8)}`, at: now };
  return { ...state, diary: [full, ...(state.diary ?? [])].slice(0, DIARY_CAP) };
}

export function withCalibration(state: ProgressState, calibration: Omit<Calibration, "at">, now: number = Date.now()): ProgressState {
  return { ...state, calibration: { ...calibration, at: now } };
}

export function withStudyPlan(state: ProgressState, minutes: number, goal: string, today: string): ProgressState {
  return { ...state, studyPlan: { minutes, goal, createdDay: today } };
}

export function withSprintBest(state: ProgressState, score: number): ProgressState {
  return score > (state.sprintBest ?? 0) ? { ...state, sprintBest: score } : state;
}

export function withFocusDone(state: ProgressState): ProgressState {
  return { ...state, focusSessions: (state.focusSessions ?? 0) + 1, sessionsDone: state.sessionsDone + 1 };
}

/* ---------- verb / adjective master (same SRS as words) ---------- */

function withItemResult(
  record: Record<string, WordProgress>,
  id: string,
  correct: boolean,
  now: number,
): Record<string, WordProgress> {
  const prev: WordProgress = record[id] ?? { box: 1, seen: 0, correct: 0, wrong: 0, lastSeen: 0 };
  const newBox = correct ? Math.min(5, prev.box + 1) : 1;
  return {
    ...record,
    [id]: {
      box: newBox,
      seen: prev.seen + 1,
      correct: prev.correct + (correct ? 1 : 0),
      wrong: prev.wrong + (correct ? 0 : 1),
      lastSeen: now,
      dueAt: now + srsIntervalMs(newBox, correct, prev.box),
    },
  };
}

export function withVerbResult(state: ProgressState, verbId: string, correct: boolean, now: number = Date.now()): ProgressState {
  return {
    ...state,
    verbProgress: withItemResult(state.verbProgress ?? {}, verbId, correct, now),
    totalAnswered: state.totalAnswered + 1,
    totalCorrect: state.totalCorrect + (correct ? 1 : 0),
  };
}

export function withAdjectiveResult(state: ProgressState, adjectiveId: string, correct: boolean, now: number = Date.now()): ProgressState {
  return {
    ...state,
    adjectiveProgress: withItemResult(state.adjectiveProgress ?? {}, adjectiveId, correct, now),
    totalAnswered: state.totalAnswered + 1,
    totalCorrect: state.totalCorrect + (correct ? 1 : 0),
  };
}

export function masteredCount(record: Record<string, WordProgress> | undefined): number {
  return Object.values(record ?? {}).filter((v) => v.box >= 4).length;
}

export function dueItemCount(record: Record<string, WordProgress> | undefined, now: number = Date.now()): number {
  return Object.values(record ?? {}).filter((v) => v.seen > 0 && typeof v.dueAt === "number" && v.dueAt <= now).length;
}

export function toggleFavoriteOral(state: ProgressState, oralId: string): ProgressState {
  const list = state.favoriteOral ?? [];
  return { ...state, favoriteOral: list.includes(oralId) ? list.filter((id) => id !== oralId) : [...list, oralId] };
}


/* ---------- apprendre à lire ---------- */

export function withReadingUnit(state: ProgressState, unitId: string, pct: number): ProgressState {
  const prev = state.readingUnits?.[unitId];
  return {
    ...state,
    readingUnits: {
      ...(state.readingUnits ?? {}),
      [unitId]: { best: Math.max(prev?.best ?? 0, pct), done: true, stars: Math.max(prev?.stars ?? 0, starsForScore(pct)) },
    },
    sessionsDone: state.sessionsDone + 1,
  };
}

export function withReadingText(state: ProgressState, textId: string, pct: number, wpm = 0): ProgressState {
  const prev = state.readingTexts?.[textId];
  return {
    ...state,
    readingTexts: {
      ...(state.readingTexts ?? {}),
      [textId]: {
        best: Math.max(prev?.best ?? 0, pct),
        done: true,
        bestWpm: Math.max(prev?.bestWpm ?? 0, Math.round(wpm)),
      },
    },
    sessionsDone: state.sessionsDone + 1,
  };
}

export function withReadingResult(state: ProgressState, wordId: string, correct: boolean, now: number = Date.now()): ProgressState {
  return {
    ...state,
    readingProgress: withItemResult(state.readingProgress ?? {}, wordId, correct, now),
    totalAnswered: state.totalAnswered + 1,
    totalCorrect: state.totalCorrect + (correct ? 1 : 0),
  };
}

export function toggleFavoriteReading(state: ProgressState, wordId: string): ProgressState {
  const list = state.favoriteReading ?? [];
  return { ...state, favoriteReading: list.includes(wordId) ? list.filter((id) => id !== wordId) : [...list, wordId] };
}

export function readingDueIds(state: ProgressState, now: number = Date.now()): string[] {
  return Object.entries(state.readingProgress ?? {})
    .filter(([, w]) => w.seen > 0 && typeof w.dueAt === "number" && w.dueAt <= now)
    .sort((a, b) => (a[1].dueAt ?? 0) - (b[1].dueAt ?? 0) || a[1].box - b[1].box)
    .map(([id]) => id);
}

/* ---------- décodeur universel + top-30 verbes ---------- */

export function withDecoderHistory(state: ProgressState, entry: string): ProgressState {
  const clean = entry.trim().toLowerCase().slice(0, 80);
  if (!clean) return state;
  const rest = (state.decoderHistory ?? []).filter((w) => w !== clean);
  return { ...state, decoderHistory: [clean, ...rest].slice(0, 30) };
}

export function withTop30PlanStart(state: ProgressState, day: string): ProgressState {
  return { ...state, top30PlanStart: state.top30PlanStart ?? day };
}

export function withTop30DayDone(state: ProgressState, planDay: number, day: string): ProgressState {
  return {
    ...state,
    top30PlanStart: state.top30PlanStart ?? day,
    top30DaysDone: { ...(state.top30DaysDone ?? {}), [String(planDay)]: day },
  };
}

/* ---------- scroll feed + notifications ---------- */

/** Daily scroll goal: cards to see today for the goal ring. */
export const SCROLL_DAILY_GOAL = 20;

export function scrollSeenToday(state: ProgressState, today: string): number {
  return state.scrollDay === today ? state.scrollSeenToday ?? 0 : 0;
}

export function withScrollSeen(state: ProgressState, today: string, correct?: boolean): ProgressState {
  const sameDay = state.scrollDay === today;
  return {
    ...state,
    scrollDay: today,
    scrollSeenToday: (sameDay ? state.scrollSeenToday ?? 0 : 0) + 1,
    scrollCorrectToday: (sameDay ? state.scrollCorrectToday ?? 0 : 0) + (correct ? 1 : 0),
    scrollTotal: (state.scrollTotal ?? 0) + 1,
  };
}

export function withScrollCorrect(state: ProgressState, today: string): ProgressState {
  const sameDay = state.scrollDay === today;
  return {
    ...state,
    scrollDay: today,
    scrollSeenToday: sameDay ? state.scrollSeenToday ?? 0 : 0,
    scrollCorrectToday: (sameDay ? state.scrollCorrectToday ?? 0 : 0) + 1,
  };
}

export function toggleScrollLiked(state: ProgressState, cardId: string): ProgressState {
  const list = state.scrollLiked ?? [];
  return { ...state, scrollLiked: list.includes(cardId) ? list.filter((id) => id !== cardId) : [cardId, ...list].slice(0, 300) };
}

export function toggleScrollSaved(state: ProgressState, cardId: string): ProgressState {
  const list = state.scrollSaved ?? [];
  return { ...state, scrollSaved: list.includes(cardId) ? list.filter((id) => id !== cardId) : [cardId, ...list].slice(0, 300) };
}

/** Persist story-reading progress (exact scene resume); junk-safe via merge. */
export function withScrollEpisode(
  state: ProgressState,
  progress: ScrollEpisodeProgress | null,
): ProgressState {
  return { ...state, scrollEpisode: mergeScrollEpisode(progress) };
}

/** Reading counters shown in the 📖 Histoires header. */
export function storyReadingToday(
  state: ProgressState,
  today: string,
): { scenes: number; stories: number } {
  return state.storyReadDay === today
    ? { scenes: state.storyScenesToday ?? 0, stories: state.storyStoriesToday ?? 0 }
    : { scenes: 0, stories: 0 };
}

export function withStorySceneRead(state: ProgressState, today: string): ProgressState {
  const sameDay = state.storyReadDay === today;
  return {
    ...state,
    storyReadDay: today,
    storyScenesToday: (sameDay ? state.storyScenesToday ?? 0 : 0) + 1,
    storyStoriesToday: sameDay ? state.storyStoriesToday ?? 0 : 0,
    storyScenesTotal: (state.storyScenesTotal ?? 0) + 1,
  };
}

export function withStoryFinished(state: ProgressState, today: string): ProgressState {
  const sameDay = state.storyReadDay === today;
  return {
    ...state,
    storyReadDay: today,
    storyScenesToday: sameDay ? state.storyScenesToday ?? 0 : 0,
    storyStoriesToday: (sameDay ? state.storyStoriesToday ?? 0 : 0) + 1,
    storyStoriesTotal: (state.storyStoriesTotal ?? 0) + 1,
  };
}

export function withScrollAnaTyped(state: ProgressState, typed: boolean): ProgressState {
  return { ...state, scrollAnaTyped: typed === true };
}

export function withNotificationSettings(
  state: ProgressState,
  patch: Partial<NotificationSettings>,
): ProgressState {
  return {
    ...state,
    notificationSettings: mergeNotificationSettings({ ...(state.notificationSettings ?? defaultNotificationSettings), ...patch }),
  };
}

/** Record a fired notification: log (capped) + dedupe key for that day/item. */
export function withNotificationSent(
  state: ProgressState,
  entry: Omit<NotificationLogEntry, "id">,
  itemKey: string,
): ProgressState {
  const settings = mergeNotificationSettings(state.notificationSettings);
  const sentKey = `${entry.day}|${itemKey}`;
  return {
    ...state,
    notificationSettings: {
      ...settings,
      sentKeys: [sentKey, ...settings.sentKeys.filter((k) => k !== sentKey)].slice(0, 90),
    },
    notificationLog: [
      { ...entry, id: `${entry.at}-${itemKey}` },
      ...(state.notificationLog ?? []),
    ].slice(0, 30),
  };
}

/* ---------- games hub ---------- */

/**
 * Record a finished game: best score (higher better) + games-played counter.
 * `bossWin` bumps the Boss Battle victory count; `dailyDay` marks the
 * daily-game bonus as claimed for that dayKey (once per day, caller checks).
 * Junk scores (NaN/negative) are clamped to 0; the game still counts.
 */
export function withGameResult(
  state: ProgressState,
  gameId: string,
  score: number,
  opts: { bossWin?: boolean; dailyDay?: string } = {},
): ProgressState {
  const clean = Number.isFinite(score) ? Math.max(0, Math.round(score)) : 0;
  const best = state.gameBest ?? {};
  return {
    ...state,
    gameBest: { ...best, [gameId]: Math.max(best[gameId] ?? 0, clean) },
    gamesPlayed: (state.gamesPlayed ?? 0) + 1,
    bossWins: (state.bossWins ?? 0) + (opts.bossWin ? 1 : 0),
    dailyGameDay: opts.dailyDay ?? state.dailyGameDay ?? null,
  };
}


/** Record an "Ana li kandwi" script practice result (mode completed, pct 0-100). */
export function withSpeakingResult(
  state: ProgressState,
  scriptId: string,
  mode: string,
  pct: number,
): ProgressState {
  const prev = state.speakingProgress?.[scriptId] ?? { best: 0, done: false, modes: [] };
  const modes = prev.modes.includes(mode) ? prev.modes : [...prev.modes, mode];
  const best = Math.max(prev.best, Math.round(pct));
  return {
    ...state,
    speakingProgress: {
      ...state.speakingProgress,
      [scriptId]: { ...prev, best, done: prev.done || best >= 80, modes },
    },
  };
}

/** Record a vocab-category lesson step result (pct 0-100, done at >=60). */
export function withCategoryLesson(
  state: ProgressState,
  lessonId: string,
  pct: number,
): ProgressState {
  const prev = state.categoryLessons?.[lessonId] ?? { done: false, best: 0 };
  const best = Math.max(prev.best, Math.round(pct));
  return {
    ...state,
    categoryLessons: {
      ...state.categoryLessons,
      [lessonId]: { done: prev.done || best >= 60, best },
    },
  };
}

/** Record a « Décrocher un entretien » training result (pct 0-100, done >=60). */
export function withEntretienResult(
  state: ProgressState,
  dialogueId: string,
  pct: number,
): ProgressState {
  const prev = state.entretienProgress?.[dialogueId] ?? { best: 0, done: false, attempts: 0 };
  const best = Math.max(prev.best, Math.min(100, Math.max(0, Math.round(pct))));
  return {
    ...state,
    entretienProgress: {
      ...state.entretienProgress,
      [dialogueId]: { ...prev, best, done: prev.done || best >= 60, attempts: prev.attempts + 1 },
    },
    entretienResume: null,
  };
}
