import {
  conjugate,
  sentenceFor,
  top30Verbs,
  verbById,
  type MasterVerb,
  type Tense,
} from "../data/verb-master";

/**
 * Top 30 fantasy game: six worlds of five verb monsters. A monster is only
 * damaged/captured by hidden spoken production (hide-and-say, flip, time
 * gates, use-it, meaning, error correction, boss story), never by reading.
 * Darija meanings are authored Arabic script; French stays untouched.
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
  worldDarija: string;
  worldEnglish: string;
  worldFrancais: string;
  bossDarija: string;
  bossEnglish: string;
  bossFrancais: string;
  color: string;
}

const WORLD_META = [
  ["غابة البداية", "First Forest", "Forêt du début", "حارس الموعد", "Appointment Guardian", "Gardien du rendez-vous", "#178A4C"],
  ["باب الوكالة", "Agency Gate", "Porte de l'agence", "عملاق الصباح", "Morning Giant", "Géant du matin", "#12809A"],
  ["برج الكلام", "Tower of Speech", "Tour de la parole", "سيد المسؤول", "Manager Lord", "Seigneur du responsable", "#7C5CBF"],
  ["سوق الخدمة", "Work Market", "Marché du travail", "وحش الخدمة", "Work Beast", "Bête du travail", "#D97706"],
  ["نهر الخلاص", "River of Pay", "Rivière du paiement", "تنين التذاكر", "Ticket Dragon", "Dragon des tickets", "#2563EB"],
  ["طريق الدار", "Road Home", "Route de la maison", "ملك الوصول", "Arrival King", "Roi de l'arrivée", "#C026D3"],
] as const;

export const TOP30_GROUPS: Top30Group[] = Array.from({ length: 6 }, (_, index) => ({
  index,
  day: index < 3 ? 1 : 2,
  verbs: top30Verbs.slice(index * 5, index * 5 + 5),
  worldDarija: WORLD_META[index][0],
  worldEnglish: WORLD_META[index][1],
  worldFrancais: WORLD_META[index][2],
  bossDarija: WORLD_META[index][3],
  bossEnglish: WORLD_META[index][4],
  bossFrancais: WORLD_META[index][5],
  color: WORLD_META[index][6],
}));

/* ---------------- pronouns ---------------- */

export type Top30PronounId = "je" | "tu" | "ilElleOn" | "nous" | "vous" | "ilsElles";

