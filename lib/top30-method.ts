import {
  conjugate,
  sentenceFor,
  top30Verbs,
  verbById,
  type MasterVerb,
  type Tense,
} from "../data/verb-master";

/**
 * Top 30 in two days: six groups of five, learned as meaning + every pronoun
 * category (je, tu, il/elle/on, nous, vous, ils/elles) across four tenses,
 * then proved by varied separated production drills. Darija meanings are
 * authored in Arabic script here and are never passed through the Arabizi
 * converter. French markers and sentences stay untouched Latin French.
 *
 * Mastery is sampled production, not a claim that all 720 forms are memorised:
 * both meaning directions, at least four non-je pronoun categories, at least
 * two tenses produced with pronouns, and one dialogue/error/ladder/story
 * production proof.
 */

export const TOP30_METHOD_STORAGE_KEY = "frenchy-top30-method-v1";

export const TOP30_DARIJA_MEANINGS: Record<string, string> = {
  etre: "يكون",
  avoir: "يكون عندو / يملك",
  aller: "يمشي",
  faire: "يدير / يصاوب",
  pouvoir: "يقدر",
  vouloir: "يبغي",
  devoir: "خاصّو",
  venir: "يجي",
  prendre: "ياخد",
  mettre: "يحط",
  dire: "يقول",
  voir: "يشوف",
  savoir: "يعرف معلومة",
  connaitre: "يعرف شخص ولا بلاصة",
  parler: "يهضر",
  manger: "ياكل",
  travailler: "يخدم",
  habiter: "يسكن",
  aimer: "يعجبو / يبغي",
  regarder: "يتفرّج",
  ecouter: "يسمع بانتباه",
  acheter: "يشري",
  payer: "يخلّص",
  chercher: "يقلّب على",
  trouver: "يلقى",
  demander: "يسوّل / يطلب",
  donner: "يعطي",
  partir: "يغادر",
  sortir: "يخرج",
  arriver: "يوصل",
};

export function top30DarijaMeaning(verb: MasterVerb): string {
  return TOP30_DARIJA_MEANINGS[verb.id] ?? "";
}

export interface Top30Group {
  index: number;
  day: 1 | 2;
  verbs: MasterVerb[];
}

export const TOP30_GROUPS: Top30Group[] = Array.from({ length: 6 }, (_, index) => ({
  index,
  day: index < 3 ? 1 : 2,
  verbs: top30Verbs.slice(index * 5, index * 5 + 5),
}));

/* ---------------- pronouns ---------------- */

export type Top30PronounId = "je" | "tu" | "ilElleOn" | "nous" | "vous" | "ilsElles";

export interface Top30Pronoun {
  id: Top30PronounId;
  /** Explicit French label; il/elle/on and ils/elles share one verb form each. */
  label: string;
  personIndex: number;
  darija: string;
  english: string;
}

export const TOP30_PRONOUNS: Top30Pronoun[] = [
  { id: "je", label: "je", personIndex: 0, darija: "أنا", english: "I" },
  { id: "tu", label: "tu", personIndex: 1, darija: "نتا / نتي", english: "you" },
  { id: "ilElleOn", label: "il / elle / on", personIndex: 2, darija: "هو / هي / حنا في الهضرة اليومية", english: "he / she / we (spoken)" },
  { id: "nous", label: "nous", personIndex: 3, darija: "حنا", english: "we" },
  { id: "vous", label: "vous", personIndex: 4, darija: "نتوما / نتا بالاحترام", english: "you (plural / polite)" },
  { id: "ilsElles", label: "ils / elles", personIndex: 5, darija: "هوما", english: "they" },
];

export const TOP30_NON_JE_PRONOUNS: Top30PronounId[] = ["tu", "ilElleOn", "nous", "vous", "ilsElles"];
export const TOP30_TENSES: Tense[] = ["imparfait", "passeCompose", "present", "futurSimple"];

export function top30Pronoun(id: Top30PronounId): Top30Pronoun {
  return TOP30_PRONOUNS.find((pronoun) => pronoun.id === id) ?? TOP30_PRONOUNS[0];
}

const VOWEL_START = /^[aeiouyhàâäéèêëîïôöùûü]/i;

/** Subject + conjugated form, e.g. "il / elle / on est", "j'ai", "nous avons". */
export function top30PronounForm(
  verb: MasterVerb,
  pronounId: Top30PronounId,
  tense: Tense = "present",
): string {
  const pronoun = top30Pronoun(pronounId);
  const form = conjugate(verb, tense)[pronoun.personIndex];
  if (pronounId === "je" && VOWEL_START.test(form)) return `j'${form}`;
  return `${pronoun.label} ${form}`;
}

/** Full sentence with the verb's complement, optionally with a time marker. */
export function top30PronounSentence(
  verb: MasterVerb,
  pronounId: Top30PronounId,
  tense: Tense = "present",
  marker?: string,
): string {
  const core = top30PronounForm(verb, pronounId, tense);
  const sentence = verb.complement ? `${core} ${verb.complement}` : core;
  const capitalised = sentence.charAt(0).toUpperCase() + sentence.slice(1);
  return marker ? `${marker}, ${sentence}.` : `${capitalised}.`;
}

export const TOP30_TENSE_MARKERS: Record<Tense, string> = {
  imparfait: "Avant, chaque jour",
  passeCompose: "Hier",
  present: "Aujourd'hui",
  futurSimple: "Demain",
};

export interface Top30TimelineRow {
  tense: Tense;
  marker: string;
  sentence: string;
}

/** Avant / Hier / Aujourd'hui / Demain for any pronoun category. */
export function top30Timeline(verb: MasterVerb, pronounId: Top30PronounId): Top30TimelineRow[] {
  return TOP30_TENSES.map((tense) => ({
    tense,
    marker: TOP30_TENSE_MARKERS[tense],
    sentence: top30PronounSentence(verb, pronounId, tense, TOP30_TENSE_MARKERS[tense]),
  }));
}

/** Present ladder: every pronoun category, ready to chant aloud. */
export function top30PresentLadder(verb: MasterVerb): { pronoun: Top30Pronoun; form: string }[] {
  return TOP30_PRONOUNS.map((pronoun) => ({
    pronoun,
    form: top30PronounForm(verb, pronoun.id, "present"),
  }));
}

