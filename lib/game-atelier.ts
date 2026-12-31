import {
  adjectiveGroups, adjectives, comparativeItems,
  type Adjective, type AdjectiveGroupId,
} from "../data/adjectives";
import { customerName, hashSeed, seededRng, shuffleSeeded } from "./anime-city";
import { darijaAr } from "./darija-ar";
import type { HelpLang } from "./types";

/**
 * Atelier Style — a full objective adjective game for Anime City.
 *
 * Adult customers ask for a look / a description; the learner chooses or
 * builds the exact French form (agreement, placement, comparative) and the
 * mannequin visibly transforms only when the answer is objectively correct.
 * No speaking, no synthetic voice, no typing and no self-grading anywhere:
 * every round is checked against the authored data in data/adjectives.ts.
 * Wrong answers earn nothing and return later as a FRESH item (a different
 * adjective, never the same prompt repeated).
 */

export const ATELIER_DISTRICT_ID = "atelier";
export const ATELIER_STORAGE_KEY = "frenchy-game-atelier-v1";

/* ---------------- levels: 6 ateliers by group + boss défilé ---------------- */

export interface AtelierLevel {
  id: string;
  /** 1..6 for the path, 7 for the boss */
  step: number;
  boss: boolean;
  titleFr: string;
  /** pure Darija, Arabic script */
  titleDarija: string;
  titleEn: string;
  objectiveFr: string;
  objectiveDarija: string;
  objectiveEn: string;
  groups: AdjectiveGroupId[];
  rounds: number;
  emoji: string;
  colors: [string, string, string];
  /** outfit piece unlocked by starring this level */
  unlockFr: string;
  unlockDarija: string;
  unlockEn: string;
  unlockEmoji: string;
}

export const ATELIER_LEVELS: AtelierLevel[] = [
  {
    id: "silhouette", step: 1, boss: false, emoji: "🧥",
    titleFr: "Silhouette", titleDarija: "القوام والجمال", titleEn: "Silhouette & beauty",
    objectiveFr: "Grand, petit, jeune, beau : l'adjectif avant le nom, bien accordé.",
    objectiveDarija: "كبير، صغير، شاب، زوين: الصفة قبل الاسم ومتافقة معاه.",
    objectiveEn: "Big, small, young, beautiful: adjective before the noun, correctly agreed.",
    groups: ["taille-forme", "age-beaute"], rounds: 8,
    colors: ["#ff8fab", "#c77dff", "#2b123d"],
    unlockFr: "Écharpe rose", unlockDarija: "شال وردي", unlockEn: "Pink scarf", unlockEmoji: "🧣",
  },
  {
    id: "palette", step: 2, boss: false, emoji: "🎨",
    titleFr: "Palette et origines", titleDarija: "الألوان والأصول", titleEn: "Palette & origins",
    objectiveFr: "Couleurs et nationalités après le nom : une robe rouge, un ami marocain.",
    objectiveDarija: "الألوان والجنسيات بعد الاسم، ومتافقين معاه في المؤنث والجمع.",
    objectiveEn: "Colours and nationalities after the noun, agreed in feminine and plural.",
    groups: ["couleurs", "nationalites"], rounds: 8,
    colors: ["#ffd166", "#ef476f", "#33101d"],
    unlockFr: "Lunettes dorées", unlockDarija: "نظاظر ذهبية", unlockEn: "Golden glasses", unlockEmoji: "🕶️",
  },
  {
    id: "personnalite", step: 3, boss: false, emoji: "💬",
    titleFr: "Personnalité du client", titleDarija: "شخصية الزبون", titleEn: "Client personality",
    objectiveFr: "Décrire un adulte : caractère, sentiments, et un premier comparatif.",
    objectiveDarija: "وصف شخص بالغ: الشخصية والمشاعر، وأول مقارنة.",
    objectiveEn: "Describe an adult: character, feelings, and a first comparative.",
    groups: ["caractere", "sentiments"], rounds: 8,
    colors: ["#06d6a0", "#118ab2", "#062a33"],
    unlockFr: "Chapeau de soirée", unlockDarija: "قبعة السهرة", unlockEn: "Evening hat", unlockEmoji: "🎩",
  },
  {
    id: "qualite", step: 4, boss: false, emoji: "⭐",
    titleFr: "Qualité et ordre", titleDarija: "الجودة والترتيب", titleEn: "Quality & order",
    objectiveFr: "Bon, meilleur, premier, autre : la place change, le sens aussi.",
    objectiveDarija: "مزيان، الأحسن، الأول، آخر: البلاصة كتبدل والمعنى حتى هو.",
    objectiveEn: "Good, best, first, other: placement changes, and so does meaning.",
    groups: ["qualite", "quantite"], rounds: 8,
    colors: ["#f9c74f", "#f3722c", "#2d1005"],
    unlockFr: "Montre dorée", unlockDarija: "ساعة ذهبية", unlockEn: "Golden watch", unlockEmoji: "⌚",
  },
  {
    id: "saison", step: 5, boss: false, emoji: "🌦️",
    titleFr: "Saison et goût", titleDarija: "الفصل والذوق", titleEn: "Season & taste",
    objectiveFr: "Un look pour la météo, un goût pour le café : chaud, froid, délicieux.",
    objectiveDarija: "لوك على حساب الطقس وذوق للقهوة: سخون، بارد، بنين.",
    objectiveEn: "A look for the weather, a taste for the café: hot, cold, delicious.",
    groups: ["meteo", "nourriture"], rounds: 8,
    colors: ["#4cc9f0", "#4361ee", "#111133"],
    unlockFr: "Parapluie néon", unlockDarija: "مظلة نيون", unlockEn: "Neon umbrella", unlockEmoji: "☂️",
  },
  {
    id: "travail", step: 6, boss: false, emoji: "💼",
    titleFr: "Prêt pour le travail", titleDarija: "واجد للخدمة", titleEn: "Ready for work",
    objectiveFr: "Prêt, disponible, ponctuel, responsable : le look pro, comparatifs compris.",
    objectiveDarija: "واجد، متوفر، كيجي في الوقت، مسؤول: اللوك ديال الخدمة مع المقارنات.",
    objectiveEn: "Ready, available, punctual, responsible: the pro look, comparatives included.",
    groups: ["vie-travail"], rounds: 8,
    colors: ["#90e0ef", "#0077b6", "#06283d"],
    unlockFr: "Badge pro", unlockDarija: "بطاقة الخدمة", unlockEn: "Pro badge", unlockEmoji: "🪪",
  },
  {
    id: "defile", step: 7, boss: true, emoji: "👑",
    titleFr: "Boss — Défilé final", titleDarija: "الزعيم — العرض الأخير", titleEn: "Boss — Final fashion show",
    objectiveFr: "Tout mélangé sur le podium : accord, place, plus/moins/aussi, meilleur et pire.",
    objectiveDarija: "كلشي مخلط في العرض: الاتفاق، البلاصة، المقارنة، والأحسن والأسوأ.",
    objectiveEn: "Everything mixed on the runway: agreement, placement, comparatives, meilleur and pire.",
    groups: adjectiveGroups.map((g) => g.id), rounds: 12,
    colors: ["#ffd60a", "#ff006e", "#2d0a1d"],
    unlockFr: "Couronne du défilé", unlockDarija: "تاج العرض", unlockEn: "Runway crown", unlockEmoji: "👑",
  },
];

