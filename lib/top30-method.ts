import {
  conjugate,
  top30Verbs,
  trioSentences,
  verbById,
  withSubject,
  type MasterVerb,
  type Tense,
} from "../data/verb-master";

/**
 * Top 30 in two days: six groups of five, learned as meaning + je in four
 * tenses, then proved by separated objective recalls. Darija meanings are
 * authored in Arabic script here and are never passed through the Arabizi
 * converter. French markers and sentences stay untouched Latin French.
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

export interface Top30StorySegment {
  verbId: string;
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

/** One coherent first-person scene per group; every target verb is used. */
export const TOP30_STORIES: Top30Story[] = [
  {
    groupIndex: 0,
    titleDarija: "الموعد والخدمة",
    titleEnglish: "The appointment and work",
    titleFrancais: "Le rendez-vous et le travail",
    segments: [
      { verbId: "etre", before: "Je ", answer: "suis", after: " fatigué. " },
      { verbId: "avoir", before: "J'", answer: "ai", after: " un rendez-vous. " },
      { verbId: "aller", before: "Je ", answer: "vais", after: " au travail. " },
      { verbId: "faire", before: "Je ", answer: "fais", after: " de mon mieux. " },
      { verbId: "pouvoir", before: "Je ", answer: "peux", after: " réussir." },
    ],
  },
  {
    groupIndex: 1,
    titleDarija: "الصباح قبل الوكالة",
    titleEnglish: "The morning before the agency",
    titleFrancais: "Le matin avant l'agence",
    segments: [
      { verbId: "vouloir", before: "Je ", answer: "veux", after: " un travail stable. " },
      { verbId: "devoir", before: "Je ", answer: "dois", after: " partir tôt. " },
      { verbId: "venir", before: "Je ", answer: "viens", after: " à l'agence avec mon dossier. " },
      { verbId: "prendre", before: "Je ", answer: "prends", after: " le train. " },
      { verbId: "mettre", before: "Je ", answer: "mets", after: " mes documents dans mon sac." },
    ],
  },
  {
    groupIndex: 2,
    titleDarija: "أول نهار مع المسؤول",
    titleEnglish: "First day with the manager",
    titleFrancais: "Premier jour avec le responsable",
    segments: [
      { verbId: "dire", before: "Je ", answer: "dis", after: " bonjour au responsable. " },
      { verbId: "voir", before: "Je ", answer: "vois", after: " les horaires sur le mur. " },
      { verbId: "savoir", before: "Je ", answer: "sais", after: " préparer les commandes. " },
      { verbId: "connaitre", before: "Je ", answer: "connais", after: " ce quartier. " },
      { verbId: "parler", before: "Je ", answer: "parle", after: " lentement, mais avec confiance." },
    ],
  },
  {
    groupIndex: 3,
    titleDarija: "نهار الخدمة",
    titleEnglish: "A work day",
    titleFrancais: "Une journée de travail",
    segments: [
      { verbId: "manger", before: "Je ", answer: "mange", after: " avant le service. " },
      { verbId: "travailler", before: "Je ", answer: "travaille", after: " avec une équipe calme. " },
      { verbId: "habiter", before: "J'", answer: "habite", after: " près de la gare. " },
      { verbId: "aimer", before: "J'", answer: "aime", after: " le contact avec les clients. " },
      { verbId: "regarder", before: "Je ", answer: "regarde", after: " l'heure avant de partir." },
    ],
  },
  {
    groupIndex: 4,
    titleDarija: "الخلاص والقلب على خدمة",
    titleEnglish: "Paying and looking for work",
    titleFrancais: "Payer et chercher un travail",
    segments: [
      { verbId: "ecouter", before: "J'", answer: "écoute", after: " les consignes du responsable. " },
      { verbId: "acheter", before: "J'", answer: "achète", after: " un ticket pour le train. " },
      { verbId: "payer", before: "Je ", answer: "paie", after: " le loyer chaque mois. " },
      { verbId: "chercher", before: "Je ", answer: "cherche", after: " un travail à temps partiel. " },
      { verbId: "trouver", before: "Je ", answer: "trouve", after: " des offres près de chez moi." },
    ],
  },
  {
    groupIndex: 5,
    titleDarija: "من الدار حتى الخدمة",
    titleEnglish: "From home to work",
    titleFrancais: "De la maison au travail",
    segments: [
      { verbId: "demander", before: "Je ", answer: "demande", after: " les horaires au responsable. " },
      { verbId: "donner", before: "Je ", answer: "donne", after: " mon numéro à l'agence. " },
      { verbId: "partir", before: "Je ", answer: "pars", after: " de la maison à sept heures. " },
      { verbId: "sortir", before: "Je ", answer: "sors", after: " du train à la gare. " },
      { verbId: "arriver", before: "J'", answer: "arrive", after: " au travail en avance." },
    ],
  },
];