/** Every pronoun × every tense form for one verb (reference data). */
export function top30AllPronounForms(
  verb: MasterVerb,
): Record<Tense, { pronoun: Top30Pronoun; form: string }[]> {
  return Object.fromEntries(
    TOP30_TENSES.map((tense) => [
      tense,
      TOP30_PRONOUNS.map((pronoun) => ({
        pronoun,
        form: top30PronounForm(verb, pronoun.id, tense),
      })),
    ]),
  ) as Record<Tense, { pronoun: Top30Pronoun; form: string }[]>;
}

/* ---------------- stories with varied pronouns ---------------- */

export interface Top30StorySegment {
  verbId: string;
  pronoun: Top30PronounId;
  before: string;
  answer: string;
  after: string;
}

export interface Top30Story {
  groupIndex: number;
  titleDarija: string;
  titleEnglish: string;
  titleFrancais: string;
  segments: Top30StorySegment[];
}

/**
 * One coherent scene per group; every target verb is used and the subjects
 * vary across pronouns instead of staying with je. The pronoun assignment is
 * rotated so that, together with the drill queue, each verb is produced with
 * every non-je pronoun category during its group session.
 */
export const TOP30_STORIES: Top30Story[] = [
  {
    groupIndex: 0,
    titleDarija: "الموعد والخدمة",
    titleEnglish: "The appointment and work",
    titleFrancais: "Le rendez-vous et le travail",
    segments: [
      { verbId: "etre", pronoun: "ilElleOn", before: "Il ", answer: "est", after: " fatigué. " },
      { verbId: "avoir", pronoun: "nous", before: "Nous ", answer: "avons", after: " un rendez-vous. " },
      { verbId: "aller", pronoun: "vous", before: "Vous ", answer: "allez", after: " au travail. " },
      { verbId: "faire", pronoun: "ilsElles", before: "Ils ", answer: "font", after: " de leur mieux. " },
      { verbId: "pouvoir", pronoun: "tu", before: "Tu ", answer: "peux", after: " réussir." },
    ],
  },
  {
    groupIndex: 1,
    titleDarija: "الصباح قبل الوكالة",
    titleEnglish: "The morning before the agency",
    titleFrancais: "Le matin avant l'agence",
    segments: [
      { verbId: "vouloir", pronoun: "nous", before: "Nous ", answer: "voulons", after: " un travail stable. " },
      { verbId: "devoir", pronoun: "vous", before: "Vous ", answer: "devez", after: " partir tôt. " },
      { verbId: "venir", pronoun: "ilsElles", before: "Ils ", answer: "viennent", after: " à l'agence avec leur dossier. " },
      { verbId: "prendre", pronoun: "tu", before: "Tu ", answer: "prends", after: " le train. " },
      { verbId: "mettre", pronoun: "ilElleOn", before: "Elle ", answer: "met", after: " ses documents dans son sac." },
    ],
  },
  {
    groupIndex: 2,
    titleDarija: "أول نهار مع المسؤول",
    titleEnglish: "First day with the manager",
    titleFrancais: "Premier jour avec le responsable",
    segments: [
      { verbId: "dire", pronoun: "vous", before: "Vous ", answer: "dites", after: " bonjour au responsable. " },
      { verbId: "voir", pronoun: "ilsElles", before: "Elles ", answer: "voient", after: " les horaires sur le mur. " },
      { verbId: "savoir", pronoun: "tu", before: "Tu ", answer: "sais", after: " préparer les commandes. " },
      { verbId: "connaitre", pronoun: "ilElleOn", before: "Il ", answer: "connaît", after: " ce quartier. " },
      { verbId: "parler", pronoun: "nous", before: "Nous ", answer: "parlons", after: " lentement, mais avec confiance." },
    ],
  },
  {
    groupIndex: 3,
    titleDarija: "نهار الخدمة",
    titleEnglish: "A work day",
    titleFrancais: "Une journée de travail",
    segments: [
      { verbId: "manger", pronoun: "ilsElles", before: "Ils ", answer: "mangent", after: " avant le service. " },
      { verbId: "travailler", pronoun: "tu", before: "Tu ", answer: "travailles", after: " avec une équipe calme. " },
      { verbId: "habiter", pronoun: "ilElleOn", before: "On ", answer: "habite", after: " près de la gare. " },
      { verbId: "aimer", pronoun: "nous", before: "Nous ", answer: "aimons", after: " le contact avec les clients. " },
      { verbId: "regarder", pronoun: "vous", before: "Vous ", answer: "regardez", after: " l'heure avant de partir." },
    ],
  },
  {
    groupIndex: 4,
    titleDarija: "الخلاص والقلب على خدمة",
    titleEnglish: "Paying and looking for work",
    titleFrancais: "Payer et chercher un travail",
    segments: [
      { verbId: "ecouter", pronoun: "tu", before: "Tu ", answer: "écoutes", after: " les consignes du responsable. " },
      { verbId: "acheter", pronoun: "ilElleOn", before: "Il ", answer: "achète", after: " un ticket pour le train. " },
      { verbId: "payer", pronoun: "nous", before: "Nous ", answer: "payons", after: " le loyer chaque mois. " },
      { verbId: "chercher", pronoun: "vous", before: "Vous ", answer: "cherchez", after: " un travail à temps partiel. " },
      { verbId: "trouver", pronoun: "ilsElles", before: "Elles ", answer: "trouvent", after: " des offres près de chez elles." },
    ],
  },
  {
    groupIndex: 5,
    titleDarija: "من الدار حتى الخدمة",
    titleEnglish: "From home to work",
    titleFrancais: "De la maison au travail",
    segments: [
      { verbId: "demander", pronoun: "ilElleOn", before: "Elle ", answer: "demande", after: " les horaires au responsable. " },
      { verbId: "donner", pronoun: "nous", before: "Nous ", answer: "donnons", after: " notre numéro à l'agence. " },
      { verbId: "partir", pronoun: "vous", before: "Vous ", answer: "partez", after: " de la maison à sept heures. " },
      { verbId: "sortir", pronoun: "ilsElles", before: "Ils ", answer: "sortent", after: " du train à la gare. " },
      { verbId: "arriver", pronoun: "tu", before: "Tu ", answer: "arrives", after: " au travail en avance." },
    ],
  },
];

export function top30StorySentence(segment: Top30StorySegment): string {
  return `${segment.before}${segment.answer}${segment.after}`.trim();
}