export interface Top30Pronoun {
  id: Top30PronounId;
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

export function top30Timeline(verb: MasterVerb, pronounId: Top30PronounId): Top30TimelineRow[] {
  return TOP30_TENSES.map((tense) => ({
    tense,
    marker: TOP30_TENSE_MARKERS[tense],
    sentence: top30PronounSentence(verb, pronounId, tense, TOP30_TENSE_MARKERS[tense]),
  }));
}

export function top30PresentLadder(verb: MasterVerb): { pronoun: Top30Pronoun; form: string }[] {
  return TOP30_PRONOUNS.map((pronoun) => ({
    pronoun,
    form: top30PronounForm(verb, pronoun.id, "present"),
  }));
}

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

/* ---------------- monsters, anchors, use-it spells ---------------- */

export interface Top30Monster {
  verbId: string;
  name: string;
  color: string;
  accent: string;
  variant: number;
  eyes: 1 | 2 | 3;
  horns: 0 | 1 | 2;
  wings: boolean;
  teeth: number;
}

const MONSTER_NAMES = [
  "Êtreon", "Avoirix", "Allerion", "Fairon", "Pouvoiran",
  "Voulor", "Devoirix", "Venirion", "Prendron", "Mettron",
  "Dirion", "Voiran", "Savoirix", "Connaîtron", "Parleron",
  "Mangeron", "Travaillon", "Habitron", "Aimerion", "Regardon",
  "Écouteron", "Achetron", "Payron", "Chercheron", "Trouvron",
  "Demandron", "Donnron", "Partiron", "Sortiron", "Arriveron",
];
const MONSTER_COLORS = ["#7C5CBF", "#F59E0B", "#178A4C", "#12809A", "#D63A3A", "#2563EB", "#C026D3", "#0F766E", "#EA580C", "#4F46E5"];

export const TOP30_MONSTERS: Record<string, Top30Monster> = Object.fromEntries(
  top30Verbs.map((verb, i) => [
    verb.id,
    {
      verbId: verb.id,
      name: MONSTER_NAMES[i],
      color: MONSTER_COLORS[i % MONSTER_COLORS.length],
      accent: MONSTER_COLORS[(i + 3) % MONSTER_COLORS.length],
      variant: i % 6,
      eyes: ((i % 3) + 1) as 1 | 2 | 3,
      horns: (i % 3) as 0 | 1 | 2,
      wings: i % 4 === 0,
      teeth: 2 + (i % 4),
    },
  ]),
);

export function top30Monster(verbId: string): Top30Monster {
  return TOP30_MONSTERS[verbId] ?? TOP30_MONSTERS.etre;
}

export const TOP30_ANCHORS: Record<string, string> = {
  etre: "Je suis prêt pour le travail.",
  avoir: "J'ai un rendez-vous à l'agence.",
  aller: "Je vais au travail en train.",
  faire: "Je fais de mon mieux chaque jour.",
  pouvoir: "Je peux commencer demain.",
  vouloir: "Je veux un travail stable.",
  devoir: "Je dois partir tôt le matin.",
  venir: "Je viens avec mes documents.",
  prendre: "Je prends le train pour aller travailler.",
  mettre: "Je mets mes documents dans mon sac.",
  dire: "Je dis bonjour au responsable.",
  voir: "Je vois les horaires sur le mur.",
  savoir: "Je sais préparer les commandes.",
  connaitre: "Je connais ce quartier.",
  parler: "Je parle lentement, mais avec confiance.",
  manger: "Je mange avant le service.",
  travailler: "Je travaille avec une équipe calme.",
  habiter: "J'habite près de la gare.",
  aimer: "J'aime le contact avec les clients.",
  regarder: "Je regarde l'heure avant de partir.",
  ecouter: "J'écoute les consignes du responsable.",
  acheter: "J'achète un ticket pour le train.",
  payer: "Je paie le loyer chaque mois.",
  chercher: "Je cherche un travail à temps partiel.",
  trouver: "Je trouve des offres près de chez moi.",
  demander: "Je demande les horaires au responsable.",
  donner: "Je donne mon numéro à l'agence.",
  partir: "Je pars de la maison à sept heures.",
  sortir: "Je sors du train à la gare.",
  arriver: "J'arrive au travail en avance.",
};

export interface Top30UseIt {
  promptFr: string;
  answerFr: string;
  pronoun: Top30PronounId;
  tense: Tense;
}

export const TOP30_USE_IT: Record<string, Top30UseIt> = {
  etre: { promptFr: "Vous êtes prêt pour le poste ?", answerFr: "Oui, je suis prêt pour le poste.", pronoun: "je", tense: "present" },
  avoir: { promptFr: "Tu as un rendez-vous ?", answerFr: "Oui, j'ai un rendez-vous à l'agence.", pronoun: "je", tense: "present" },
  aller: { promptFr: "Vous allez au travail comment ?", answerFr: "Nous allons au travail en train.", pronoun: "nous", tense: "present" },
  faire: { promptFr: "Qu'est-ce que vous faites quand c'est difficile ?", answerFr: "Je fais de mon mieux et je demande de l'aide.", pronoun: "je", tense: "present" },
  pouvoir: { promptFr: "Vous pouvez commencer demain ?", answerFr: "Oui, je peux commencer demain.", pronoun: "je", tense: "present" },
  vouloir: { promptFr: "Qu'est-ce que vous voulez ?", answerFr: "Je veux un travail stable.", pronoun: "je", tense: "present" },
  devoir: { promptFr: "Tu dois partir à quelle heure ?", answerFr: "Je dois partir tôt le matin.", pronoun: "je", tense: "present" },
  venir: { promptFr: "Vous venez avec vos documents ?", answerFr: "Oui, nous venons avec nos documents.", pronoun: "nous", tense: "present" },
  prendre: { promptFr: "Tu prends quel train ?", answerFr: "Je prends le train pour aller travailler.", pronoun: "je", tense: "present" },
  mettre: { promptFr: "Où est-ce que tu mets tes documents ?", answerFr: "Je mets mes documents dans mon sac.", pronoun: "je", tense: "present" },
  dire: { promptFr: "Qu'est-ce que vous dites au responsable ?", answerFr: "Je dis bonjour au responsable.", pronoun: "je", tense: "present" },
  voir: { promptFr: "Vous voyez les horaires ?", answerFr: "Oui, nous voyons les horaires sur le mur.", pronoun: "nous", tense: "present" },
  savoir: { promptFr: "Tu sais préparer les commandes ?", answerFr: "Oui, je sais préparer les commandes.", pronoun: "je", tense: "present" },
  connaitre: { promptFr: "Vous connaissez ce quartier ?", answerFr: "Oui, je connais ce quartier.", pronoun: "je", tense: "present" },
  parler: { promptFr: "Tu parles français ?", answerFr: "Je parle lentement, mais avec confiance.", pronoun: "je", tense: "present" },
  manger: { promptFr: "Vous mangez avant le service ?", answerFr: "Oui, nous mangeons avant le service.", pronoun: "nous", tense: "present" },
  travailler: { promptFr: "Tu travailles avec qui ?", answerFr: "Je travaille avec une équipe calme.", pronoun: "je", tense: "present" },
  habiter: { promptFr: "Vous habitez loin ?", answerFr: "Non, j'habite près de la gare.", pronoun: "je", tense: "present" },
  aimer: { promptFr: "Qu'est-ce que tu aimes dans ce travail ?", answerFr: "J'aime le contact avec les clients.", pronoun: "je", tense: "present" },
  regarder: { promptFr: "Vous regardez l'heure ?", answerFr: "Oui, je regarde l'heure avant de partir.", pronoun: "je", tense: "present" },
  ecouter: { promptFr: "Tu écoutes les consignes ?", answerFr: "Oui, j'écoute les consignes du responsable.", pronoun: "je", tense: "present" },
  acheter: { promptFr: "Vous achetez un ticket ?", answerFr: "Oui, nous achetons un ticket pour le train.", pronoun: "nous", tense: "present" },
  payer: { promptFr: "Tu paies le loyer quand ?", answerFr: "Je paie le loyer chaque mois.", pronoun: "je", tense: "present" },
  chercher: { promptFr: "Qu'est-ce que vous cherchez ?", answerFr: "Je cherche un travail à temps partiel.", pronoun: "je", tense: "present" },
  trouver: { promptFr: "Tu trouves des offres ?", answerFr: "Oui, je trouve des offres près de chez moi.", pronoun: "je", tense: "present" },
  demander: { promptFr: "Qu'est-ce que vous demandez au responsable ?", answerFr: "Je demande les horaires au responsable.", pronoun: "je", tense: "present" },
  donner: { promptFr: "Tu donnes ton numéro à l'agence ?", answerFr: "Oui, je donne mon numéro à l'agence.", pronoun: "je", tense: "present" },
  partir: { promptFr: "Vous partez à quelle heure ?", answerFr: "Nous partons de la maison à sept heures.", pronoun: "nous", tense: "present" },
  sortir: { promptFr: "Tu sors où ?", answerFr: "Je sors du train à la gare.", pronoun: "je", tense: "present" },
  arriver: { promptFr: "Vous arrivez à l'heure ?", answerFr: "Oui, j'arrive au travail en avance.", pronoun: "je", tense: "present" },
};

export function top30ExampleSentence(verb: MasterVerb): string {
  return TOP30_ANCHORS[verb.id] ?? `${sentenceFor(verb, "present", 0)}.`;
}

/* ---------------- pattern parts ---------------- */

export interface Top30PatternParts {
  stem: string;
  ending: string;
  form: string;
  cueDarija: string;
  cueEnglish: string;
  cueFrancais: string;
  soundGroup: string;
}

function commonPrefix(values: string[]): string {
  if (!values.length) return "";
  let prefix = values[0];
  for (const value of values.slice(1)) {
    while (prefix && !value.startsWith(prefix)) prefix = prefix.slice(0, -1);
  }
  return prefix;
}

export function top30PatternParts(
  verb: MasterVerb,
  pronounId: Top30PronounId,
  tense: Tense = "present",
): Top30PatternParts {
  const pronoun = top30Pronoun(pronounId);
  const forms = conjugate(verb, tense);
  const form = forms[pronoun.personIndex];
  let stem = "";
  let ending = form;
  if (tense === "passeCompose") {
    const split = form.lastIndexOf(" ");
    stem = split > 0 ? form.slice(0, split + 1) : "";
    ending = split > 0 ? form.slice(split + 1) : form;
  } else if (tense === "futurSimple") {
    stem = verb.futurStem ?? (verb.id === "aller" ? "ir" : verb.baseInfinitive);
    ending = form.startsWith(stem) ? form.slice(stem.length) : form;
    if (ending === form) stem = "";
  } else if (tense === "imparfait") {
    const endings = ["ais", "ais", "ait", "ions", "iez", "aient"];
    ending = endings[pronoun.personIndex];
    stem = form.endsWith(ending) ? form.slice(0, -ending.length) : commonPrefix(forms);
    if (!form.startsWith(stem)) { stem = ""; ending = form; }
  } else {
    stem = commonPrefix(forms);
    if (stem.length < 2) stem = "";
    ending = stem ? form.slice(stem.length) : form;
  }
  const singularSound = ["je", "tu", "ilElleOn"].includes(pronounId);
  const soundGroup = singularSound
    ? "je / tu / il-elle-on"
    : pronounId === "nous"
      ? "nous"
      : pronounId === "vous"
        ? "vous"
        : "ils / elles";
  return {
    stem,
    ending,
    form,
    soundGroup,
    cueDarija: stem
      ? `الجزء اللي كيبقى هو ${stem}، والنهاية هي ${ending || "خاوية"}.`
      : "هاد الصيغة خاصها تتحفظ كاملة، ما عندهاش جزء ثابت واضح.",
    cueEnglish: stem
      ? `Keep ${stem}, change the ending to ${ending || "nothing"}.`
      : "Learn this whole form by heart; it has no clear fixed stem.",
    cueFrancais: stem
      ? `Garde ${stem}, change la fin en ${ending || "rien"}.`
      : "Apprends cette forme entière par cœur.",
  };
}

export function top30HiddenCue(verb: MasterVerb, pronounId: Top30PronounId, tense: Tense = "present"): string {
  const parts = top30PatternParts(verb, pronounId, tense);
  const first = parts.form.charAt(0);
  return parts.stem ? `${parts.stem}…` : `${first}…`;
}


/* ---------------- boss story scenes ---------------- */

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

/** Subject + form for the boss story segment. */
export function top30StoryCorrectChoice(segment: Top30StorySegment): string {
  const verb = verbById[segment.verbId];
  return verb ? top30PronounForm(verb, segment.pronoun, "present") : segment.answer;
}



/* ---------------- evidence, game state, mastery ---------------- */

export type Top30StepKind =
  | "anchor"
  | "buildLadder"
  | "hideLadder"
  | "meaning"
  | "flip"
  | "timeJourney"
  | "useIt"
  | "error"
  | "story"
  | "bossMeaning";

export const TOP30_STEP_KINDS: Top30StepKind[] = [
  "anchor", "buildLadder", "hideLadder", "meaning", "flip",
  "timeJourney", "useIt", "error", "story", "bossMeaning",
];

export type Top30Phase = "intro" | "play" | "boss" | "done";
export type Top30SessionKind = "group" | "day2Review" | "final";

export interface Top30VerbEvidence {
  meaningToVerb: boolean;
  verbToMeaning: boolean;
  pronouns: Partial<Record<Top30PronounId, boolean>>;
  tenses: Partial<Record<Tense, boolean>>;
  production: boolean;
  useIt: boolean;
  correct: number;
  wrong: number;
  lastAt: number | null;
  nextRecallAt: number | null;
  recallStage: number;
}

export interface Top30Step {
  id: string;
  kind: Top30StepKind;
  verbId: string;
  verbIndex: number;
  pronoun?: Top30PronounId;
  sourcePronoun?: Top30PronounId;
  tense?: Tense;
  meaningDirection?: "verbToMeaning" | "meaningToVerb";
  timeMode?: "pronounJourney" | "timeAcrossPronouns";
  promptFr: string;
  answerFr: string;
  wrongFr?: string;
  attempts: number;
  interleave: boolean;
  boss: boolean;
  miniBoss: boolean;
}

export interface Top30Feedback {
  known: boolean;
  xpEarned: number;
  damage: number;
  comboAfter: number;
  heartsAfter: number;
  heartsRefilled: boolean;
  miniBossIn: number | null;
  captured: boolean;
  critical: boolean;
}

export interface Top30Session {
  kind: Top30SessionKind;
  groupIndex: number | null;
  phase: Top30Phase;
  steps: Top30Step[];
  index: number;
  revealed: boolean;
  buildReveal: number;
  gateReveal: number;
  feedback: Top30Feedback | null;
  combo: number;
  bestCombo: number;
  xpEarned: number;
  hearts: number;
  monsterHealth: Record<string, number>;
  bossHealth: number;
  bossMaxHealth: number;
  verbResults: Record<string, { known: number; hard: number }>;
  starsEarned: number;
  srsReported: boolean;
  seed: number;
  startedAt: number;
}

export interface Top30MethodState {
  version: 3;
  evidence: Record<string, Top30VerbEvidence>;
  completedGroups: number[];
  day2ReviewDone: boolean;
  finalDone: boolean;
  session: Top30Session | null;
  totalXp: number;
  bestCombo: number;
  streakDays: number;
  lastPlayedDay: string | null;
  groupStars: Record<string, number>;
  capturedVerbIds: string[];
}

export function emptyEvidence(): Top30VerbEvidence {
  return {
    meaningToVerb: false,
    verbToMeaning: false,
    pronouns: {},
    tenses: {},
    production: false,
    useIt: false,
    correct: 0,
    wrong: 0,
    lastAt: null,
    nextRecallAt: null,
    recallStage: 0,
  };
}

export function emptyTop30MethodState(): Top30MethodState {
  return {
    version: 3,
    evidence: {},
    completedGroups: [],
    day2ReviewDone: false,
    finalDone: false,
    session: null,
    totalXp: 0,
    bestCombo: 0,
    streakDays: 0,
    lastPlayedDay: null,
    groupStars: {},
    capturedVerbIds: [],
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

/** Internal only: the game UI never shows these gates/counts. */
export function evidenceCount(evidence: Top30VerbEvidence): number {
  return (
    (meaningEvidenceCount(evidence) === 2 ? 1 : 0) +
    (nonJePronounCount(evidence) >= 4 ? 1 : 0) +
    (tenseEvidenceCount(evidence) >= 2 ? 1 : 0) +
    (evidence.useIt ? 1 : 0)
  );
}

export function isTop30VerbMastered(state: Top30MethodState, verbId: string): boolean {
  return evidenceCount(evidenceFor(state, verbId)) === 4;
}

export interface Top30MethodCounts {
  mastered: number;
  captured: number;
  totalXp: number;
  bestCombo: number;
  streakDays: number;
  stars: number;
}

export function top30MethodCounts(state: Top30MethodState): Top30MethodCounts {
  return {
    mastered: top30Verbs.filter((verb) => isTop30VerbMastered(state, verb.id)).length,
    captured: state.capturedVerbIds.length,
    totalXp: state.totalXp,
    bestCombo: state.bestCombo,
    streakDays: state.streakDays,
    stars: Object.values(state.groupStars).reduce((sum, value) => sum + value, 0),
  };
}

export function isTop30GroupUnlocked(state: Top30MethodState, groupIndex: number): boolean {
  if (groupIndex <= 0) return true;
  if (state.completedGroups.includes(groupIndex)) return true;
  if (!state.completedGroups.includes(groupIndex - 1)) return false;
  if (groupIndex === 3 && !state.day2ReviewDone && !state.completedGroups.includes(3)) return false;
  return true;
}

export function isTop30Day2ReviewUnlocked(state: Top30MethodState): boolean {
  return state.day2ReviewDone || [0, 1, 2].every((index) => state.completedGroups.includes(index));
}

export function isTop30FinalUnlocked(state: Top30MethodState): boolean {
  return state.finalDone || (state.day2ReviewDone && [0, 1, 2, 3, 4, 5].every((index) => state.completedGroups.includes(index)));
}

export type Top30RecommendedAction =
  | { kind: "continue" }
  | { kind: "group"; groupIndex: number }
  | { kind: "day2Review" }
  | { kind: "final" };

export function recommendedTop30Action(state: Top30MethodState): Top30RecommendedAction {
  if (state.session && state.session.phase !== "done") return { kind: "continue" };
  for (let groupIndex = 0; groupIndex < 3; groupIndex += 1) {
    if (!state.completedGroups.includes(groupIndex)) return { kind: "group", groupIndex };
  }
  if (!state.day2ReviewDone) return { kind: "day2Review" };
  for (let groupIndex = 3; groupIndex < 6; groupIndex += 1) {
    if (!state.completedGroups.includes(groupIndex)) return { kind: "group", groupIndex };
  }
  if (!state.finalDone) return { kind: "final" };
  return { kind: "final" };
}

/* ---------------- step generation ---------------- */

function rngFromSeed(seed: number): () => number {
  let value = seed >>> 0 || 1;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function shuffled<T>(items: T[], rng: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const FLIP_PAIRS: [Top30PronounId, Top30PronounId][] = [
  ["je", "nous"], ["tu", "vous"], ["ilElleOn", "ilsElles"],
  ["nous", "je"], ["vous", "tu"], ["ilsElles", "ilElleOn"],
];
const TIME_PRONOUNS: Top30PronounId[] = ["je", "tu", "nous", "vous", "ilsElles", "ilElleOn"];
const REVIEW_KINDS: Top30StepKind[] = ["meaning", "flip", "timeJourney", "useIt", "error", "hideLadder"];

function stepBase(
  kind: Top30StepKind,
  verb: MasterVerb,
  verbIndex: number,
  extra: Partial<Top30Step> = {},
): Top30Step {
  return {
    id: `${kind}-${verb.id}-${verbIndex}-${extra.pronoun ?? "x"}-${extra.tense ?? "present"}-${extra.meaningDirection ?? ""}`,
    kind,
    verbId: verb.id,
    verbIndex,
    promptFr: "",
    answerFr: "",
    attempts: 0,
    interleave: false,
    boss: false,
    miniBoss: false,
    ...extra,
  };
}

function meaningStep(verb: MasterVerb, verbIndex: number, direction: "verbToMeaning" | "meaningToVerb", extra: Partial<Top30Step> = {}): Top30Step {
  return stepBase("meaning", verb, verbIndex, {
    meaningDirection: direction,
    promptFr: direction === "verbToMeaning" ? verb.infinitive : top30DarijaMeaning(verb),
    answerFr: direction === "verbToMeaning" ? top30DarijaMeaning(verb) : verb.infinitive,
    ...extra,
  });
}

function flipStep(verb: MasterVerb, verbIndex: number, pairIndex: number, extra: Partial<Top30Step> = {}): Top30Step {
  const [source, target] = FLIP_PAIRS[pairIndex % FLIP_PAIRS.length];
  return stepBase("flip", verb, verbIndex, {
    sourcePronoun: source,
    pronoun: target,
    tense: "present",
    promptFr: top30PronounForm(verb, source, "present"),
    answerFr: top30PronounSentence(verb, target, "present"),
    ...extra,
  });
}

function timeStep(verb: MasterVerb, verbIndex: number, pronoun: Top30PronounId, mode: "pronounJourney" | "timeAcrossPronouns", extra: Partial<Top30Step> = {}): Top30Step {
  return stepBase("timeJourney", verb, verbIndex, {
    pronoun,
    timeMode: mode,
    tense: "present",
    promptFr: mode === "pronounJourney" ? top30Pronoun(pronoun).label : "Aujourd'hui",
    answerFr: top30Timeline(verb, pronoun).map((row) => row.sentence).join(" "),
    ...extra,
  });
}

function dialogueStep(verb: MasterVerb, verbIndex: number, extra: Partial<Top30Step> = {}): Top30Step {
  const useIt = TOP30_USE_IT[verb.id];
  return stepBase("useIt", verb, verbIndex, {
    pronoun: useIt.pronoun,
    tense: useIt.tense,
    promptFr: useIt.promptFr,
    answerFr: useIt.answerFr,
    ...extra,
  });
}

function wrongFormFor(verb: MasterVerb, pronoun: Top30PronounId): string {
  const forms = conjugate(verb, "present");
  const person = top30Pronoun(pronoun).personIndex;
  const wrongPerson = person === 5 ? 2 : person + 1;
  const wrong = forms[wrongPerson];
  if (pronoun === "je" && VOWEL_START.test(wrong)) return `j'${wrong}`;
  return `${top30Pronoun(pronoun).label} ${wrong}`;
}

function errorStep(verb: MasterVerb, verbIndex: number, pronoun: Top30PronounId, extra: Partial<Top30Step> = {}): Top30Step {
  const wrong = wrongFormFor(verb, pronoun);
  const wrongSentence = verb.complement ? `${wrong} ${verb.complement}` : wrong;
  return stepBase("error", verb, verbIndex, {
    pronoun,
    tense: "present",
    promptFr: `${wrongSentence.charAt(0).toUpperCase()}${wrongSentence.slice(1)}.`,
    wrongFr: wrong,
    answerFr: top30PronounSentence(verb, pronoun, "present"),
    ...extra,
  });
}

function verbBattleSteps(verb: MasterVerb, verbIndex: number): Top30Step[] {
  return [
    stepBase("anchor", verb, verbIndex, {
      pronoun: "je", tense: "present",
      promptFr: verb.infinitive, answerFr: top30ExampleSentence(verb),
    }),
    stepBase("buildLadder", verb, verbIndex, {
      tense: "present", promptFr: verb.infinitive,
      answerFr: top30PresentLadder(verb).map((row) => row.form).join(" · "),
    }),
    stepBase("hideLadder", verb, verbIndex, {
      tense: "present", promptFr: verb.infinitive,
      answerFr: top30PresentLadder(verb).map((row) => row.form).join(" · "),
    }),
    meaningStep(verb, verbIndex, "verbToMeaning"),
    flipStep(verb, verbIndex, verbIndex),
    timeStep(verb, verbIndex, TIME_PRONOUNS[verbIndex % TIME_PRONOUNS.length], "pronounJourney"),
    dialogueStep(verb, verbIndex),
  ];
}

function groupSteps(groupIndex: number, seed: number): Top30Step[] {
  const group = TOP30_GROUPS[groupIndex];
  const steps: Top30Step[] = [];
  group.verbs.forEach((verb, verbIndex) => {
    steps.push(...verbBattleSteps(verb, verbIndex));
    if (verbIndex > 0) {
      const previous = group.verbs[verbIndex - 1];
      steps.push(meaningStep(previous, verbIndex - 1, "meaningToVerb", { interleave: true }));
      if (verbIndex > 1) {
        const second = group.verbs[verbIndex - 2];
        steps.push(errorStep(second, verbIndex - 2, TOP30_NON_JE_PRONOUNS[(verbIndex + groupIndex) % TOP30_NON_JE_PRONOUNS.length], { interleave: true }));
      }
    }
  });
  const story = TOP30_STORIES[groupIndex];
  story.segments.forEach((segment, segmentIndex) => {
    const verb = verbById[segment.verbId];
    steps.push(stepBase("story", verb, segmentIndex, {
      pronoun: segment.pronoun, tense: "present", boss: true,
      promptFr: `${segment.before}…${segment.after}`,
      answerFr: top30StorySentence(segment),
    }));
  });
  const last = group.verbs[4];
  steps.push(stepBase("bossMeaning", last, 4, {
    meaningDirection: "meaningToVerb", boss: true,
    promptFr: top30DarijaMeaning(last), answerFr: last.infinitive,
  }));
  steps.push(timeStep(group.verbs[0], 0, "vous", "timeAcrossPronouns", { boss: true }));
  void seed;
  return steps;
}

function reviewSteps(kind: "day2Review" | "final", seed: number): Top30Step[] {
  const rng = rngFromSeed(seed);
  const verbs = kind === "day2Review" ? top30Verbs.slice(0, 15) : top30Verbs;
  const order = shuffled(verbs.map((verb, index) => ({ verb, index })), rng);
  const steps = order.map(({ verb, index }, position) => {
    const stepKind = REVIEW_KINDS[position % REVIEW_KINDS.length];
    if (stepKind === "meaning") {
      return meaningStep(verb, index % 5, position % 2 === 0 ? "meaningToVerb" : "verbToMeaning");
    }
    if (stepKind === "flip") return flipStep(verb, index % 5, position);
    if (stepKind === "timeJourney") {
      return timeStep(verb, index % 5, TIME_PRONOUNS[position % TIME_PRONOUNS.length], position % 2 ? "timeAcrossPronouns" : "pronounJourney");
    }
    if (stepKind === "useIt") return dialogueStep(verb, index % 5);
    if (stepKind === "error") return errorStep(verb, index % 5, TOP30_NON_JE_PRONOUNS[position % TOP30_NON_JE_PRONOUNS.length]);
    return stepBase("hideLadder", verb, index % 5, {
      tense: "present", promptFr: verb.infinitive,
      answerFr: top30PresentLadder(verb).map((row) => row.form).join(" · "),
    });
  });
  const bossVerbs = kind === "day2Review" ? verbs.slice(0, 5) : verbs.slice(25, 30);
  bossVerbs.forEach((verb, index) => {
    steps.push(stepBase("bossMeaning", verb, index, {
      meaningDirection: "meaningToVerb", boss: true,
      promptFr: top30DarijaMeaning(verb), answerFr: verb.infinitive,
    }));
  });
  return steps;
}

function makeSession(kind: Top30SessionKind, groupIndex: number | null, seed: number): Top30Session {
  const steps = kind === "group" ? groupSteps(groupIndex ?? 0, seed) : reviewSteps(kind, seed);
  const verbs = kind === "group" ? TOP30_GROUPS[groupIndex ?? 0].verbs : kind === "day2Review" ? top30Verbs.slice(0, 15) : top30Verbs;
  const bossSteps = steps.filter((step) => step.boss).length;
  return {
    kind,
    groupIndex,
    phase: "intro",
    steps,
    index: 0,
    revealed: false,
    buildReveal: 0,
    gateReveal: 0,
    feedback: null,
    combo: 0,
    bestCombo: 0,
    xpEarned: 0,
    hearts: 3,
    monsterHealth: Object.fromEntries(verbs.map((verb) => [verb.id, 100])),
    bossHealth: Math.max(1, bossSteps) * 20,
    bossMaxHealth: Math.max(1, bossSteps) * 20,
    verbResults: {},
    starsEarned: 0,
    srsReported: false,
    seed,
    startedAt: Date.now(),
  };
}

function touchStreak(state: Top30MethodState, now: number): Top30MethodState {
  const day = new Date(now).toISOString().slice(0, 10);
  if (state.lastPlayedDay === day) return state;
  const yesterday = new Date(now - 86400000).toISOString().slice(0, 10);
  return {
    ...state,
    lastPlayedDay: day,
    streakDays: state.lastPlayedDay === yesterday ? state.streakDays + 1 : 1,
  };
}

export function startGroupSession(
  state: Top30MethodState,
  groupIndex: number,
  seed = Date.now(),
): Top30MethodState {
  const safeIndex = Math.min(5, Math.max(0, Math.floor(groupIndex) || 0));
  if (!isTop30GroupUnlocked(state, safeIndex)) return state;
  return touchStreak({ ...state, session: makeSession("group", safeIndex, seed) }, seed);
}

export function startReviewSession(
  state: Top30MethodState,
  kind: "day2Review" | "final",
  seed = Date.now(),
): Top30MethodState {
  if (kind === "day2Review" && !isTop30Day2ReviewUnlocked(state)) return state;
  if (kind === "final" && !isTop30FinalUnlocked(state)) return state;
  return touchStreak({ ...state, session: makeSession(kind, null, seed) }, seed);
}

export function currentTop30Step(state: Top30MethodState): Top30Step | null {
  const session = state.session;
  if (!session || session.phase === "done" || session.phase === "intro") return null;
  return session.steps[session.index] ?? null;
}

export function beginTop30Battle(state: Top30MethodState): Top30MethodState {
  const session = state.session;
  if (!session || session.phase !== "intro") return state;
  return { ...state, session: { ...session, phase: session.steps[0]?.boss ? "boss" : "play" } };
}

/** Build-ladder interaction: tap pronoun rows in ladder order, saying each aloud. */
export function tapBuildRow(state: Top30MethodState, pronounId: Top30PronounId): Top30MethodState {
  const session = state.session;
  const step = currentTop30Step(state);
  if (!session || !step || step.kind !== "buildLadder" || session.feedback) return state;
  const expected = TOP30_PRONOUNS[session.buildReveal]?.id;
  if (pronounId !== expected) return state;
  return { ...state, session: { ...session, buildReveal: Math.min(6, session.buildReveal + 1) } };
}

export function revealGate(state: Top30MethodState): Top30MethodState {
  const session = state.session;
  const step = currentTop30Step(state);
  if (!session || !step || step.kind !== "timeJourney" || session.feedback) return state;
  const gateTotal = step.timeMode === "timeAcrossPronouns" ? 6 : 4;
  const gateReveal = Math.min(gateTotal, session.gateReveal + 1);
  return {
    ...state,
    session: { ...session, gateReveal, revealed: gateReveal >= gateTotal ? true : session.revealed },
  };
}

export function revealCurrent(state: Top30MethodState): Top30MethodState {
  const session = state.session;
  const step = currentTop30Step(state);
  if (!session || !step || session.feedback) return state;
  if (step.kind === "buildLadder" && session.buildReveal < 6) return state;
  if (step.kind === "timeJourney" && session.gateReveal < (step.timeMode === "timeAcrossPronouns" ? 6 : 4)) return state;
  return { ...state, session: { ...session, revealed: true } };
}

function damageForStep(step: Top30Step): number {
  switch (step.kind) {
    case "hideLadder": return 25;
    case "meaning": return 10;
    case "bossMeaning": return 20;
    case "flip": return 20;
    case "timeJourney": return 25;
    case "useIt": return 20;
    case "error": return 15;
    case "story": return 20;
    default: return 0;
  }
}

function xpForStep(step: Top30Step, combo: number): number {
  const base = step.boss || step.miniBoss ? 30 : step.kind === "meaning" ? 10 : 20;
  return base + Math.min(20, combo * 2);
}

function applyEvidence(
  previous: Top30VerbEvidence,
  step: Top30Step,
  known: boolean,
  now: number,
): Top30VerbEvidence {
  const evidence: Top30VerbEvidence = {
    ...previous,
    pronouns: { ...previous.pronouns },
    tenses: { ...previous.tenses },
    correct: previous.correct + (known ? 1 : 0),
    wrong: previous.wrong + (known ? 0 : 1),
    lastAt: now,
    recallStage: known ? Math.min(4, previous.recallStage + 1) : 0,
    nextRecallAt: now + (known ? [1, 3, 7, 14, 30][Math.min(4, previous.recallStage)] : 0) * 86400000,
  };
  if (step.kind === "meaning" || step.kind === "bossMeaning") {
    if (step.meaningDirection === "meaningToVerb") evidence.meaningToVerb = known;
    else evidence.verbToMeaning = known;
  }
  if (step.kind === "hideLadder") {
    for (const pronoun of TOP30_PRONOUNS) evidence.pronouns[pronoun.id] = known;
    evidence.tenses.present = known;
    evidence.production = known;
  }
  if (step.kind === "flip" || step.kind === "error" || step.kind === "story") {
    if (step.pronoun) evidence.pronouns[step.pronoun] = known;
    evidence.tenses.present = known;
    evidence.production = known;
  }
  if (step.kind === "timeJourney") {
    if (step.pronoun) evidence.pronouns[step.pronoun] = known;
    for (const tense of TOP30_TENSES) evidence.tenses[tense] = known;
    evidence.production = known;
  }
  if (step.kind === "useIt") {
    if (step.pronoun) evidence.pronouns[step.pronoun] = known;
    if (step.tense) evidence.tenses[step.tense] = known;
    evidence.production = known;
    evidence.useIt = known;
  }
  return evidence;
}

const REQUEUE_GAPS = [1, 3, 7];

export function gradeCurrent(
  state: Top30MethodState,
  known: boolean,
  now = Date.now(),
): Top30MethodState {
  const session = state.session;
  const step = currentTop30Step(state);
  if (!session || !step || !session.revealed || session.feedback) return state;
  if (step.kind === "anchor" || step.kind === "buildLadder") return state;

  const comboAfter = known ? session.combo + 1 : 0;
  const xpEarned = known ? xpForStep(step, comboAfter) : 0;
  const damage = known ? damageForStep(step) : 0;
  let heartsAfter = known ? session.hearts : session.hearts - 1;
  let heartsRefilled = false;
  if (known && comboAfter > 0 && comboAfter % 5 === 0 && heartsAfter < 3) {
    heartsAfter += 1;
    heartsRefilled = true;
  }
  if (heartsAfter <= 0) {
    heartsAfter = 3;
    heartsRefilled = true;
  }

  const monsterHealth = { ...session.monsterHealth };
  if (monsterHealth[step.verbId] !== undefined) {
    monsterHealth[step.verbId] = Math.max(0, monsterHealth[step.verbId] - damage);
  }
  const bossHealth = step.boss ? Math.max(0, session.bossHealth - damage) : session.bossHealth;
  const capturedNow = known && monsterHealth[step.verbId] === 0 && !state.capturedVerbIds.includes(step.verbId);

  let steps = session.steps;
  let miniBossIn: number | null = null;
  if (!known && step.attempts < 3) {
    const gap = REQUEUE_GAPS[Math.min(2, step.attempts)];
    miniBossIn = gap;
    const retry: Top30Step = {
      ...step,
      id: `${step.id}-retry-${step.attempts + 1}`,
      attempts: step.attempts + 1,
      miniBoss: true,
      interleave: true,
    };
    const insertAt = Math.min(steps.length, session.index + 1 + gap);
    steps = [...steps.slice(0, insertAt), retry, ...steps.slice(insertAt)];
  }

  const verbResults = { ...session.verbResults };
  const result = verbResults[step.verbId] ?? { known: 0, hard: 0 };
  verbResults[step.verbId] = {
    known: result.known + (known ? 1 : 0),
    hard: result.hard + (known ? 0 : 1),
  };

  const evidence = applyEvidence(evidenceFor(state, step.verbId), step, known, now);
  return touchStreak({
    ...state,
    evidence: { ...state.evidence, [step.verbId]: evidence },
    totalXp: state.totalXp + xpEarned,
    bestCombo: Math.max(state.bestCombo, comboAfter),
    capturedVerbIds: capturedNow ? [...state.capturedVerbIds, step.verbId] : state.capturedVerbIds,
    session: {
      ...session,
      steps,
      combo: comboAfter,
      bestCombo: Math.max(session.bestCombo, comboAfter),
      xpEarned: session.xpEarned + xpEarned,
      hearts: heartsAfter,
      monsterHealth,
      bossHealth,
      verbResults,
      feedback: {
        known,
        xpEarned,
        damage,
        comboAfter,
        heartsAfter,
        heartsRefilled,
        miniBossIn,
        captured: capturedNow,
        critical: known && comboAfter >= 3,
      },
    },
  }, now);
}

function starsForSession(session: Top30Session): number {
  const results = Object.values(session.verbResults);
  const known = results.reduce((sum, result) => sum + result.known, 0);
  const hard = results.reduce((sum, result) => sum + result.hard, 0);
  const accuracy = known + hard ? known / (known + hard) : 1;
  if (accuracy >= 0.9 && session.hearts >= 2) return 3;
  if (accuracy >= 0.7) return 2;
  return 1;
}

export function advanceCurrent(state: Top30MethodState): Top30MethodState {
  const session = state.session;
  const step = currentTop30Step(state);
  if (!session || !step) return state;
  const isReadingStep = step.kind === "anchor" || step.kind === "buildLadder";
  if (isReadingStep) {
    if (step.kind === "buildLadder" && session.buildReveal < 6) return state;
  } else if (!session.feedback) {
    return state;
  }
  const nextIndex = session.index + 1;
  if (nextIndex >= session.steps.length) {
    const stars = starsForSession(session);
    const completedGroups = session.kind === "group" && session.groupIndex !== null
      ? [...new Set([...state.completedGroups, session.groupIndex])].sort((a, b) => a - b)
      : state.completedGroups;
    const groupStars = session.kind === "group" && session.groupIndex !== null
      ? { ...state.groupStars, [String(session.groupIndex)]: Math.max(stars, state.groupStars[String(session.groupIndex)] ?? 0) }
      : state.groupStars;
    return {
      ...state,
      completedGroups,
      groupStars,
      day2ReviewDone: state.day2ReviewDone || session.kind === "day2Review",
      finalDone: state.finalDone || session.kind === "final",
      session: { ...session, phase: "done", index: nextIndex, revealed: false, feedback: null, starsEarned: stars },
    };
  }
  const nextStep = session.steps[nextIndex];
  return {
    ...state,
    session: {
      ...session,
      phase: nextStep.boss ? "boss" : "play",
      index: nextIndex,
      revealed: false,
      buildReveal: 0,
      gateReveal: 0,
      feedback: null,
    },
  };
}

export function markSrsReported(state: Top30MethodState): Top30MethodState {
  if (!state.session) return state;
  return { ...state, session: { ...state.session, srsReported: true } };
}


/* ---------------- persistence and migration ---------------- */

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function safeCount(value: unknown, max = 100000): number {
  const number = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(number) || number < 0) return 0;
  return Math.min(max, Math.floor(number));
}

function safeBoolRecord<T extends string>(value: unknown, keys: readonly T[]): Partial<Record<T, boolean>> {
  if (!isRecord(value)) return {};
  const result: Partial<Record<T, boolean>> = {};
  for (const key of keys) if (value[key] === true) result[key] = true;
  return result;
}

function parseEvidence(raw: unknown, version: number): Record<string, Top30VerbEvidence> {
  if (!isRecord(raw)) return {};
  const result: Record<string, Top30VerbEvidence> = {};
  for (const verb of top30Verbs) {
    const item = raw[verb.id];
    if (!isRecord(item)) continue;
    const pronouns = safeBoolRecord(item.pronouns, TOP30_PRONOUNS.map((pronoun) => pronoun.id));
    // v1 was je-only: never invent non-je evidence from it.
    if (version === 1 && item.tenseProof === true) pronouns.je = true;
    const tenses = safeBoolRecord(item.tenses, TOP30_TENSES);
    if (version === 1 && item.tenseProof === true) {
      tenses.present = true;
      tenses.passeCompose = true;
      tenses.futurSimple = true;
    }
    result[verb.id] = {
      meaningToVerb: item.meaningToVerb === true,
      verbToMeaning: item.verbToMeaning === true,
      pronouns,
      tenses,
      production: item.production === true,
      useIt: item.useIt === true || (version >= 2 && item.production === true && item.useIt === true),
      correct: safeCount(item.correct),
      wrong: safeCount(item.wrong),
      lastAt: typeof item.lastAt === "number" && Number.isFinite(item.lastAt) ? item.lastAt : null,
      nextRecallAt: typeof item.nextRecallAt === "number" && Number.isFinite(item.nextRecallAt) ? item.nextRecallAt : null,
      recallStage: safeCount(item.recallStage, 4),
    };
  }
  return result;
}

function parseStep(raw: unknown): Top30Step | null {
  if (!isRecord(raw)) return null;
  if (!TOP30_STEP_KINDS.includes(raw.kind as Top30StepKind)) return null;
  if (typeof raw.verbId !== "string" || !verbById[raw.verbId]) return null;
  const pronoun = TOP30_PRONOUNS.some((item) => item.id === raw.pronoun)
    ? raw.pronoun as Top30PronounId : undefined;
  const sourcePronoun = TOP30_PRONOUNS.some((item) => item.id === raw.sourcePronoun)
    ? raw.sourcePronoun as Top30PronounId : undefined;
  const tense = TOP30_TENSES.includes(raw.tense as Tense) ? raw.tense as Tense : undefined;
  return {
    id: typeof raw.id === "string" && raw.id ? raw.id : `${raw.kind}-${raw.verbId}`,
    kind: raw.kind as Top30StepKind,
    verbId: raw.verbId,
    verbIndex: safeCount(raw.verbIndex, 29),
    pronoun,
    sourcePronoun,
    tense,
    meaningDirection: raw.meaningDirection === "meaningToVerb" || raw.meaningDirection === "verbToMeaning"
      ? raw.meaningDirection : undefined,
    timeMode: raw.timeMode === "pronounJourney" || raw.timeMode === "timeAcrossPronouns"
      ? raw.timeMode : undefined,
    promptFr: typeof raw.promptFr === "string" ? raw.promptFr : "",
    answerFr: typeof raw.answerFr === "string" ? raw.answerFr : "",
    wrongFr: typeof raw.wrongFr === "string" ? raw.wrongFr : undefined,
    attempts: safeCount(raw.attempts, 3),
    interleave: raw.interleave === true,
    boss: raw.boss === true,
    miniBoss: raw.miniBoss === true,
  };
}

function parseSession(raw: unknown): Top30Session | null {
  if (!isRecord(raw)) return null;
  if (!["group", "day2Review", "final"].includes(String(raw.kind))) return null;
  if (!["intro", "play", "boss", "done"].includes(String(raw.phase))) return null;
  if (!Array.isArray(raw.steps)) return null;
  const steps = raw.steps.map(parseStep).filter((step): step is Top30Step => step !== null);
  if (!steps.length) return null;
  const index = Math.min(steps.length, safeCount(raw.index, steps.length));
  const phase = raw.phase as Top30Phase;
  if (phase !== "done" && phase !== "intro" && index >= steps.length) return null;
  const monsterHealth: Record<string, number> = {};
  if (isRecord(raw.monsterHealth)) {
    for (const verb of top30Verbs) {
      if (raw.monsterHealth[verb.id] !== undefined) {
        monsterHealth[verb.id] = safeCount(raw.monsterHealth[verb.id], 100);
      }
    }
  }
  const verbResults: Top30Session["verbResults"] = {};
  if (isRecord(raw.verbResults)) {
    for (const verb of top30Verbs) {
      const item = raw.verbResults[verb.id];
      if (isRecord(item)) verbResults[verb.id] = { known: safeCount(item.known), hard: safeCount(item.hard) };
    }
  }
  let feedback: Top30Feedback | null = null;
  if (isRecord(raw.feedback) && typeof raw.feedback.known === "boolean") {
    feedback = {
      known: raw.feedback.known,
      xpEarned: safeCount(raw.feedback.xpEarned),
      damage: safeCount(raw.feedback.damage, 100),
      comboAfter: safeCount(raw.feedback.comboAfter),
      heartsAfter: Math.max(1, Math.min(3, safeCount(raw.feedback.heartsAfter, 3) || 3)),
      heartsRefilled: raw.feedback.heartsRefilled === true,
      miniBossIn: typeof raw.feedback.miniBossIn === "number" ? safeCount(raw.feedback.miniBossIn, 7) : null,
      captured: raw.feedback.captured === true,
      critical: raw.feedback.critical === true,
    };
  }
  const bossMaxHealth = Math.max(20, safeCount(raw.bossMaxHealth, 1000) || 20);
  return {
    kind: raw.kind as Top30SessionKind,
    groupIndex: typeof raw.groupIndex === "number" ? Math.min(5, Math.max(0, Math.floor(raw.groupIndex))) : null,
    phase,
    steps,
    index,
    revealed: raw.revealed === true,
    buildReveal: safeCount(raw.buildReveal, 6),
    gateReveal: safeCount(raw.gateReveal, 6),
    feedback,
    combo: safeCount(raw.combo),
    bestCombo: safeCount(raw.bestCombo),
    xpEarned: safeCount(raw.xpEarned),
    hearts: Math.max(1, Math.min(3, safeCount(raw.hearts, 3) || 3)),
    monsterHealth,
    bossHealth: Math.min(bossMaxHealth, safeCount(raw.bossHealth, bossMaxHealth)),
    bossMaxHealth,
    verbResults,
    starsEarned: safeCount(raw.starsEarned, 3),
    srsReported: raw.srsReported === true,
    seed: safeCount(raw.seed, Number.MAX_SAFE_INTEGER),
    startedAt: typeof raw.startedAt === "number" && Number.isFinite(raw.startedAt) ? raw.startedAt : Date.now(),
  };
}

export function parseTop30MethodState(raw: unknown): Top30MethodState {
  const empty = emptyTop30MethodState();
  if (!isRecord(raw)) return empty;
  const version = typeof raw.version === "number" ? raw.version : 0;
  if (![1, 2, 3].includes(version)) return empty;
  const completedGroups = Array.isArray(raw.completedGroups)
    ? [...new Set(raw.completedGroups.filter((item): item is number =>
      typeof item === "number" && Number.isInteger(item) && item >= 0 && item <= 5))].sort((a, b) => a - b)
    : [];
  const groupStars: Record<string, number> = {};
  if (isRecord(raw.groupStars)) {
    for (let index = 0; index < 6; index += 1) {
      const stars = safeCount(raw.groupStars[String(index)], 3);
      if (stars) groupStars[String(index)] = stars;
    }
  }
  const capturedVerbIds = Array.isArray(raw.capturedVerbIds)
    ? [...new Set(raw.capturedVerbIds.filter((item): item is string =>
      typeof item === "string" && Boolean(verbById[item])))]
    : [];
  return {
    version: 3,
    evidence: parseEvidence(raw.evidence, version),
    completedGroups,
    day2ReviewDone: raw.day2ReviewDone === true,
    finalDone: raw.finalDone === true,
    // v1/v2 sessions used the rejected choice queue: keep evidence, reset session.
    session: version === 3 ? parseSession(raw.session) : null,
    totalXp: safeCount(raw.totalXp),
    bestCombo: safeCount(raw.bestCombo),
    streakDays: safeCount(raw.streakDays, 3650),
    lastPlayedDay: typeof raw.lastPlayedDay === "string" && /^\d{4}-\d{2}-\d{2}$/.test(raw.lastPlayedDay)
      ? raw.lastPlayedDay : null,
    groupStars,
    capturedVerbIds,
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
    // Storage can be unavailable in private mode; the game still plays.
  }
}
