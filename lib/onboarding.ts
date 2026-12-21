import type { GoalId, LearnerLevel, PathId } from "../data/seasons-types";
import type { ProgressState } from "./storage";

/**
 * First-open onboarding logic (pure + testable).
 * New users (no onboarded flag, no real progress) get نونو's 4 calm steps:
 * goal → level → métier/path → Google login (skippable).
 * Existing users with progress are never forced through it: they are marked
 * onboarded and only see one gentle account prompt.
 */

export type OnboardingGoal = "travail" | "etudes" | "quotidien";

export interface GoalOption {
  id: OnboardingGoal;
  goalId: GoalId;
  path: PathId;
  darija: string;
  english: string;
  francais: string;
  lineDarija: string;
  lineEnglish: string;
  lineFrancais: string;
}

export const ONBOARDING_GOALS: GoalOption[] = [
  {
    id: "travail", goalId: "travail", path: "emploi",
    darija: "خدمة", english: "Work", francais: "Travail",
    lineDarija: "نهضر مع المسؤول ونلقى خدمة",
    lineEnglish: "Talk to managers and find a job",
    lineFrancais: "Parler au responsable et trouver un travail",
  },
  {
    id: "etudes", goalId: "etudes", path: "etudiant",
    darija: "دراسة", english: "Studies", francais: "Études",
    lineDarija: "نفهم في الجامعة ونهضر مع صحابي",
    lineEnglish: "Understand at university and talk with friends",
    lineFrancais: "Comprendre à l'université et parler avec mes amis",
  },
  {
    id: "quotidien", goalId: "quotidien", path: "quotidien",
    darija: "حياة يومية", english: "Daily life", francais: "Vie quotidienne",
    lineDarija: "السوق، النقل، الطبيب، الجيران",
    lineEnglish: "Market, transport, doctor, neighbours",
    lineFrancais: "Marché, transport, médecin, voisins",
  },
];

export interface MetierOption {
  path: PathId;
  /** French métier label stored in scriptProfile.metier (speaking scripts) */
  metierFr: string;
  darija: string;
  english: string;
  francais: string;
}

export const ONBOARDING_METIERS: MetierOption[] = [
  { path: "emploi", metierFr: "employé polyvalent", darija: "خدمة عامة / وكالة", english: "General work / agency", francais: "Travail polyvalent / agence" },
  { path: "restaurant", metierFr: "plongeur / aide de cuisine", darija: "مطعم / كوزينة", english: "Restaurant / kitchen", francais: "Restaurant / cuisine" },
  { path: "hotel", metierFr: "équipier d'hôtel", darija: "أوتيل / تنظيف", english: "Hotel / housekeeping", francais: "Hôtel / ménage" },
  { path: "retail", metierFr: "vendeur / vendeuse", darija: "محل / كيسة", english: "Shop / till", francais: "Magasin / caisse" },
  { path: "logistique", metierFr: "préparateur de commandes / livreur", darija: "مستودع / توصيل", english: "Warehouse / delivery", francais: "Entrepôt / livraison" },
  { path: "etudiant", metierFr: "étudiant", darija: "طالب / تقنية", english: "Student / tech", francais: "Étudiant / tech" },
  { path: "quotidien", metierFr: "", darija: "غير الحياة اليومية", english: "Just daily life", francais: "Juste la vie quotidienne" },
];

export const ONBOARDING_LEVELS: { level: LearnerLevel; darija: string; english: string; francais: string }[] = [
  { level: "A1", darija: "يالاه بديت", english: "Just starting", francais: "Je débute" },
  { level: "A2", darija: "كنفهم شوية وكنهضر بجمل قصيرة", english: "I understand a bit, short sentences", francais: "Je comprends un peu, phrases courtes" },
  { level: "B1", darija: "كنهضر ولكن كنغلط بزاف", english: "I can talk but make many mistakes", francais: "Je parle mais je fais des fautes" },
  { level: "B2", darija: "كنهضر مزيان وبغيت نتقن", english: "I speak well, want to polish", francais: "Je parle bien, je veux me perfectionner" },
];

/** Real learning progress (not just opening the app / picking a daily goal). */
export function hasMeaningfulProgress(state: ProgressState): boolean {
  if (state.xp > 0 || state.sessionsDone > 0 || state.totalAnswered > 0) return true;
  if (state.placementDone || state.profile) return true;
  if (Object.values(state.words ?? {}).some((w) => (w?.seen ?? 0) > 0)) return true;
  if (Object.keys(state.srs ?? {}).length > 0) return true;
  if (Object.keys(state.myDictionary ?? {}).length > 0) return true;
  if (Object.values(state.unitProgress ?? {}).some((u) => u.done)) return true;
  if (Object.values(state.seasonChapters ?? {}).some((c) => c.done)) return true;
  if ((state.storyScenesTotal ?? 0) > 0 || (state.scrollTotal ?? 0) > 0) return true;
  return false;
}

/** Show the full onboarding only to genuinely new users. */
export function needsOnboarding(state: ProgressState): boolean {
  return !state.onboarded && !hasMeaningfulProgress(state);
}

/**
 * Existing user who never saw onboarding: mark onboarded silently.
 * Returns the same state when nothing changes.
 */
export function markExistingUserOnboarded(state: ProgressState): ProgressState {
  if (state.onboarded || needsOnboarding(state)) return state;
  return { ...state, onboarded: true };
}

/** One gentle account prompt for existing signed-out users, once only. */
export function shouldShowAccountPrompt(
  state: ProgressState,
  opts: { configured: boolean; signedIn: boolean; authResolved: boolean },
): boolean {
  return (
    opts.configured &&
    opts.authResolved &&
    !opts.signedIn &&
    !state.accountPromptSeen &&
    !needsOnboarding(state)
  );
}

export interface OnboardingChoices {
  goal: OnboardingGoal;
  level: LearnerLevel;
  path: PathId;
}

/**
 * Apply onboarding choices: profile (goal/path/level), métier for speaking
 * scripts, onboarded flag. Keeps any progress already earned.
 */
export function applyOnboarding(
  state: ProgressState,
  choices: OnboardingChoices,
  now: number = Date.now(),
): ProgressState {
  const goal = ONBOARDING_GOALS.find((g) => g.id === choices.goal) ?? ONBOARDING_GOALS[0];
  const metier = ONBOARDING_METIERS.find((m) => m.path === choices.path);
  const goals: GoalId[] = [...new Set<GoalId>([goal.goalId, ...(state.profile?.goals ?? [])])];
  return {
    ...state,
    onboarded: true,
    accountPromptSeen: true,
    profile: {
      path: choices.path,
      level: choices.level,
      goals,
      gloss: choices.level === "A1" || choices.level === "A2" ? "full" : "light",
      setAt: now,
    },
    scriptProfile: {
      ...state.scriptProfile,
      metier: metier?.metierFr || state.scriptProfile.metier,
    },
  };
}