export const atelierLevelById = (id: string): AtelierLevel =>
  ATELIER_LEVELS.find((l) => l.id === id) ?? ATELIER_LEVELS[0];

export function atelierLevelTitle(level: AtelierLevel, lang: HelpLang): string {
  return lang === "darija" ? level.titleDarija : lang === "english" ? level.titleEn : level.titleFr;
}
export function atelierObjective(level: AtelierLevel, lang: HelpLang): string {
  return lang === "darija" ? level.objectiveDarija : lang === "english" ? level.objectiveEn : level.objectiveFr;
}

/** Adjectives taught by a level (boss = every group, mixed). */
export function atelierPool(level: AtelierLevel): Adjective[] {
  return adjectives.filter((a) => level.groups.includes(a.group));
}

/* ---------------- profile (own storage key) ---------------- */

export interface AtelierProfile {
  stars: Record<string, number>;
  best: Record<string, number>;
  plays: Record<string, number>;
  missionsDone: string[];
  lastLevel: string;
}

export const emptyAtelierProfile: AtelierProfile = {
  stars: {}, best: {}, plays: {}, missionsDone: [], lastLevel: ATELIER_LEVELS[0].id,
};

const numRecord = (v: unknown, cap: number): Record<string, number> => {
  if (!v || typeof v !== "object" || Array.isArray(v)) return {};
  const valid = new Set(ATELIER_LEVELS.map((l) => l.id));
  return Object.fromEntries(
    Object.entries(v as Record<string, unknown>)
      .filter(([k, x]) => valid.has(k) && typeof x === "number" && Number.isFinite(x) && x > 0)
      .map(([k, x]) => [k, Math.min(cap, Math.floor(x as number))]),
  );
};