export function top30StorySentence(segment: Top30StorySegment): string {
  return `${segment.before}${segment.answer}${segment.after}`.trim();
}

export function top30ExampleSentence(verb: MasterVerb): string {
  for (const story of TOP30_STORIES) {
    const segment = story.segments.find((s) => s.verbId === verb.id);
    if (segment) return top30StorySentence(segment);
  }
  return trioSentences(verb, 0)[2].sentence;
}

export type Top30EvidenceKind = "meaningToVerb" | "verbToMeaning" | "tense";
export type Top30Phase = "learn" | "recall" | "tense" | "story" | "cumulative" | "review" | "done";
export type Top30SessionKind = "group" | "day2Review" | "final";

export interface Top30VerbEvidence {
  meaningToVerb: boolean;
  verbToMeaning: boolean;
  tense: boolean;
  correct: number;
  wrong: number;
  lastAt: number;
}

export interface Top30QueueItem {
  id: string;
  verbId: string;
  kind: Top30EvidenceKind;
  tense?: Tense;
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
  version: 1;
  evidence: Record<string, Top30VerbEvidence>;
  completedGroups: number[];
  day2ReviewDone: boolean;
  finalDone: boolean;
  session: Top30Session | null;
  updatedAt: number;
}

const EVIDENCE_KINDS: Top30EvidenceKind[] = ["meaningToVerb", "verbToMeaning", "tense"];
const TENSES: Tense[] = ["imparfait", "passeCompose", "present", "futurSimple"];

export const TOP30_TENSE_MARKERS: Record<Tense, string> = {
  imparfait: "Avant, chaque jour",
  passeCompose: "Hier",
  present: "Aujourd'hui",
  futurSimple: "Demain",
};

export function emptyEvidence(): Top30VerbEvidence {
  return { meaningToVerb: false, verbToMeaning: false, tense: false, correct: 0, wrong: 0, lastAt: 0 };
}