/** The objective choice that proves the story segment: subject + form. */
export function top30StoryCorrectChoice(segment: Top30StorySegment): string {
  const verb = verbById[segment.verbId];
  return verb ? top30PronounForm(verb, segment.pronoun, "present") : segment.answer;
}

export function top30ExampleSentence(verb: MasterVerb): string {
  return `${sentenceFor(verb, "present", 0)}.`;
}

/* ---------------- evidence and mastery ---------------- */

export type Top30DrillKind =
  | "meaningToVerb"
  | "verbToMeaning"
  | "pronounFlip"
  | "pronounTense"
  | "dialogue"
  | "errorHunt"
  | "ladder";

export const TOP30_DRILL_KINDS: Top30DrillKind[] = [
  "meaningToVerb",
  "verbToMeaning",
  "pronounFlip",
  "pronounTense",
  "dialogue",
  "errorHunt",
  "ladder",
];

export type Top30Phase = "learn" | "drills" | "story" | "cumulative" | "review" | "done";
export type Top30SessionKind = "group" | "day2Review" | "final";

export interface Top30VerbEvidence {
  meaningToVerb: boolean;
  verbToMeaning: boolean;
  /** Correct production per pronoun category. */
  pronouns: Record<Top30PronounId, boolean>;
  /** Correct production per tense (with a pronoun, never je-only by design). */
  tenses: Record<Tense, boolean>;
  /** Dialogue, error-hunt, ladder or story production proof. */
  production: boolean;
  correct: number;
  wrong: number;
  lastAt: number;
}

export interface Top30QueueItem {
  id: string;
  verbId: string;
  kind: Top30DrillKind;
  tense?: Tense;
  /** Target pronoun category the learner must produce. */
  pronoun: Top30PronounId;
  /** Source pronoun for flip / dialogue / error prompts. */
  sourcePronoun?: Top30PronounId;
  /** French prompt sentence/question for flip, dialogue and error drills. */
  promptFr?: string;
  /** Ladder: pronoun sequence to say aloud before the checkpoint choice. */
  sequence?: Top30PronounId[];
  choices: string[];
  correctChoice: string;
  attempts: number;
}

export interface Top30Session {
  kind: Top30SessionKind;
  groupIndex: number | null;
  phase: Top30Phase;
  index: number;
  queue: Top30QueueItem[];
  storyStep: number;
  revealed: boolean;
  feedback: { choice: string; correct: boolean } | null;
  answered: number;
  correct: number;
  verbResults: Record<string, boolean>;
  srsReported: boolean;
  seed: number;
  startedAt: number;
}

export interface Top30MethodState {
  version: 2;
  evidence: Record<string, Top30VerbEvidence>;
  completedGroups: number[];
  day2ReviewDone: boolean;
  finalDone: boolean;
  session: Top30Session | null;
  updatedAt: number;
}

function emptyPronounEvidence(): Record<Top30PronounId, boolean> {
  return { je: false, tu: false, ilElleOn: false, nous: false, vous: false, ilsElles: false };
}

function emptyTenseEvidence(): Record<Tense, boolean> {
  return { imparfait: false, passeCompose: false, present: false, futurSimple: false };
}

export function emptyEvidence(): Top30VerbEvidence {
  return {
    meaningToVerb: false,
    verbToMeaning: false,
    pronouns: emptyPronounEvidence(),
    tenses: emptyTenseEvidence(),
    production: false,
    correct: 0,
    wrong: 0,
    lastAt: 0,
  };
}

export function emptyTop30MethodState(): Top30MethodState {
  return {
    version: 2,
    evidence: {},
    completedGroups: [],
    day2ReviewDone: false,
    finalDone: false,
    session: null,
    updatedAt: 0,
  };
}

export function evidenceFor(state: Top30MethodState, verbId: string): Top30VerbEvidence {
  return state.evidence[verbId] ?? emptyEvidence();
}

export function meaningEvidenceCount(evidence: Top30VerbEvidence): number {
  return (evidence.meaningToVerb ? 1 : 0) + (evidence.verbToMeaning ? 1 : 0);
}

export function nonJePronounCount(evidence: Top30VerbEvidence): number {
  return TOP30_NON_JE_PRONOUNS.filter((pronoun) => evidence.pronouns[pronoun]).length;
}

export function tenseEvidenceCount(evidence: Top30VerbEvidence): number {
  return TOP30_TENSES.filter((tense) => evidence.tenses[tense]).length;
}

/**
 * Mastery gates passed, 0-4: meaning both directions, at least four non-je
 * pronoun categories, at least two tenses, and a production proof.
 */
export function evidenceCount(evidence: Top30VerbEvidence): number {
  return (
    (meaningEvidenceCount(evidence) === 2 ? 1 : 0) +
    (nonJePronounCount(evidence) >= 4 ? 1 : 0) +
    (tenseEvidenceCount(evidence) >= 2 ? 1 : 0) +
    (evidence.production ? 1 : 0)
  );
}

export function isTop30VerbMastered(state: Top30MethodState, verbId: string): boolean {
  return evidenceCount(evidenceFor(state, verbId)) === 4;
}

export interface Top30MethodCounts {
  mastered: number;
  meaningToVerb: number;
  verbToMeaning: number;
  meaningBoth: number;
  /** Verbs with correct production per pronoun category. */
  pronouns: Record<Top30PronounId, number>;
  /** Verbs passing the pronoun gate (at least four non-je categories). */
  pronounGate: number;
  /** Verbs with correct production per tense. */
  tenses: Record<Tense, number>;
  /** Verbs passing the tense gate (at least two tenses). */
  tense: number;
  production: number;
  completedGroups: number;
}