export function mergeAtelierProfile(raw: unknown): AtelierProfile {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return { ...emptyAtelierProfile };
  const r = raw as Partial<AtelierProfile>;
  const lastLevel = typeof r.lastLevel === "string" && ATELIER_LEVELS.some((l) => l.id === r.lastLevel)
    ? r.lastLevel : ATELIER_LEVELS[0].id;
  return {
    stars: numRecord(r.stars, 3),
    best: numRecord(r.best, 99),
    plays: numRecord(r.plays, 9999),
    missionsDone: Array.isArray(r.missionsDone)
      ? [...new Set(r.missionsDone.filter((x): x is string => typeof x === "string"))].slice(-120)
      : [],
    lastLevel,
  };
}

export function atelierTotalStars(profile: AtelierProfile): number {
  return ATELIER_LEVELS.reduce((sum, l) => sum + (profile.stars[l.id] ?? 0), 0);
}

/** A level opens when the previous one earned at least one star. */
export function isAtelierLevelUnlocked(profile: AtelierProfile, levelId: string): boolean {
  const i = ATELIER_LEVELS.findIndex((l) => l.id === levelId);
  if (i <= 0) return true;
  return (profile.stars[ATELIER_LEVELS[i - 1].id] ?? 0) >= 1;
}

/** Same star ladder as the shared Anime City chest. Wrong-only = 0 stars. */
export function atelierStars(correct: number, total: number): number {
  if (correct <= 0 || total <= 0) return 0;
  const pct = correct / total;
  return pct >= 0.9 ? 3 : pct >= 0.7 ? 2 : pct >= 0.5 ? 1 : 0;
}

/* ---------------- missions ---------------- */

export interface AtelierSessionStats {
  correct: number;
  total: number;
  wrong: number;
  bestCombo: number;
  specialsUsed: number;
}

export interface AtelierMission {
  id: string;
  emoji: string;
  darija: string;
  english: string;
  francais: string;
  test: (s: AtelierSessionStats, level: AtelierLevel) => boolean;
}

export function atelierMissions(level: AtelierLevel): AtelierMission[] {
  const pass = Math.ceil(level.rounds / 2);
  const comboGoal = level.boss ? 5 : 3;
  return [
    {
      id: "pass", emoji: "🎯",
      darija: `كمل بـ ${pass} أجوبة صحيحة على الأقل`,
      english: `Finish with at least ${pass} correct`,
      francais: `Finis avec au moins ${pass} bonnes réponses`,
      test: (s) => s.correct >= pass,
    },
    {
      id: "combo", emoji: "🔥",
      darija: `دير سلسلة ديال ${comboGoal} صحاح ورا بعضهم`,
      english: `Reach a combo of ${comboGoal} in a row`,
      francais: `Atteins un combo de ${comboGoal} d'affilée`,
      test: (s) => s.bestCombo >= comboGoal,
    },
    level.step % 2 === 0
      ? {
          id: "clean", emoji: "✨",
          darija: "سالي بلا حتى غلطة وحدة",
          english: "Finish with no wrong answer",
          francais: "Finis sans aucune erreur",
          test: (s) => s.wrong === 0 && s.correct > 0,
        }
      : {
          id: "special", emoji: "🪞",
          darija: "استعمل المراية ولا اللمعة مرة وحدة على الأقل",
          english: "Use the mirror or the sparkle at least once",
          francais: "Utilise le miroir ou l'éclat au moins une fois",
          test: (s) => s.specialsUsed >= 1,
        },
  ];
}

export function completedAtelierMissions(
  level: AtelierLevel, stats: AtelierSessionStats,
): string[] {
  return atelierMissions(level).filter((m) => m.test(stats, level)).map((m) => `${level.id}:${m.id}`);
}

/** Combo specials: mirror hint at combo 3, protective sparkle at combo 5. */
export function atelierSpecialEarned(comboBefore: number, comboAfter: number): "mirror" | "sparkle" | null {
  if (comboBefore < 5 && comboAfter >= 5) return "sparkle";
  if (comboBefore < 3 && comboAfter >= 3) return "mirror";
  return null;
}

/* ---------------- adjective form helpers ---------------- */

export type AtelierKind = "request" | "agreement" | "placement" | "build" | "comparative" | "irregular";

export interface AtelierVisual {
  emoji: string;
  /** outfit colour after a correct answer */
  color: string;
  accent: string;
  /** mannequin scale after transformation */
  scale: number;
  slot: "dress" | "top" | "pants" | "hat" | "accessory" | "person" | "item";
  /** short French label of the finished look, e.g. the authored example */
  labelFr: string;
}