export function emptyTop30MethodState(): Top30MethodState {
  return {
    version: 1,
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

export function evidenceCount(evidence: Top30VerbEvidence): number {
  return EVIDENCE_KINDS.filter((kind) => evidence[kind]).length;
}

export function isTop30VerbMastered(state: Top30MethodState, verbId: string): boolean {
  return evidenceCount(evidenceFor(state, verbId)) === 3;
}

export interface Top30MethodCounts {
  mastered: number;
  meaningToVerb: number;
  verbToMeaning: number;
  tense: number;
  completedGroups: number;
}

export function top30MethodCounts(state: Top30MethodState): Top30MethodCounts {
  const counts: Top30MethodCounts = {
    mastered: 0,
    meaningToVerb: 0,
    verbToMeaning: 0,
    tense: 0,
    completedGroups: state.completedGroups.length,
  };
  for (const verb of top30Verbs) {
    const evidence = evidenceFor(state, verb.id);
    if (evidence.meaningToVerb) counts.meaningToVerb += 1;
    if (evidence.verbToMeaning) counts.verbToMeaning += 1;
    if (evidence.tense) counts.tense += 1;
    if (evidenceCount(evidence) === 3) counts.mastered += 1;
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

function jeForm(verb: MasterVerb, tense: Tense): string {
  return withSubject(0, conjugate(verb, tense)[0]);
}

function choiceVerbIds(verb: MasterVerb, pool: MasterVerb[], rng: () => number): string[] {
  const others = shuffled(pool.filter((v) => v.id !== verb.id), rng).slice(0, 3);
  const fallback = shuffled(top30Verbs.filter((v) => v.id !== verb.id && !others.some((o) => o.id === v.id)), rng);
  return shuffled([verb.id, ...[...others, ...fallback].slice(0, 3).map((v) => v.id)], rng);
}

function makeQueueItem(
  verb: MasterVerb,
  kind: Top30EvidenceKind,
  pool: MasterVerb[],
  rng: () => number,
  id: string,
  tense?: Tense,
): Top30QueueItem {
  if (kind === "tense") {
    const chosenTense = tense ?? TENSES[Math.floor(rng() * TENSES.length)];
    const correctChoice = jeForm(verb, chosenTense);
    return {
      id,
      verbId: verb.id,
      kind,
      tense: chosenTense,
      choices: shuffled(TENSES.map((t) => jeForm(verb, t)), rng),
      correctChoice,
      attempts: 0,
    };
  }
  return {
    id,
    verbId: verb.id,
    kind,
    choices: choiceVerbIds(verb, pool, rng),
    correctChoice: verb.id,
    attempts: 0,
  };
}

function avoidAdjacentSameVerb(items: Top30QueueItem[], rng: () => number): Top30QueueItem[] {
  const remaining = [...items];
  const out: Top30QueueItem[] = [];
  while (remaining.length) {
    const previous = out[out.length - 1]?.verbId;
    const candidates = remaining.filter((item) => item.verbId !== previous);
    const pickFrom = candidates.length ? candidates : remaining;
    const picked = pickFrom[Math.floor(rng() * pickFrom.length)];
    out.push(picked);
    remaining.splice(remaining.indexOf(picked), 1);
  }
  return out;
}

function buildRecallQueue(groupIndex: number, seed: number): Top30QueueItem[] {
  const rng = rngFromSeed(seed + groupIndex * 101);
  const verbs = TOP30_GROUPS[groupIndex].verbs;
  const items = verbs.flatMap((verb) => [
    makeQueueItem(verb, "meaningToVerb", verbs, rng, `recall-${verb.id}-meaning`),
    makeQueueItem(verb, "verbToMeaning", verbs, rng, `recall-${verb.id}-verb`),
  ]);
  return avoidAdjacentSameVerb(items, rng);
}

function buildTenseQueue(groupIndex: number, seed: number): Top30QueueItem[] {
  const rng = rngFromSeed(seed + groupIndex * 211 + 17);
  const verbs = TOP30_GROUPS[groupIndex].verbs;
  return shuffled(
    verbs.map((verb) => makeQueueItem(verb, "tense", verbs, rng, `tense-${verb.id}`)),
    rng,
  );
}

function buildMixedQueue(verbs: MasterVerb[], pool: MasterVerb[], seed: number, prefix: string): Top30QueueItem[] {
  const rng = rngFromSeed(seed);
  const kinds = shuffled(EVIDENCE_KINDS, rng);
  const items = verbs.map((verb, i) =>
    makeQueueItem(verb, kinds[i % kinds.length], pool, rng, `${prefix}-${verb.id}-${i}`),
  );
  return avoidAdjacentSameVerb(items, rng);
}

function buildCumulativeQueue(groupIndex: number, seed: number): Top30QueueItem[] {
  const rng = rngFromSeed(seed + groupIndex * 307 + 31);
  const pool = top30Verbs.slice(0, (groupIndex + 1) * 5);
  const current = TOP30_GROUPS[groupIndex].verbs;
  const previous = shuffled(top30Verbs.slice(0, groupIndex * 5), rng).slice(0, 5);
  const verbs = [...current, ...previous];
  const kinds: Top30EvidenceKind[] = ["meaningToVerb", "verbToMeaning", "tense"];
  const items = verbs.map((verb, i) =>
    makeQueueItem(verb, kinds[(i + groupIndex) % kinds.length], pool, rng, `cumulative-${groupIndex}-${verb.id}-${i}`),
  );
  return avoidAdjacentSameVerb(items, rng);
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
    phase: "recall",
    index: 0,
    queue: buildRecallQueue(session.groupIndex, session.seed),
    revealed: false,
    feedback: null,
  });
}

export function revealCurrent(state: Top30MethodState): Top30MethodState {
  if (!state.session || state.session.feedback) return state;
  return withSession(state, { ...state.session, revealed: true });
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
  const previousEvidence = evidenceFor(state, item.verbId);
  const evidence: Top30VerbEvidence = {
    ...previousEvidence,
    [item.kind]: correct,
    correct: previousEvidence.correct + (correct ? 1 : 0),
    wrong: previousEvidence.wrong + (correct ? 0 : 1),
    lastAt: now,
  };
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

export function answerStory(state: Top30MethodState, choice: string): Top30MethodState {
  const session = state.session;
  if (!session || session.kind !== "group" || session.phase !== "story" || session.groupIndex === null) return state;
  if (!session.revealed || session.feedback || session.storyStep >= 5) return state;
  const segment = TOP30_STORIES[session.groupIndex].segments[session.storyStep];
  const correct = choice === segment.answer;
  return withSession(state, {
    ...session,
    feedback: { choice, correct },
    answered: session.answered + 1,
    correct: session.correct + (correct ? 1 : 0),
    verbResults: {
      ...session.verbResults,
      [segment.verbId]: session.verbResults[segment.verbId] !== false && correct,
    },
  });
}

export function storyChoices(groupIndex: number, storyStep: number): string[] {
  const answers = TOP30_STORIES[groupIndex].segments.map((segment) => segment.answer);
  const rng = rngFromSeed(1000 + groupIndex * 100 + storyStep);
  return shuffled(answers, rng);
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
    if (session.storyStep < 5 && !session.feedback) return state;
    if (session.storyStep < 5) {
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
  if (session.kind === "group" && session.groupIndex !== null && session.phase === "recall") {
    return withSession(state, {
      ...session,
      phase: "tense",
      index: 0,
      queue: buildTenseQueue(session.groupIndex, session.seed),
      revealed: false,
      feedback: null,
    });
  }
  if (session.kind === "group" && session.phase === "tense") {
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

/* ---------------- junk-safe persistence ---------------- */

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function safeCount(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
}

function parseEvidence(raw: unknown): Record<string, Top30VerbEvidence> {
  if (!isRecord(raw)) return {};
  const out: Record<string, Top30VerbEvidence> = {};
  for (const verb of top30Verbs) {
    const value = raw[verb.id];
    if (!isRecord(value)) continue;
    out[verb.id] = {
      meaningToVerb: value.meaningToVerb === true,
      verbToMeaning: value.verbToMeaning === true,
      tense: value.tense === true,
      correct: safeCount(value.correct),
      wrong: safeCount(value.wrong),
      lastAt: safeCount(value.lastAt),
    };
  }
  return out;
}

function parseQueue(raw: unknown): Top30QueueItem[] | null {
  if (!Array.isArray(raw)) return null;
  const out: Top30QueueItem[] = [];
  for (const value of raw) {
    if (!isRecord(value)) return null;
    const verbId = typeof value.verbId === "string" ? value.verbId : "";
    const kind = value.kind as Top30EvidenceKind;
    const choices = Array.isArray(value.choices)
      ? value.choices.filter((choice): choice is string => typeof choice === "string")
      : [];
    const correctChoice = typeof value.correctChoice === "string" ? value.correctChoice : "";
    if (!verbById[verbId] || !TOP30_DARIJA_MEANINGS[verbId]) return null;
    if (!EVIDENCE_KINDS.includes(kind)) return null;
    if (choices.length < 2 || choices.length !== (value.choices as unknown[]).length) return null;
    if (!choices.includes(correctChoice)) return null;
    const tense = value.tense as Tense | undefined;
    if (kind === "tense" && (!tense || !TENSES.includes(tense))) return null;
    out.push({
      id: typeof value.id === "string" && value.id ? value.id : `restored-${out.length}`,
      verbId,
      kind,
      tense: kind === "tense" ? tense : undefined,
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
  if (!["learn", "recall", "tense", "story", "cumulative", "review", "done"].includes(phase)) return null;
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
  if (["recall", "tense", "cumulative", "review"].includes(phase) && (queue.length === 0 || index >= queue.length)) {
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
  const completedGroups = Array.isArray(raw.completedGroups)
    ? [...new Set(raw.completedGroups.filter(
        (group): group is number =>
          typeof group === "number" && Number.isInteger(group) && group >= 0 && group <= 5,
      ))].sort((a, b) => a - b)
    : [];
  return {
    version: 1,
    evidence: parseEvidence(raw.evidence),
    completedGroups,
    day2ReviewDone: raw.day2ReviewDone === true,
    finalDone: raw.finalDone === true,
    session: parseSession(raw.session),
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