export function top30MethodCounts(state: Top30MethodState): Top30MethodCounts {
  const counts: Top30MethodCounts = {
    mastered: 0,
    meaningToVerb: 0,
    verbToMeaning: 0,
    meaningBoth: 0,
    pronouns: { je: 0, tu: 0, ilElleOn: 0, nous: 0, vous: 0, ilsElles: 0 },
    pronounGate: 0,
    tenses: { imparfait: 0, passeCompose: 0, present: 0, futurSimple: 0 },
    tense: 0,
    production: 0,
    completedGroups: state.completedGroups.length,
  };
  for (const verb of top30Verbs) {
    const evidence = evidenceFor(state, verb.id);
    if (evidence.meaningToVerb) counts.meaningToVerb += 1;
    if (evidence.verbToMeaning) counts.verbToMeaning += 1;
    if (meaningEvidenceCount(evidence) === 2) counts.meaningBoth += 1;
    for (const pronoun of TOP30_PRONOUNS) {
      if (evidence.pronouns[pronoun.id]) counts.pronouns[pronoun.id] += 1;
    }
    if (nonJePronounCount(evidence) >= 4) counts.pronounGate += 1;
    for (const tense of TOP30_TENSES) {
      if (evidence.tenses[tense]) counts.tenses[tense] += 1;
    }
    if (tenseEvidenceCount(evidence) >= 2) counts.tense += 1;
    if (evidence.production) counts.production += 1;
    if (evidenceCount(evidence) === 4) counts.mastered += 1;
  }
  return counts;
}

/* ---------------- deterministic queue building ---------------- */