export interface AtelierRound {
  id: string;
  kind: AtelierKind;
  levelId: string;
  /** evidence id reported to Anime City, e.g. "atelier:grand" */
  itemId: string;
  adjectiveId: string;
  customer: string;
  /** customer line in French; the blank is ___ when there is one */
  promptFr: string;
  /** meaning shown under the prompt (Darija Arabic script / English / simple FR) */
  meaningDarija: string;
  meaningEn: string;
  meaningFr: string;
  /** rule reminder shown by the mirror and after answering */
  hintDarija: string;
  hintEn: string;
  hintFr: string;
  options: string[];
  correct: string;
  /** build rounds: shuffled tiles that rebuild `correct` */
  tiles: string[];
  /** finished correct phrase shown in feedback */
  phraseFr: string;
  visual: AtelierVisual;
}

const COLOR_BY_ID: Record<string, string> = {
  rouge: "#e63946", bleu: "#4361ee", vert: "#2a9d5c", jaune: "#f4c20d",
  noir: "#23232b", blanc: "#f4f1ea", gris: "#8d99ae", rose: "#ff8fab",
  orange: "#fb8500", marron: "#8a5a3b", violet: "#7b2cbf", blond: "#f2d492",
  brun: "#6f4e37", dore: "#d4af37",
};
const GROUP_COLOR: Record<AdjectiveGroupId, string> = {
  "taille-forme": "#c77dff", "age-beaute": "#ff8fab", couleurs: "#ef476f",
  caractere: "#06d6a0", sentiments: "#ffd166", qualite: "#f9c74f",
  quantite: "#4cc9f0", nationalites: "#4361ee", meteo: "#48cae4",
  nourriture: "#fb8500", "vie-travail": "#0077b6",
};
const SCALE_BY_ID: Record<string, number> = {
  grand: 1.14, gros: 1.12, haut: 1.1, petit: 0.86, mince: 0.9, court: 0.9, long: 1.08,
};
const SLOT_BY_NOUN: Record<string, AtelierVisual["slot"]> = {
  robe: "dress", jupe: "dress", chemise: "top", veste: "top", manteau: "top",
  costume: "top", pantalon: "pants", chapeau: "hat", casquette: "hat",
  montre: "accessory", "lunettes": "accessory", gants: "accessory",
  chaussures: "accessory", "écharpe": "accessory", sac: "accessory",
  femme: "person", homme: "person", fille: "person", "garçon": "person",
  client: "person", cliente: "person", voisin: "person", voisine: "person",
  "collègue": "person", "étudiante": "person", "étudiant": "person",
  enfant: "person", "bébé": "person", personne: "person", ami: "person",
  amie: "person", vendeur: "person", chauffeur: "person", candidat: "person",
  "élève": "person", famille: "person", maman: "person", "mère": "person",
  "père": "person", conductrice: "person", "employé": "person",
};

function visualFor(adj: Adjective): AtelierVisual {
  return {
    emoji: adj.emoji,
    color: COLOR_BY_ID[adj.id] ?? GROUP_COLOR[adj.group],
    accent: GROUP_COLOR[adj.group],
    scale: SCALE_BY_ID[adj.id] ?? 1,
    slot: SLOT_BY_NOUN[adj.nounExample.noun] ?? "item",
    labelFr: adj.example,
  };
}