function rngFromSeed(seed: number): () => number {
  let value = (Math.floor(Math.abs(seed)) || 1) >>> 0;
  return () => {
    value += 0x6d2b79f5;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled<T>(items: T[], rng: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function uniqueChoices(correct: string, candidates: string[], rng: () => number): string[] {
  const seen = new Set([correct]);
  const distractors: string[] = [];
  for (const candidate of candidates) {
    if (!seen.has(candidate)) {
      seen.add(candidate);
      distractors.push(candidate);
    }
    if (distractors.length >= 3) break;
  }
  return shuffled([correct, ...distractors], rng);
}

function otherPronouns(exclude: Top30PronounId[], rng: () => number): Top30PronounId[] {
  return shuffled(
    TOP30_PRONOUNS.map((pronoun) => pronoun.id).filter((id) => !exclude.includes(id)),
    rng,
  );
}

function otherTenses(exclude: Tense, rng: () => number): Tense[] {
  return shuffled(TOP30_TENSES.filter((tense) => tense !== exclude), rng);
}

function choiceVerbIds(verb: MasterVerb, pool: MasterVerb[], rng: () => number): string[] {
  const others = shuffled(pool.filter((v) => v.id !== verb.id), rng).slice(0, 3);
  const fallback = shuffled(top30Verbs.filter((v) => v.id !== verb.id && !others.some((o) => o.id === v.id)), rng);
  return shuffled([verb.id, ...[...others, ...fallback].slice(0, 3).map((v) => v.id)], rng);
}

interface DrillSpec {
  kind: Top30DrillKind;
  pronoun: Top30PronounId;
  tense: Tense;
}

function makeQueueItem(
  verb: MasterVerb,
  spec: DrillSpec,
  pool: MasterVerb[],
  rng: () => number,
  id: string,
): Top30QueueItem {
  const { kind, pronoun, tense } = spec;
  const base = { id, verbId: verb.id, kind, attempts: 0 };

  if (kind === "meaningToVerb" || kind === "verbToMeaning") {
    return {
      ...base,
      tense: "present" as Tense,
      pronoun,
      choices: choiceVerbIds(verb, pool, rng),
      correctChoice: verb.id,
    };
  }

  if (kind === "pronounFlip") {
    const source = otherPronouns([pronoun], rng)[0];
    const correctChoice = top30PronounForm(verb, pronoun, tense);
    const candidates = [
      top30PronounForm(verb, source, tense),
      top30PronounForm(verb, pronoun, otherTenses(tense, rng)[0]),
      ...otherPronouns([pronoun, source], rng).map((p) => top30PronounForm(verb, p, tense)),
    ];
    return {
      ...base,
      tense,
      pronoun,
      sourcePronoun: source,
      promptFr: top30PronounSentence(verb, source, tense),
      choices: uniqueChoices(correctChoice, candidates, rng),
      correctChoice,
    };
  }

  if (kind === "pronounTense") {
    const correctChoice = top30PronounForm(verb, pronoun, tense);
    const altTense = otherTenses(tense, rng)[0];
    const altPronoun = otherPronouns([pronoun], rng)[0];
    const candidates = [
      top30PronounForm(verb, pronoun, altTense),
      top30PronounForm(verb, altPronoun, tense),
      top30PronounForm(verb, altPronoun, altTense),
      ...otherPronouns([pronoun, altPronoun], rng).map((p) => top30PronounForm(verb, p, tense)),
    ];
    return {
      ...base,
      tense,
      pronoun,
      choices: uniqueChoices(correctChoice, candidates, rng),
      correctChoice,
    };
  }

  if (kind === "dialogue") {
    // Natural question -> answer pronoun shifts. Tu/vous answers are not
    // natural here, so they fall back to je/nous production.
    const pair: { source: Top30PronounId; target: Top30PronounId } =
      pronoun === "nous" || pronoun === "vous"
        ? { source: "vous", target: "nous" }
        : pronoun === "ilElleOn"
          ? { source: "ilElleOn", target: "ilElleOn" }
          : pronoun === "ilsElles"
            ? { source: "ilsElles", target: "ilsElles" }
            : { source: "tu", target: "je" };
    const useOn = pair.target === "ilElleOn" && rng() < 0.5;
    const subject = useOn ? "on" : top30Pronoun(pair.source).label.split(" / ")[0];
    const sourceForm = conjugate(verb, "present")[top30Pronoun(pair.source).personIndex];
    const questionCore = verb.complement ? `${subject} ${sourceForm} ${verb.complement}` : `${subject} ${sourceForm}`;
    const promptFr = `${questionCore.charAt(0).toUpperCase()}${questionCore.slice(1)} ?`;
    const answerSubject = useOn ? "on" : top30Pronoun(pair.target).label.split(" / ")[0];
    const targetForm = conjugate(verb, "present")[top30Pronoun(pair.target).personIndex];
    const answerCore =
      pair.target === "je" && VOWEL_START.test(targetForm)
        ? `j'${targetForm}`
        : `${answerSubject} ${targetForm}`;
    const correctChoice = `Oui, ${verb.complement ? `${answerCore} ${verb.complement}` : answerCore}.`;
    const candidates = otherPronouns([pair.target], rng).map((p) => {
      const core = top30PronounForm(verb, p, "present");
      return `Oui, ${verb.complement ? `${core} ${verb.complement}` : core}.`;
    });
    return {
      ...base,
      tense: "present" as Tense,
      pronoun: pair.target,
      sourcePronoun: pair.source,
      promptFr,
      choices: uniqueChoices(correctChoice, candidates, rng),
      correctChoice,
    };
  }

  if (kind === "errorHunt") {
    const correctForm = conjugate(verb, tense)[top30Pronoun(pronoun).personIndex];
    const wrongSource =
      otherPronouns([pronoun], rng).find(
        (p) => conjugate(verb, tense)[top30Pronoun(p).personIndex] !== correctForm,
      ) ?? "je";
    const wrongForm = conjugate(verb, tense)[top30Pronoun(wrongSource).personIndex];
    const label = top30Pronoun(pronoun).label;
    const wrongCore = pronoun === "je" && VOWEL_START.test(wrongForm) ? `j'${wrongForm}` : `${label} ${wrongForm}`;
    const promptFr = `${(verb.complement ? `${wrongCore} ${verb.complement}` : wrongCore).replace(/^./, (c) => c.toUpperCase())}.`;
    const correctChoice = top30PronounSentence(verb, pronoun, tense);
    const candidates = [
      promptFr,
      ...otherPronouns([pronoun], rng).map((p) => top30PronounSentence(verb, p, tense)),
      top30PronounSentence(verb, pronoun, otherTenses(tense, rng)[0]),
    ];
    return {
      ...base,
      tense,
      pronoun,
      sourcePronoun: wrongSource,
      promptFr,
      choices: uniqueChoices(correctChoice, candidates, rng),
      correctChoice,
    };
  }

  // ladder: say the whole pronoun ladder aloud, then prove one checkpoint.
  const sequence = shuffled(TOP30_PRONOUNS.map((p) => p.id), rng);
  const correctChoice = top30PronounForm(verb, pronoun, "present");
  const candidates = otherPronouns([pronoun], rng).map((p) => top30PronounForm(verb, p, "present"));
  return {
    ...base,
    tense: "present" as Tense,
    pronoun,
    sequence,
    choices: uniqueChoices(correctChoice, candidates, rng),
    correctChoice,
  };
}

function avoidAdjacentSameVerb(items: Top30QueueItem[], rng: () => number): Top30QueueItem[] {
  const byVerb = new Map<string, Top30QueueItem[]>();
  for (const item of items) {
    const bucket = byVerb.get(item.verbId) ?? [];
    bucket.push(item);
    byVerb.set(item.verbId, bucket);
  }
  for (const bucket of byVerb.values()) {
    const shuffledBucket = shuffled(bucket, rng);
    bucket.splice(0, bucket.length, ...shuffledBucket);
  }
  const out: Top30QueueItem[] = [];
  while (out.length < items.length) {
    const previous = out[out.length - 1]?.verbId;
    const candidates = [...byVerb.entries()]
      .filter(([verbId, bucket]) => bucket.length > 0 && verbId !== previous)
      .sort((a, b) => b[1].length - a[1].length);
    const maxRemaining = candidates[0]?.[1].length ?? 0;
    const tied = candidates.filter(([, bucket]) => bucket.length === maxRemaining);
    const picked = tied.length
      ? tied[Math.floor(rng() * tied.length)]
      : [...byVerb.entries()].find(([, bucket]) => bucket.length > 0)!;
    out.push(picked[1].pop()!);
  }
  return out;
}

/**
 * Group drill queue: five varied drills per verb. Target pronouns rotate so
 * meaning, flip, pronoun+tense and production each hit a different non-je
 * category, and the story segment hits the fifth.
 */
function buildDrillQueue(groupIndex: number, seed: number): Top30QueueItem[] {
  const rng = rngFromSeed(seed + groupIndex * 101);
  const verbs = TOP30_GROUPS[groupIndex].verbs;
  const productionTargets = verbs.map((_, i) =>
    TOP30_NON_JE_PRONOUNS[(i + groupIndex + 5) % 5],
  );
  const dialogueEligible = productionTargets
    .map((pronoun, i) => ({ pronoun, i }))
    .filter(({ pronoun }) => pronoun === "nous" || pronoun === "ilElleOn" || pronoun === "ilsElles")
    .map(({ i }) => i);
  const productionKinds: Top30DrillKind[] = verbs.map((_, i) =>
    i % 2 === 0 ? "errorHunt" : "ladder",
  );
  // Guarantee dialogue + error hunt + ladder in every group. Dialogue is
  // only assigned where the answer pronoun is natural (nous/il/ils).
  productionKinds[dialogueEligible[0]] = "dialogue";
  const errorIndex = productionKinds.findIndex((kind, i) => kind !== "dialogue" && i !== dialogueEligible[0]);
  productionKinds[errorIndex] = "errorHunt";
  const ladderIndex = productionKinds.findIndex(
    (kind, i) => i !== dialogueEligible[0] && i !== errorIndex,
  );
  productionKinds[ladderIndex] = "ladder";
  if (dialogueEligible[1] !== undefined) productionKinds[dialogueEligible[1]] = "dialogue";
  const items: Top30QueueItem[] = [];
  verbs.forEach((verb, i) => {
    const target = (offset: number) => TOP30_NON_JE_PRONOUNS[(i + groupIndex + 1 + offset) % 5];
    const tenseAt = (offset: number) => TOP30_TENSES[(i + groupIndex + offset) % 4];
    const productionKind = productionKinds[i];
    const productionTarget = target(4);
    const specs: DrillSpec[] = [
      { kind: "meaningToVerb", pronoun: target(1), tense: "present" },
      { kind: "verbToMeaning", pronoun: "je", tense: "present" },
      { kind: "pronounFlip", pronoun: target(2), tense: tenseAt(0) },
      { kind: "pronounTense", pronoun: target(3), tense: tenseAt(1) },
      { kind: productionKind, pronoun: productionTarget, tense: tenseAt(2) },
    ];
    specs.forEach((spec, j) => {
      items.push(makeQueueItem(verb, spec, verbs, rng, `drill-${groupIndex}-${verb.id}-${j}-${spec.kind}`));
    });
  });
  return avoidAdjacentSameVerb(items, rng);
}

function buildMixedQueue(
  verbs: MasterVerb[],
  pool: MasterVerb[],
  seed: number,
  prefix: string,
): Top30QueueItem[] {
  const rng = rngFromSeed(seed);
  const kindOffset = Math.floor(rng() * TOP30_DRILL_KINDS.length);
  const pronounOffset = Math.floor(rng() * TOP30_PRONOUNS.length);
  const tenseOffset = Math.floor(rng() * TOP30_TENSES.length);
  let flexibleIndex = 0;
  const items = verbs.map((verb, i) => {
    const kind = TOP30_DRILL_KINDS[(i + kindOffset) % TOP30_DRILL_KINDS.length];
    const pronoun = TOP30_PRONOUNS[(i + pronounOffset) % TOP30_PRONOUNS.length].id;
    const flexible = kind === "pronounFlip" || kind === "pronounTense" || kind === "errorHunt";
    const tense = flexible
      ? TOP30_TENSES[(flexibleIndex++ + tenseOffset) % TOP30_TENSES.length]
      : "present";
    return makeQueueItem(verb, { kind, pronoun, tense }, pool, rng, `${prefix}-${verb.id}-${i}`);
  });
  return avoidAdjacentSameVerb(items, rng);
}

function buildCumulativeQueue(groupIndex: number, seed: number): Top30QueueItem[] {
  const rng = rngFromSeed(seed + groupIndex * 307 + 31);
  const pool = top30Verbs.slice(0, (groupIndex + 1) * 5);
  const current = TOP30_GROUPS[groupIndex].verbs;
  const previous = shuffled(top30Verbs.slice(0, groupIndex * 5), rng).slice(0, 5);
  // Twelve items guarantee enough tense-flexible drills to sample all four
  // tenses as well as every pronoun. Group 1 repeats its five verbs with
  // different drills because there is no previous group yet.
  const verbs = previous.length
    ? [...current, ...previous, current[0], previous[0]]
    : [...current, ...current, current[0], current[1]];
  return buildMixedQueue(verbs, pool, seed + groupIndex * 307 + 31, `cumulative-${groupIndex}`);
}

/* ---------------- sessions ---------------- */

function baseSession(kind: Top30SessionKind, groupIndex: number | null, seed: number): Top30Session {
  return {
    kind,
    groupIndex,
    phase: kind === "group" ? "learn" : "review",
    index: 0,
    queue: [],
    storyStep: 0,
    revealed: false,
    feedback: null,
    answered: 0,
    correct: 0,
    verbResults: {},
    srsReported: false,
    seed,
    startedAt: Date.now(),
  };
}

export function startGroupSession(
  state: Top30MethodState,
  groupIndex: number,
  seed: number = Date.now(),
): Top30MethodState {
  const safeGroup = Math.min(5, Math.max(0, Math.floor(groupIndex)));
  return { ...state, session: baseSession("group", safeGroup, seed), updatedAt: Date.now() };
}

export function startReviewSession(
  state: Top30MethodState,
  kind: Exclude<Top30SessionKind, "group">,
  seed: number = Date.now(),
): Top30MethodState {
  const verbs = kind === "day2Review" ? top30Verbs.slice(0, 15) : top30Verbs;
  const session = baseSession(kind, null, seed);
  session.queue = buildMixedQueue(verbs, verbs, seed + (kind === "final" ? 997 : 499), kind);
  return { ...state, session, updatedAt: Date.now() };
}

export type Top30RecommendedAction =
  | { kind: "continue"; groupIndex: number | null }
  | { kind: "group"; groupIndex: number }
  | { kind: "day2Review" }
  | { kind: "final" };

export function recommendedTop30Action(state: Top30MethodState): Top30RecommendedAction {
  if (state.session && state.session.phase !== "done") {
    return { kind: "continue", groupIndex: state.session.groupIndex };
  }
  const done = new Set(state.completedGroups);
  const firstDay1 = [0, 1, 2].find((group) => !done.has(group));
  if (firstDay1 !== undefined) return { kind: "group", groupIndex: firstDay1 };
  if (!state.day2ReviewDone) return { kind: "day2Review" };
  const firstDay2 = [3, 4, 5].find((group) => !done.has(group));
  if (firstDay2 !== undefined) return { kind: "group", groupIndex: firstDay2 };
  return { kind: "final" };
}

function withSession(state: Top30MethodState, session: Top30Session): Top30MethodState {
  return { ...state, session, updatedAt: Date.now() };
}

export function advanceLearn(state: Top30MethodState): Top30MethodState {
  const session = state.session;
  if (!session || session.kind !== "group" || session.phase !== "learn" || session.groupIndex === null) return state;
  if (session.index < 4) return withSession(state, { ...session, index: session.index + 1 });
  return withSession(state, {
    ...session,
    phase: "drills",
    index: 0,
    queue: buildDrillQueue(session.groupIndex, session.seed),
    revealed: false,
    feedback: null,
  });
}

export function revealCurrent(state: Top30MethodState): Top30MethodState {
  if (!state.session || state.session.feedback) return state;
  return withSession(state, { ...state.session, revealed: true });
}

function applyEvidence(
  previous: Top30VerbEvidence,
  item: Pick<Top30QueueItem, "kind" | "pronoun" | "tense">,
  correct: boolean,
  now: number,
): Top30VerbEvidence {
  const evidence: Top30VerbEvidence = {
    ...previous,
    pronouns: { ...previous.pronouns },
    tenses: { ...previous.tenses },
    correct: previous.correct + (correct ? 1 : 0),
    wrong: previous.wrong + (correct ? 0 : 1),
    lastAt: now,
  };
  if (item.kind === "meaningToVerb") evidence.meaningToVerb = correct;
  if (item.kind === "verbToMeaning") evidence.verbToMeaning = correct;
  if (item.pronoun && item.kind !== "verbToMeaning") {
    evidence.pronouns[item.pronoun] = correct;
  }
  if (item.tense && item.kind !== "verbToMeaning") {
    evidence.tenses[item.tense] = correct;
  }
  if (item.kind === "dialogue" || item.kind === "errorHunt" || item.kind === "ladder") {
    evidence.production = correct;
  }
  return evidence;
}

export function answerCurrent(
  state: Top30MethodState,
  choice: string,
  now: number = Date.now(),
): Top30MethodState {
  const session = state.session;
  if (!session || session.feedback || !session.revealed) return state;
  const item = session.queue[session.index];
  if (!item || !item.choices.includes(choice)) return state;
  const correct = choice === item.correctChoice;
  const evidence = applyEvidence(evidenceFor(state, item.verbId), item, correct, now);
  let queue = session.queue.map((q, i) => (i === session.index ? { ...q, attempts: q.attempts + 1 } : q));
  if (!correct) {
    const cloneBase = { ...item, attempts: item.attempts + 1 };
    const afterThree = { ...cloneBase, id: `${item.id}-retry-${item.attempts + 1}-after3` };
    const atEnd = { ...cloneBase, id: `${item.id}-retry-${item.attempts + 1}-end` };
    const insertAt = Math.min(queue.length, session.index + 4);
    queue = [...queue.slice(0, insertAt), afterThree, ...queue.slice(insertAt), atEnd];
  }
  return {
    ...state,
    evidence: { ...state.evidence, [item.verbId]: evidence },
    session: {
      ...session,
      queue,
      feedback: { choice, correct },
      answered: session.answered + 1,
      correct: session.correct + (correct ? 1 : 0),
      verbResults: {
        ...session.verbResults,
        [item.verbId]: session.verbResults[item.verbId] !== false && correct,
      },
    },
    updatedAt: now,
  };
}

export function answerStory(
  state: Top30MethodState,
  choice: string,
  now: number = Date.now(),
): Top30MethodState {
  const session = state.session;
  if (!session || session.kind !== "group" || session.phase !== "story" || session.groupIndex === null) return state;
  if (!session.revealed || session.feedback || session.storyStep >= 5) return state;
  const segment = TOP30_STORIES[session.groupIndex].segments[session.storyStep];
  const correct = choice === top30StoryCorrectChoice(segment);
  const previous = evidenceFor(state, segment.verbId);
  const evidence: Top30VerbEvidence = {
    ...previous,
    pronouns: { ...previous.pronouns, [segment.pronoun]: correct },
    tenses: { ...previous.tenses, present: correct },
    production: correct,
    correct: previous.correct + (correct ? 1 : 0),
    wrong: previous.wrong + (correct ? 0 : 1),
    lastAt: now,
  };
  return {
    ...state,
    evidence: { ...state.evidence, [segment.verbId]: evidence },
    session: {
      ...session,
      feedback: { choice, correct },
      answered: session.answered + 1,
      correct: session.correct + (correct ? 1 : 0),
      verbResults: {
        ...session.verbResults,
        [segment.verbId]: session.verbResults[segment.verbId] !== false && correct,
      },
    },
    updatedAt: now,
  };
}

export function storyChoices(groupIndex: number, storyStep: number): string[] {
  const segment = TOP30_STORIES[groupIndex].segments[storyStep];
  const verb = verbById[segment.verbId];
  const rng = rngFromSeed(1000 + groupIndex * 100 + storyStep);
  const correctChoice = top30StoryCorrectChoice(segment);
  const candidates = [
    ...otherPronouns([segment.pronoun], rng).map((p) => top30PronounForm(verb, p, "present")),
    top30PronounForm(verb, segment.pronoun, "passeCompose"),
    top30PronounForm(verb, segment.pronoun, "futurSimple"),
  ];
  return uniqueChoices(correctChoice, candidates, rng);
}

function finishSession(state: Top30MethodState, session: Top30Session): Top30MethodState {
  const doneSession = { ...session, phase: "done" as const, revealed: false, feedback: null };
  if (session.kind === "group" && session.groupIndex !== null) {
    return {
      ...state,
      completedGroups: [...new Set([...state.completedGroups, session.groupIndex])].sort((a, b) => a - b),
      session: doneSession,
      updatedAt: Date.now(),
    };
  }
  return {
    ...state,
    day2ReviewDone: state.day2ReviewDone || session.kind === "day2Review",
    finalDone: state.finalDone || session.kind === "final",
    session: doneSession,
    updatedAt: Date.now(),
  };
}

export function nextAfterFeedback(state: Top30MethodState): Top30MethodState {
  const session = state.session;
  if (!session) return state;

  if (session.phase === "story") {
    if (!session.feedback) return state;
    if (session.storyStep < 4) {
      return withSession(state, {
        ...session,
        storyStep: session.storyStep + 1,
        revealed: false,
        feedback: null,
      });
    }
    if (session.groupIndex === null) return state;
    return withSession(state, {
      ...session,
      phase: "cumulative",
      index: 0,
      queue: buildCumulativeQueue(session.groupIndex, session.seed),
      revealed: false,
      feedback: null,
    });
  }

  if (!session.feedback) return state;
  if (session.index + 1 < session.queue.length) {
    return withSession(state, {
      ...session,
      index: session.index + 1,
      revealed: false,
      feedback: null,
    });
  }
  if (session.kind === "group" && session.phase === "drills") {
    return withSession(state, {
      ...session,
      phase: "story",
      index: 0,
      queue: [],
      storyStep: 0,
      revealed: false,
      feedback: null,
    });
  }
  return finishSession(state, session);
}

export function markSrsReported(state: Top30MethodState): Top30MethodState {
  if (!state.session) return state;
  return withSession(state, { ...state.session, srsReported: true });
}

/* ---------------- junk-safe persistence + v1 migration ---------------- */

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function safeCount(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
}

const PRONOUN_IDS = TOP30_PRONOUNS.map((pronoun) => pronoun.id);

function parseEvidence(raw: unknown, version: number): Record<string, Top30VerbEvidence> {
  if (!isRecord(raw)) return {};
  const out: Record<string, Top30VerbEvidence> = {};
  for (const verb of top30Verbs) {
    const value = raw[verb.id];
    if (!isRecord(value)) continue;
    if (version >= 2) {
      const pronouns = emptyPronounEvidence();
      if (isRecord(value.pronouns)) {
        for (const id of PRONOUN_IDS) pronouns[id] = value.pronouns[id] === true;
      }
      const tenses = emptyTenseEvidence();
      if (isRecord(value.tenses)) {
        for (const tense of TOP30_TENSES) tenses[tense] = value.tenses[tense] === true;
      }
      out[verb.id] = {
        meaningToVerb: value.meaningToVerb === true,
        verbToMeaning: value.verbToMeaning === true,
        pronouns,
        tenses,
        production: value.production === true,
        correct: safeCount(value.correct),
        wrong: safeCount(value.wrong),
        lastAt: safeCount(value.lastAt),
      };
    } else {
      // v1 evidence was je-only: keep the meaning proofs, record je pronoun
      // production from the old tense proof, and never fake all-pronoun
      // mastery. The incompatible in-progress session is dropped below.
      const pronouns = emptyPronounEvidence();
      pronouns.je = value.tense === true;
      out[verb.id] = {
        meaningToVerb: value.meaningToVerb === true,
        verbToMeaning: value.verbToMeaning === true,
        pronouns,
        tenses: emptyTenseEvidence(),
        production: false,
        correct: safeCount(value.correct),
        wrong: safeCount(value.wrong),
        lastAt: safeCount(value.lastAt),
      };
    }
  }
  return out;
}

function parsePronoun(value: unknown): Top30PronounId | undefined {
  return typeof value === "string" && PRONOUN_IDS.includes(value as Top30PronounId)
    ? (value as Top30PronounId)
    : undefined;
}

function parseQueue(raw: unknown): Top30QueueItem[] | null {
  if (!Array.isArray(raw)) return null;
  const out: Top30QueueItem[] = [];
  for (const value of raw) {
    if (!isRecord(value)) return null;
    const verbId = typeof value.verbId === "string" ? value.verbId : "";
    const kind = value.kind as Top30DrillKind;
    const choices = Array.isArray(value.choices)
      ? value.choices.filter((choice): choice is string => typeof choice === "string")
      : [];
    const correctChoice = typeof value.correctChoice === "string" ? value.correctChoice : "";
    if (!verbById[verbId] || !TOP30_DARIJA_MEANINGS[verbId]) return null;
    if (!TOP30_DRILL_KINDS.includes(kind)) return null;
    if (choices.length < 2 || choices.length !== (value.choices as unknown[]).length) return null;
    if (!choices.includes(correctChoice)) return null;
    const tense = value.tense as Tense | undefined;
    if (tense !== undefined && !TOP30_TENSES.includes(tense)) return null;
    const pronoun = parsePronoun(value.pronoun);
    if (value.pronoun !== undefined && !pronoun) return null;
    const sourcePronoun = parsePronoun(value.sourcePronoun);
    if (value.sourcePronoun !== undefined && !sourcePronoun) return null;
    let sequence: Top30PronounId[] | undefined;
    if (value.sequence !== undefined) {
      if (!Array.isArray(value.sequence)) return null;
      sequence = value.sequence.map((entry) => parsePronoun(entry)).filter(
        (entry): entry is Top30PronounId => !!entry,
      );
      if (sequence.length !== value.sequence.length || sequence.length === 0) return null;
    }
    out.push({
      id: typeof value.id === "string" && value.id ? value.id : `restored-${out.length}`,
      verbId,
      kind,
      tense,
      pronoun: pronoun ?? "je",
      sourcePronoun,
      promptFr: typeof value.promptFr === "string" ? value.promptFr : undefined,
      sequence,
      choices,
      correctChoice,
      attempts: safeCount(value.attempts),
    });
  }
  return out;
}

function parseSession(raw: unknown): Top30Session | null {
  if (!isRecord(raw)) return null;
  const kind = raw.kind as Top30SessionKind;
  const phase = raw.phase as Top30Phase;
  if (!["group", "day2Review", "final"].includes(kind)) return null;
  if (!["learn", "drills", "story", "cumulative", "review", "done"].includes(phase)) return null;
  const groupIndex =
    typeof raw.groupIndex === "number" && Number.isInteger(raw.groupIndex) && raw.groupIndex >= 0 && raw.groupIndex <= 5
      ? raw.groupIndex
      : null;
  if (kind === "group" && groupIndex === null) return null;
  if (kind !== "group" && phase !== "review" && phase !== "done") return null;
  if (kind === "group" && phase === "review") return null;
  const queue = parseQueue(raw.queue ?? []);
  if (!queue) return null;
  const index = safeCount(raw.index);
  const storyStep = Math.min(5, safeCount(raw.storyStep));
  if (["drills", "cumulative", "review"].includes(phase) && (queue.length === 0 || index >= queue.length)) {
    return null;
  }
  if (phase === "learn" && index > 4) return null;
  const feedback =
    isRecord(raw.feedback) && typeof raw.feedback.choice === "string" && typeof raw.feedback.correct === "boolean"
      ? { choice: raw.feedback.choice, correct: raw.feedback.correct }
      : null;
  const verbResults: Record<string, boolean> = {};
  if (isRecord(raw.verbResults)) {
    for (const verb of top30Verbs) {
      if (typeof raw.verbResults[verb.id] === "boolean") verbResults[verb.id] = raw.verbResults[verb.id] as boolean;
    }
  }
  return {
    kind,
    groupIndex,
    phase,
    index,
    queue,
    storyStep,
    revealed: raw.revealed === true,
    feedback,
    answered: safeCount(raw.answered),
    correct: safeCount(raw.correct),
    verbResults,
    srsReported: raw.srsReported === true,
    seed: typeof raw.seed === "number" && Number.isFinite(raw.seed) ? raw.seed : 1,
    startedAt: safeCount(raw.startedAt),
  };
}

export function parseTop30MethodState(raw: unknown): Top30MethodState {
  if (!isRecord(raw)) return emptyTop30MethodState();
  const version = typeof raw.version === "number" && Number.isFinite(raw.version) ? raw.version : 1;
  const completedGroups = Array.isArray(raw.completedGroups)
    ? [...new Set(raw.completedGroups.filter(
        (group): group is number =>
          typeof group === "number" && Number.isInteger(group) && group >= 0 && group <= 5,
      ))].sort((a, b) => a - b)
    : [];
  return {
    version: 2,
    evidence: parseEvidence(raw.evidence, version),
    completedGroups,
    day2ReviewDone: raw.day2ReviewDone === true,
    finalDone: raw.finalDone === true,
    // v1 sessions used je-only queues; reset them instead of resuming a
    // method the learner just rejected.
    session: version >= 2 ? parseSession(raw.session) : null,
    updatedAt: safeCount(raw.updatedAt),
  };
}

export function loadTop30MethodState(): Top30MethodState {
  try {
    const raw = window.localStorage.getItem(TOP30_METHOD_STORAGE_KEY);
    return raw ? parseTop30MethodState(JSON.parse(raw)) : emptyTop30MethodState();
  } catch {
    return emptyTop30MethodState();
  }
}

export function saveTop30MethodState(state: Top30MethodState): void {
  try {
    window.localStorage.setItem(TOP30_METHOD_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Private mode / quota: the in-memory session still works.
  }
}