const stripPunct = (w: string) => w.replace(/[.,!?;:«»"]/g, "");
const tokensOf = (phrase: string) => phrase.split(/\s+/).map(stripPunct).filter(Boolean);

export function adjectiveForms(adj: Adjective): string[] {
  return [...new Set([adj.masc, adj.fem, adj.mascPlural, adj.femPlural, adj.mascBeforeVowel ?? ""].filter(Boolean))];
}

/** The exact form used in the authored example phrase. */
export function exampleForm(adj: Adjective): string {
  const forms = new Set(adjectiveForms(adj).map((f) => f.toLowerCase()));
  const hit = tokensOf(adj.example).find((t) => forms.has(t.toLowerCase()));
  return hit ?? adj.masc;
}

export function exampleIsPlural(adj: Adjective): boolean {
  const first = tokensOf(adj.example)[0]?.toLowerCase();
  if (first === "des" || first === "les") return true;
  return ["yeux", "mains", "légumes"].includes(adj.nounExample.noun);
}

/** Correct form for a gender/number, honouring bel/nouvel/vieil before a vowel. */
export function formFor(adj: Adjective, gender: "m" | "f", plural: boolean, noun = ""): string {
  if (plural) return gender === "f" ? adj.femPlural : adj.mascPlural;
  if (gender === "f") return adj.fem;
  if (adj.mascBeforeVowel && /^[aeiouyàâéèêëîïôùûh]/i.test(noun)) return adj.mascBeforeVowel;
  return adj.masc;
}

const blankExample = (adj: Adjective): string => {
  const form = exampleForm(adj);
  const parts = adj.example.split(/\s+/);
  const i = parts.findIndex((p) => stripPunct(p).toLowerCase() === form.toLowerCase());
  if (i < 0) return `${adj.example} ___`;
  parts[i] = "___";
  return parts.join(" ");
};

const genderNumberHint = (adj: Adjective) => {
  const plural = exampleIsPlural(adj);
  const g = adj.nounExample.gender;
  return {
    darija: `الاسم ${g === "f" ? "مؤنث" : "مذكر"} و${plural ? "جمع" : "مفرد"}: الصفة خاصها تتبعو.`,
    english: `The noun is ${g === "f" ? "feminine" : "masculine"} ${plural ? "plural" : "singular"} — the adjective must match it.`,
    francais: `Le nom est ${g === "f" ? "féminin" : "masculin"} ${plural ? "pluriel" : "singulier"} : l'adjectif va avec lui.`,
  };
};

/**
 * Near-miss distractors for an agreement round: the other real forms of the
 * same adjective (masc / fem / plural / before-vowel). Invariable adjectives
 * (rouge, orange, marron…) get the classic learner mutations instead, so
 * there are always exactly three wrong-but-plausible forms.
 */
export function agreementOptions(adj: Adjective, correct: string, rng: () => number): string[] {
  const wrong = new Set<string>();
  for (const f of adjectiveForms(adj)) if (f !== correct) wrong.add(f);
  const mutations = [
    `${correct}s`, `${correct}e`, `${correct}es`,
    correct.replace(/s$/, ""), correct.replace(/e$/, ""),
    `${adj.masc}e`, `${adj.masc}es`, `${adj.fem}s`,
    adj.masc.replace(/x$/, "se"), `${adj.masc}se`,
  ];
  for (const m of mutations) {
    if (wrong.size >= 3) break;
    if (m && m !== correct && m.length > 1) wrong.add(m);
  }
  return shuffleSeeded([correct, ...[...wrong].slice(0, 3)], rng);
}

const PLACEMENT_EXCLUDED = new Set(["tout", "meme", "certain", "autre"]);
export const placementEligible = (adj: Adjective): boolean =>
  adj.placement !== "les-deux" && !PLACEMENT_EXCLUDED.has(adj.id);
export const buildEligible = (adj: Adjective): boolean => adj.placement !== "les-deux";

const COMPARATIVE_EXCLUDED_GROUPS: AdjectiveGroupId[] = ["quantite", "nationalites"];
export const comparativeEligible = (adj: Adjective): boolean =>
  !COMPARATIVE_EXCLUDED_GROUPS.includes(adj.group) &&
  // bon/mauvais compare irregularly (meilleur/pire) — never generate "plus bon"
  !["bon", "mauvais", "meilleur", "pire", "vrai", "faux"].includes(adj.id);

/* ---------------- round builders ---------------- */

function baseRound(
  level: AtelierLevel, adj: Adjective, kind: AtelierKind, index: number,
): Omit<AtelierRound, "promptFr" | "options" | "correct" | "tiles" | "phraseFr" | "hintDarija" | "hintEn" | "hintFr"> {
  return {
    id: `${level.id}:${kind}:${adj.id}`,
    kind,
    levelId: level.id,
    itemId: `${ATELIER_DISTRICT_ID}:${adj.id}`,
    adjectiveId: adj.id,
    customer: customerName(index + level.step * 3),
    meaningDarija: darijaAr(adj.darija),
    meaningEn: adj.english,
    meaningFr: adj.francais,
    visual: visualFor(adj),
  };
}

function agreementRound(level: AtelierLevel, adj: Adjective, index: number, rng: () => number): AtelierRound {
  const correct = exampleForm(adj);
  const hint = genderNumberHint(adj);
  return {
    ...baseRound(level, adj, "agreement", index),
    promptFr: `Je veux : ${blankExample(adj)}.`,
    options: agreementOptions(adj, correct, rng),
    correct,
    tiles: [],
    phraseFr: adj.example,
    hintDarija: hint.darija, hintEn: hint.english, hintFr: hint.francais,
  };
}

function requestRound(
  level: AtelierLevel, adj: Adjective, index: number, rng: () => number, pool: Adjective[],
): AtelierRound {
  const correct = exampleForm(adj);
  const plural = exampleIsPlural(adj);
  const gender = adj.nounExample.gender;
  const seenMeaning = new Set([adj.english.toLowerCase()]);
  const seenForm = new Set([correct.toLowerCase()]);
  const distractors: string[] = [];
  const sameGroup = shuffleSeeded(pool.filter((a) => a.id !== adj.id && a.group === adj.group), rng);
  const rest = shuffleSeeded(pool.filter((a) => a.id !== adj.id && a.group !== adj.group), rng);
  for (const other of [...sameGroup, ...rest]) {
    if (distractors.length >= 3) break;
    const form = formFor(other, gender, plural, adj.nounExample.noun);
    if (seenMeaning.has(other.english.toLowerCase()) || seenForm.has(form.toLowerCase())) continue;
    seenMeaning.add(other.english.toLowerCase());
    seenForm.add(form.toLowerCase());
    distractors.push(form);
  }
  const hint = genderNumberHint(adj);
  return {
    ...baseRound(level, adj, "request", index),
    promptFr: `Bonjour, je cherche : ${blankExample(adj)}.`,
    options: shuffleSeeded([correct, ...distractors], rng),
    correct,
    tiles: [],
    phraseFr: adj.example,
    hintDarija: `شوف المعنى اللي طلب الزبون، ومن بعد الاتفاق. ${hint.darija}`,
    hintEn: `First the meaning the customer asked for, then the agreement. ${hint.english}`,
    hintFr: `D'abord le sens demandé, puis l'accord. ${hint.francais}`,
  };
}

function placementRound(level: AtelierLevel, adj: Adjective, index: number, rng: () => number): AtelierRound {
  const correctPhrase = adj.example;
  const form = exampleForm(adj);
  const toks = tokensOf(correctPhrase);
  const adjAt = toks.findIndex((t) => t.toLowerCase() === form.toLowerCase());
  const nounAt = toks.findIndex((t) => t.toLowerCase() === adj.nounExample.noun.toLowerCase());
  const swapped = [...toks];
  if (adjAt >= 0 && nounAt >= 0 && adjAt !== nounAt) {
    [swapped[adjAt], swapped[nounAt]] = [swapped[nounAt], swapped[adjAt]];
  }
  const wrongGenderForm = formFor(
    adj, adj.nounExample.gender === "f" ? "m" : "f", exampleIsPlural(adj), adj.nounExample.noun,
  );
  const wrongAgreement = toks.map((t) => (t.toLowerCase() === form.toLowerCase() ? wrongGenderForm : t)).join(" ");
  const bothWrong = swapped.map((t) => (t.toLowerCase() === form.toLowerCase() ? wrongGenderForm : t)).join(" ");
  const pluralForm = formFor(adj, adj.nounExample.gender, !exampleIsPlural(adj), adj.nounExample.noun);
  const wrongNumber = toks.map((t) => (t.toLowerCase() === form.toLowerCase() ? pluralForm : t)).join(" ");
  // Invariable adjectives (jeune, rouge…) collapse the gender traps, so add
  // classic learner mutations of the form, in both positions.
  const mutations = [`${form}e`, `${form}es`, `${form}s`, form.replace(/e$/, "")]
    .filter((m) => m && m !== form)
    .flatMap((m) => [
      toks.map((t) => (t.toLowerCase() === form.toLowerCase() ? m : t)).join(" "),
      swapped.map((t) => (t.toLowerCase() === form.toLowerCase() ? m : t)).join(" "),
    ]);
  const options = [...new Set([swapped.join(" "), wrongAgreement, bothWrong, wrongNumber, ...mutations])]
    .filter((o) => o !== correctPhrase).slice(0, 3);
  const before = adj.placement === "avant";
  return {
    ...baseRound(level, adj, "placement", index),
    promptFr: "Je veux exactement ce look, s'il vous plaît.",
    options: shuffleSeeded([correctPhrase, ...options], rng),
    correct: correctPhrase,
    tiles: [],
    phraseFr: correctPhrase,
    hintDarija: before
      ? "هاد الصفة قصيرة وكتستعمل بزاف: كتجي قبل الاسم."
      : "هاد النوع ديال الصفات كيجي بعد الاسم.",
    hintEn: before
      ? "This short, very common adjective goes before the noun."
      : "This kind of adjective goes after the noun.",
    hintFr: before
      ? "Cet adjectif court et très utilisé va avant le nom."
      : "Ce type d'adjectif va après le nom.",
  };
}

function buildRound(level: AtelierLevel, adj: Adjective, index: number, rng: () => number): AtelierRound {
  const phrase = tokensOf(adj.example).join(" ");
  let tiles = shuffleSeeded(tokensOf(adj.example), rng);
  if (tiles.join(" ") === phrase && tiles.length > 2) tiles = [...tiles.slice(1), tiles[0]];
  const before = adj.placement === "avant";
  return {
    ...baseRound(level, adj, "build", index),
    promptFr: "Assemblez mon look, mot par mot.",
    options: [],
    correct: phrase,
    tiles,
    phraseFr: adj.example,
    hintDarija: before ? "الصفة قبل الاسم في هاد اللوك." : "الصفة بعد الاسم في هاد اللوك.",
    hintEn: before ? "The adjective comes before the noun in this look." : "The adjective comes after the noun in this look.",
    hintFr: before ? "L'adjectif vient avant le nom dans ce look." : "L'adjectif vient après le nom dans ce look.",
  };
}

function comparativeRound(level: AtelierLevel, adj: Adjective, index: number, rng: () => number): AtelierRound {
  const plural = exampleIsPlural(adj);
  const gender = adj.nounExample.gender;
  const noun = adj.nounExample.noun;
  const form = formFor(adj, gender, plural, noun);
  const flipped = formFor(adj, gender === "f" ? "m" : "f", plural, noun);
  const renumbered = formFor(adj, gender, !plural, noun);
  // invariable adjectives (orange, marron) need a learner mutation as trap
  const wrongForm = flipped !== form ? flipped : renumbered !== form ? renumbered : `${form}e`;
  const superlative = rng() < 0.45;
  if (superlative) {
    const article = plural ? "les" : gender === "f" ? "la" : "le";
    const wrongArticle = plural ? (gender === "f" ? "la" : "le") : gender === "f" ? "le" : "la";
    const correct = `${article} plus ${form}`;
    const numberTrap = plural
      ? `${article} plus ${formFor(adj, gender, false, noun)}`
      : `les plus ${formFor(adj, gender, true, noun)}`;
    const options = shuffleSeeded([...new Set([
      correct,
      `${wrongArticle} plus ${form}`,
      `${article} plus ${wrongForm}`,
      numberTrap === correct ? `${article} moins ${form}` : numberTrap,
    ])], rng);
    // Placement still rules the superlative: "la plus belle ville" (avant)
    // but "la robe la plus rouge" (après) — never "la plus rouge robe".
    const before = adj.placement === "avant";
    const nounPhrase = plural ? `les ${noun}` : `${gender === "f" ? "la" : "le"} ${noun}`;
    return {
      ...baseRound(level, adj, "comparative", index),
      promptFr: before
        ? plural ? `Ce sont ___ ${noun} de l'atelier. 🏆` : `C'est ___ ${noun} de l'atelier. 🏆`
        : plural ? `Ce sont ${nounPhrase} ___ de l'atelier. 🏆` : `C'est ${nounPhrase} ___ de l'atelier. 🏆`,
      options,
      correct,
      tiles: [],
      phraseFr: before
        ? plural ? `Ce sont ${correct} ${noun} de l'atelier.` : `C'est ${correct} ${noun} de l'atelier.`
        : plural ? `Ce sont ${nounPhrase} ${correct} de l'atelier.` : `C'est ${nounPhrase} ${correct} de l'atelier.`,
      hintDarija: "الأحسن في المجموعة: الأداة والصفة كيتبعو الاسم.",
      hintEn: "The most in the group: the article and the adjective both match the noun.",
      hintFr: "Le maximum dans le groupe : l'article et l'adjectif vont avec le nom.",
    };
  }
  const degrees = [
    { sign: "+", word: "plus" },
    { sign: "−", word: "moins" },
    { sign: "=", word: "aussi" },
  ] as const;
  const degree = degrees[Math.floor(rng() * degrees.length)];
  const subject = plural ? `Ces ${noun} sont` : gender === "f" ? `Cette ${noun} est` : `Ce ${noun} est`;
  const correct = `${degree.word} ${form}`;
  const others = degrees.filter((d) => d.word !== degree.word).map((d) => `${d.word} ${form}`);
  const options = shuffleSeeded([...new Set([correct, ...others, `${degree.word} ${wrongForm}`])], rng);
  return {
    ...baseRound(level, adj, "comparative", index),
    promptFr: `${subject} ___ que l'autre. (${degree.sign})`,
    options,
    correct,
    tiles: [],
    phraseFr: `${subject} ${correct} que l'autre.`,
    hintDarija: "زائد يعني أكثر، ناقص يعني أقل، والمساواة يعني بحال بحال. والصفة كتتبع الاسم.",
    hintEn: "+ means more, − means less, = means as… as. The adjective still matches the noun.",
    hintFr: "+ = plus, − = moins, = = aussi. Et l'adjectif va toujours avec le nom.",
  };
}

function irregularRound(level: AtelierLevel, itemId: string, index: number, rng: () => number): AtelierRound | null {
  const item = comparativeItems.find((c) => c.id === itemId);
  if (!item) return null;
  const adj = adjectives.find((a) => a.id === item.adjectiveId) ?? adjectives[0];
  return {
    ...baseRound(level, adj, "irregular", index),
    id: `${level.id}:irregular:${item.id}`,
    itemId: `${ATELIER_DISTRICT_ID}:${item.id}`,
    adjectiveId: adj.id,
    promptFr: item.prompt,
    meaningDarija: darijaAr(item.darija),
    meaningEn: item.english,
    meaningFr: item.francais,
    options: shuffleSeeded([...new Set(item.options)], rng),
    correct: item.answer,
    tiles: [],
    phraseFr: item.prompt.replace("___", item.answer),
    hintDarija: darijaAr(item.darija),
    hintEn: item.english,
    hintFr: item.francais,
    visual: { ...visualFor(adj), emoji: "👑", color: "#ffd60a" },
  };
}

/* ---------------- session building ---------------- */

function kindPattern(level: AtelierLevel): AtelierKind[] {
  if (level.boss) {
    return ["request", "agreement", "placement", "comparative", "build", "irregular",
      "agreement", "placement", "request", "comparative", "build", "irregular"];
  }
  if (level.step <= 2) {
    return ["request", "agreement", "placement", "build", "agreement", "request", "placement", "build"];
  }
  if (level.step === 6) {
    return ["request", "agreement", "comparative", "placement", "build", "agreement", "comparative", "request"];
  }
  return ["request", "agreement", "placement", "build", "comparative", "agreement", "request", "placement"];
}

const eligibleFor = (kind: AtelierKind, adj: Adjective): boolean =>
  kind === "placement" ? placementEligible(adj)
    : kind === "build" ? buildEligible(adj)
      : kind === "comparative" ? comparativeEligible(adj)
        : true;

/**
 * Build one level session: seeded, no repeated adjective, near-miss options,
 * customers requesting looks, and a visual transformation per round.
 */
export function buildAtelierSession(
  levelId: string,
  opts: { seed?: number; excludeIds?: string[] } = {},
): AtelierRound[] {
  const level = atelierLevelById(levelId);
  const rng = seededRng(opts.seed ?? hashSeed(`${levelId}:${Date.now()}`));
  const excluded = new Set(opts.excludeIds ?? []);
  const pattern = kindPattern(level);
  const pool = atelierPool(level).filter((a) => !excluded.has(a.id));

  // Boss reserves two authored irregular comparatives first so their
  // adjectives cannot repeat in the other rounds.
  const irregularIds = level.boss
    ? shuffleSeeded(comparativeItems, rng).slice(0, pattern.filter((k) => k === "irregular").length).map((c) => c.id)
    : [];
  const reserved = new Set(
    comparativeItems.filter((c) => irregularIds.includes(c.id)).map((c) => c.adjectiveId).filter(Boolean) as string[],
  );
  const remaining = shuffleSeeded(pool.filter((a) => !reserved.has(a.id)), rng);
  const rounds: AtelierRound[] = [];
  let irregularAt = 0;

  pattern.forEach((kind, index) => {
    if (kind === "irregular") {
      const round = irregularRound(level, irregularIds[irregularAt] ?? "", index, rng);
      irregularAt += 1;
      if (round) { rounds.push(round); return; }
    }
    const pickAt = remaining.findIndex((a) => eligibleFor(kind, a));
    const adj = remaining.splice(pickAt >= 0 ? pickAt : 0, 1)[0];
    if (!adj) return;
    const effective: AtelierKind = eligibleFor(kind, adj) ? kind : "agreement";
    rounds.push(
      effective === "request" ? requestRound(level, adj, index, rng, pool)
        : effective === "placement" ? placementRound(level, adj, index, rng)
          : effective === "build" ? buildRound(level, adj, index, rng)
            : effective === "comparative" ? comparativeRound(level, adj, index, rng)
              : agreementRound(level, adj, index, rng),
    );
  });
  return rounds;
}

/**
 * Fresh retry after a wrong answer: a different adjective (and usually a
 * different mechanic), never the prompt that was just missed.
 */
export function buildAtelierRetry(
  levelId: string,
  excludeAdjectiveIds: string[],
  seed: number,
): AtelierRound | null {
  const session = buildAtelierSession(levelId, { seed, excludeIds: excludeAdjectiveIds });
  const fresh = session.find((r) => !excludeAdjectiveIds.includes(r.adjectiveId) && r.kind !== "irregular");
  return fresh ? { ...fresh, id: `${fresh.id}:retry:${seed}` } : null;
}

export function atelierMeaning(round: AtelierRound, lang: HelpLang): string {
  return lang === "darija" ? round.meaningDarija : lang === "francais" ? round.meaningFr : round.meaningEn;
}
export function atelierHint(round: AtelierRound, lang: HelpLang): string {
  return lang === "darija" ? round.hintDarija : lang === "francais" ? round.hintFr : round.hintEn;
}
