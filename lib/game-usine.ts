import {
  conjugate, familyById, masterVerbs, verbFamilies, verbsInFamily, withSubject,
  type MasterVerb, type VerbFamilyId,
} from "../data/verb-master";
import { hashSeed, seededRng, shuffleSeeded } from "./anime-city";
import { darijaAr } from "./darija-ar";
import type { Tense } from "./types";

/**
 * Usine des Temps — Verb Master factory game (Anime City district "usine").
 *
 * A box rides the conveyor belt carrying pronoun + time marker + infinitive.
 * The learner builds the correct form (all pronouns, 4 tenses) before the
 * box reaches the machine. Levels follow the verb families; the boss mixes
 * every family. Wrong answers earn nothing and return later as a FRESH
 * sentence (never the same sentence again). No speaking, typing or
 * self-grading anywhere in this game.
 */

export const USINE_DISTRICT_ID = "usine";
export const USINE_STORAGE_KEY = "frenchy-game-usine-v1";

export const USINE_TENSES: Tense[] = ["present", "passeCompose", "imparfait", "futurSimple"];

/** je / tu / il-elle / nous / vous / ils-elles — the form is shared for il/elle and ils/elles. */
export const USINE_PRONOUNS = ["je", "tu", "il/elle", "nous", "vous", "ils/elles"] as const;
const SUBJECTS = ["je", "tu", "il", "nous", "vous", "ils"] as const;

export interface UsineTenseMeta {
  id: Tense;
  fr: string;
  /** time markers that arrive on the box — the marker IS the tense clue */
  markers: string[];
  icon: string;
  color: string;
  darija: string;
  english: string;
  francais: string;
  hintDarija: string;
  hintEnglish: string;
  hintFrancais: string;
}

export const USINE_TENSE_META: Record<Tense, UsineTenseMeta> = {
  present: {
    id: "present", fr: "Présent", markers: ["Aujourd'hui", "Maintenant"], icon: "☀️", color: "#06d6a0",
    darija: "دابا، في هاد اللحظة", english: "Now, today", francais: "Maintenant, aujourd'hui",
    hintDarija: "العلامة كتقول دابا: صاوب صيغة الحاضر ديال الضمير اللي في الصندوق.",
    hintEnglish: "The marker says NOW: build the present form for the pronoun on the box.",
    hintFrancais: "Le marqueur dit MAINTENANT : forme du présent pour le pronom de la boîte.",
  },
  passeCompose: {
    id: "passeCompose", fr: "Passé composé", markers: ["Hier", "Hier soir"], icon: "✅", color: "#4cc9f0",
    darija: "البارح، وسالات الحاجة", english: "Yesterday, finished", francais: "Hier, c'est fini",
    hintDarija: "العلامة كتقول البارح وسالات: خاصك المساعد الصحيح زائد الصيغة اللي سالات.",
    hintEnglish: "The marker says yesterday and finished: right auxiliary + past participle.",
    hintFrancais: "Le marqueur dit hier et fini : le bon auxiliaire + le participe passé.",
  },
  imparfait: {
    id: "imparfait", fr: "Imparfait", markers: ["Avant, chaque jour", "Avant, tous les jours"], icon: "🔁", color: "#c77dff",
    darija: "شحال هادي، عادة كتعاود", english: "Before, a repeated habit", francais: "Avant, une habitude",
    hintDarija: "العلامة كتقول عادة قديمة كتعاود: ماشي حاجة وحدة سالات، هي الخلفية ديال الماضي.",
    hintEnglish: "The marker says an old repeated habit: background past, not one finished action.",
    hintFrancais: "Le marqueur dit une vieille habitude : le passé de fond, pas une action finie.",
  },
  futurSimple: {
    id: "futurSimple", fr: "Futur simple", markers: ["Demain", "Demain matin", "La semaine prochaine"], icon: "🚀", color: "#ffd166",
    darija: "غدا، مازال ما وقعاتش", english: "Tomorrow, not yet done", francais: "Demain, pas encore fait",
    hintDarija: "العلامة كتقول غدا: الصيغة كتسالي بنهايات المستقبل على حساب الضمير.",
    hintEnglish: "The marker says tomorrow: future endings matched to the pronoun.",
    hintFrancais: "Le marqueur dit demain : les fins du futur selon le pronom.",
  },
};

export function tenseForMarker(marker: string): Tense | null {
  for (const tense of USINE_TENSES) {
    if (USINE_TENSE_META[tense].markers.includes(marker)) return tense;
  }
  return null;
}

/* ---------------- levels: one per family + boss ---------------- */

export interface UsineLevel {
  id: string;
  index: number;
  familyId: VerbFamilyId | null;
  boss: boolean;
  titleFr: string;
  emoji: string;
  color: string;
  /** boxes to ship to win the shift */
  rounds: number;
  /** seconds a box rides the belt before it reaches the machine */
  beltSeconds: number;
  comboMission: number;
  patternDarija: string;
  patternEnglish: string;
  patternFrancais: string;
}

/** Pedagogical order: regular families first, house of être, reflexives, stars, boss. */
const FAMILY_ORDER: VerbFamilyId[] = [
  "er", "er-changements", "ir-finir", "ir-partir", "re", "etre-auxiliaire", "reflechis", "irreguliers",
];

const FAMILY_PATTERN: Record<VerbFamilyId, { darija: string; english: string; francais: string }> = {
  er: {
    darija: "أكبر عائلة وأسهل وحدة: النهايات ديما هي هي، غير البداية كتبدل. في الماضي اللي سالا، المساعد ديما هو ديال الملكية والصيغة كتسالي بصوت «إي».",
    english: "Biggest, easiest family: endings never change, only the stem does. Finished past = avoir + participle in -é.",
    francais: "La plus grande famille : les fins ne changent jamais. Passé fini = avoir + participe en -é.",
  },
  "er-changements": {
    darija: "بحال العائلة الأولى، ولكن البداية كتبدل مع أنا ونتا وهو وهما، وكتبقى عادية مع حنا ونتوما. رد البال حتى لبداية المستقبل.",
    english: "Like -ER, but the stem changes for je/tu/il/ils and stays normal for nous/vous. Watch the future stem too.",
    francais: "Comme les -ER, mais le début change pour je/tu/il/ils, normal pour nous/vous. Attention au futur.",
  },
  "ir-finir": {
    darija: "العلامة ديال هاد العائلة هي الصوت «يس» مع حنا ونتوما وهما. إلا سمعتيه، راك في العائلة الصحيحة.",
    english: "The sign of this family is the -iss- sound with nous/vous/ils: nous finissons.",
    francais: "Le signe de cette famille est le son -iss- avec nous/vous/ils : nous finissons.",
  },
  "ir-partir": {
    darija: "مع أنا ونتا وهو الصيغة قصيرة، ومع حنا ونتوما وهما كترجع طويلة وكاملة. قصير، قصير، قصير، من بعد طويل.",
    english: "Short stem for je/tu/il (je dors), full stem for nous/vous/ils (nous dormons).",
    francais: "Début court pour je/tu/il (je dors), complet pour nous/vous/ils (nous dormons).",
  },
  re: {
    darija: "مع هو ما كاينة حتى نهاية زايدة، والصيغة ديال الماضي اللي سالا كتسالي ديما بصوت «يو».",
    english: "Il/elle gets no ending at all (il attend), and the finished-past participle ends in -u (attendu).",
    francais: "Il/elle n'a aucune fin (il attend), participe passé toujours en -u (attendu).",
  },
  "etre-auxiliaire": {
    darija: "أفعال الحركة والدخول والخروج كياخدو مساعد الكينونة في الماضي اللي سالا، ماشي مساعد الملكية. هادي هي الفخ ديال هاد المستوى.",
    english: "Movement verbs (go, come, arrive, leave…) take être in the finished past, never avoir. That is this level's trap.",
    francais: "Les verbes de mouvement prennent être au passé composé, jamais avoir. C'est le piège du niveau.",
  },
  reflechis: {
    darija: "الفعل كيرجع على مولاه بحال المراية: ديما كاين ضمير صغير قبل الفعل، والماضي اللي سالا ديما بمساعد الكينونة.",
    english: "The action bounces back like a mirror: always a small pronoun before the verb, finished past always with être.",
    francais: "L'action revient comme un miroir : toujours un petit pronom avant, passé composé toujours avec être.",
  },
  irreguliers: {
    darija: "النجوم: ما كاينة حتى قاعدة وحدة، كل فعل عندو ثلاث قطع خاصهم يتحفظو: الحاضر، صيغة الماضي، وبداية المستقبل. هادو أكثر أفعال كيتستعملو.",
    english: "The stars: no single rule — each verb has 3 parts to memorise (present, participle, future stem). The most-used verbs of all.",
    francais: "Les stars : pas de règle unique, 3 parties à apprendre par verbe. Les plus utilisés de tous.",
  },
};

export const USINE_LEVELS: UsineLevel[] = [
  ...FAMILY_ORDER.map((familyId, index) => {
    const family = familyById[familyId];
    const pattern = FAMILY_PATTERN[familyId];
    return {
      id: `usine-${familyId}`,
      index,
      familyId,
      boss: false,
      titleFr: family.titleFr,
      emoji: family.emoji,
      color: family.color,
      rounds: 10,
      beltSeconds: Math.max(12, 19 - index),
      comboMission: 5,
      patternDarija: pattern.darija,
      patternEnglish: pattern.english,
      patternFrancais: pattern.francais,
    };
  }),
  {
    id: "usine-boss",
    index: FAMILY_ORDER.length,
    familyId: null,
    boss: true,
    titleFr: "Boss : Le Patron des Temps",
    emoji: "👑",
    color: "#e63946",
    rounds: 12,
    beltSeconds: 11,
    comboMission: 6,
    patternDarija: "الزعيم كيخلط جميع العائلات وجميع الضمائر وجميع الأزمنة. ما كاين حتى نمط يتعاود: قرا العلامة، شوف الضمير، وعرف العائلة قبل ما توصل الصندوق للماكينة.",
    patternEnglish: "The boss mixes every family, pronoun and tense. No pattern repeats: read the marker, check the pronoun, spot the family before the box hits the machine.",
    patternFrancais: "Le boss mélange toutes les familles, pronoms et temps. Lis le marqueur, le pronom, la famille, avant la machine.",
  },
];

export function usineLevelById(id: string): UsineLevel {
  return USINE_LEVELS.find((l) => l.id === id) ?? USINE_LEVELS[0];
}

export function usineVerbPool(level: UsineLevel): MasterVerb[] {
  return level.boss || !level.familyId ? masterVerbs : verbsInFamily(level.familyId);
}

/** Example verb whose 4-tense day is shown on the level brief. */
export function usineExampleVerb(level: UsineLevel): MasterVerb {
  if (level.boss || !level.familyId) {
    return masterVerbs.find((v) => v.id === "faire") ?? masterVerbs[0];
  }
  const exampleId = familyById[level.familyId].exampleVerbId;
  return masterVerbs.find((v) => v.id === exampleId) ?? usineVerbPool(level)[0];
}

/* ---------------- rounds & plausible distractors ---------------- */

export type UsineChoiceKind = "correct" | "wrong-pronoun" | "wrong-tense" | "wrong-auxiliary" | "infinitive";

export interface UsineChoice {
  form: string;
  kind: UsineChoiceKind;
}

export const USINE_WRONG_WHY: Record<Exclude<UsineChoiceKind, "correct">, { darija: string; english: string; francais: string }> = {
  "wrong-pronoun": {
    darija: "هادي صيغة ديال ضمير آخر، ماشي الضمير اللي في الصندوق.",
    english: "That form belongs to another pronoun, not the one on the box.",
    francais: "Cette forme est pour un autre pronom, pas celui de la boîte.",
  },
  "wrong-tense": {
    darija: "هادي صيغة ديال زمن آخر. العلامة اللي في الصندوق هي اللي كتختار الزمن.",
    english: "That form is another tense. The marker on the box chooses the tense.",
    francais: "Cette forme est un autre temps. Le marqueur de la boîte choisit le temps.",
  },
  "wrong-auxiliary": {
    darija: "المساعد غلط: هاد الفعل كياخد المساعد الآخر في الماضي اللي سالا.",
    english: "Wrong auxiliary: this verb takes the other helper in the finished past.",
    francais: "Mauvais auxiliaire : ce verbe prend l'autre auxiliaire au passé composé.",
  },
  infinitive: {
    darija: "هادي هي الصيغة الأصلية بلا تصريف. خاصك تصاوبها على حساب الضمير والزمن.",
    english: "That is the raw infinitive. You must build it for the pronoun and tense.",
    francais: "C'est l'infinitif brut. Il faut le construire pour le pronom et le temps.",
  },
};

const AVOIR_PRESENT = ["ai", "as", "a", "avons", "avez", "ont"];
const ETRE_PRESENT = ["suis", "es", "est", "sommes", "êtes", "sont"];

/**
 * The classic learner error in the finished past: right participle, wrong
 * auxiliary (j'ai allé / je suis parlé / je m'ai levé).
 */
export function wrongAuxiliaryForm(verb: MasterVerb, personIndex: number): string {
  const correct = conjugate(verb, "passeCompose")[personIndex];
  const rightAux = (verb.auxiliary === "être" ? ETRE_PRESENT : AVOIR_PRESENT)[personIndex];
  const wrongAux = (verb.auxiliary === "être" ? AVOIR_PRESENT : ETRE_PRESENT)[personIndex];
  const tokens = correct.split(" ");
  const at = tokens.indexOf(rightAux);
  if (at < 0) return `${wrongAux} ${verb.participle}`;
  tokens[at] = wrongAux;
  return tokens.join(" ");
}

/**
 * Four choices: the correct form plus plausible traps — same tense with the
 * wrong pronoun, same pronoun in the wrong tense, and (in the finished past)
 * the wrong auxiliary. Identical-looking forms (je parle = il parle) are
 * never used as traps, so exactly one choice can be right.
 */
export function buildUsineChoices(
  verb: MasterVerb,
  personIndex: number,
  tense: Tense,
  rng: () => number,
): UsineChoice[] {
  const correctForm = conjugate(verb, tense)[personIndex];
  const picked: UsineChoice[] = [{ form: correctForm, kind: "correct" }];
  const seen = new Set([correctForm.toLowerCase()]);
  const add = (form: string, kind: UsineChoiceKind): boolean => {
    const key = form.toLowerCase();
    if (!form || seen.has(key)) return false;
    seen.add(key);
    picked.push({ form, kind });
    return true;
  };

  const otherPersons = shuffleSeeded([0, 1, 2, 3, 4, 5].filter((p) => p !== personIndex), rng);
  const otherTenses = shuffleSeeded(USINE_TENSES.filter((t) => t !== tense), rng);

  // Trap 1: right tense, wrong pronoun.
  for (const p of otherPersons) {
    if (add(conjugate(verb, tense)[p], "wrong-pronoun")) break;
  }
  // Trap 2: right pronoun, wrong tense (in the finished past, prefer the
  // auxiliary trap — it is the decision this tense is really about).
  if (tense === "passeCompose") {
    add(wrongAuxiliaryForm(verb, personIndex), "wrong-auxiliary");
    for (const t of otherTenses) {
      if (picked.length >= 4) break;
      add(conjugate(verb, t)[personIndex], "wrong-tense");
    }
  } else {
    for (const t of otherTenses) {
      if (add(conjugate(verb, t)[personIndex], "wrong-tense")) break;
    }
    // Trap 3: auxiliary + raw infinitive, the half-built form.
    const aux = (verb.auxiliary === "être" ? ETRE_PRESENT : AVOIR_PRESENT)[personIndex];
    const reflexive = verb.reflexive ? `${["me", "te", "se", "nous", "vous", "se"][personIndex]} ` : "";
    if (!add(`${reflexive}${aux} ${verb.baseInfinitive}`, "wrong-auxiliary")) {
      add(verb.infinitive, "infinitive");
    }
  }
  // Fill any gap (identical forms ate a trap) with other pronoun/tense mixes.
  for (const t of shuffleSeeded(USINE_TENSES, rng)) {
    for (const p of otherPersons) {
      if (picked.length >= 4) break;
      add(conjugate(verb, t)[p], t === tense ? "wrong-pronoun" : "wrong-tense");
    }
    if (picked.length >= 4) break;
  }
  if (picked.length < 4) add(verb.infinitive, "infinitive");
  if (picked.length < 4) add(verb.participle, "infinitive");
  return shuffleSeeded(picked.slice(0, 4), rng);
}

export interface UsineRound {
  /** sentence identity — a sentence never repeats inside a shift or its retries */
  id: string;
  /** evidence id reported to Anime City on claim */
  itemId: string;
  levelId: string;
  familyId: VerbFamilyId;
  verb: MasterVerb;
  personIndex: number;
  pronoun: string;
  tense: Tense;
  marker: string;
  /** daily-life sentence with the form missing: "Hier, je ___ mon CV." */
  sentenceBlank: string;
  /** the same sentence completed, shown after answering */
  sentenceFull: string;
  correctForm: string;
  choices: UsineChoice[];
  meaningDarija: string;
  meaningEnglish: string;
}

function makeRound(
  level: UsineLevel,
  verb: MasterVerb,
  personIndex: number,
  tense: Tense,
  rng: () => number,
): UsineRound {
  const markers = USINE_TENSE_META[tense].markers;
  const marker = markers[Math.floor(rng() * markers.length)];
  const correctForm = conjugate(verb, tense)[personIndex];
  const subject = SUBJECTS[personIndex];
  const tail = verb.complement ? ` ${verb.complement}` : "";
  return {
    id: `usine:${verb.id}:${tense}:${personIndex}`,
    itemId: `usine:${verb.id}:${tense}:${personIndex}`,
    levelId: level.id,
    familyId: verb.family,
    verb,
    personIndex,
    pronoun: USINE_PRONOUNS[personIndex],
    tense,
    marker,
    sentenceBlank: `${marker}, ${subject} ___${tail}.`,
    sentenceFull: `${marker}, ${withSubject(personIndex, correctForm)}${tail}.`,
    correctForm,
    choices: buildUsineChoices(verb, personIndex, tense, rng),
    meaningDarija: darijaAr(verb.darija),
    meaningEnglish: verb.english,
  };
}

function balancedSequence<T>(values: readonly T[], count: number, rng: () => number): T[] {
  const out: T[] = [];
  while (out.length < count) out.push(...shuffleSeeded(values, rng));
  return out.slice(0, count);
}

/**
 * Build one shift. Guarantees for a full shift (10 boxes, boss 12):
 * every pronoun and every tense appears, no sentence repeats, family levels
 * only use their family, and the boss mixes all families.
 */
export function buildUsineSession(
  levelId: string,
  opts: { seed?: number | string; rounds?: number; excludeSentenceIds?: string[] } = {},
): UsineRound[] {
  const level = usineLevelById(levelId);
  const roundsWanted = Math.max(4, Math.min(16, opts.rounds ?? level.rounds));
  const rng = seededRng(hashSeed(`usine:${level.id}:${opts.seed ?? Date.now()}`));
  const pool = usineVerbPool(level);
  const excluded = new Set(opts.excludeSentenceIds ?? []);
  const tenses = balancedSequence(USINE_TENSES, roundsWanted, rng);
  const persons = balancedSequence([0, 1, 2, 3, 4, 5], roundsWanted, rng);

  // Verb order: shuffled pool; the boss rotates families so every family shows up.
  let verbOrder: MasterVerb[];
  if (level.boss) {
    const families = shuffleSeeded(verbFamilies.map((f) => f.id), rng);
    verbOrder = [];
    let round = 0;
    while (verbOrder.length < roundsWanted + families.length) {
      for (const familyId of families) {
        const verbs = shuffleSeeded(verbsInFamily(familyId), rng);
        verbOrder.push(verbs[round % verbs.length]);
      }
      round += 1;
    }
  } else {
    verbOrder = [];
    while (verbOrder.length < roundsWanted + pool.length) {
      verbOrder.push(...shuffleSeeded(pool, rng));
    }
  }

  const used = new Set<string>();
  const session: UsineRound[] = [];
  for (let i = 0; i < roundsWanted; i += 1) {
    const tense = tenses[i];
    const person = persons[i];
    const candidates = [
      ...verbOrder.slice(i),
      ...shuffleSeeded(pool, rng),
    ];
    let chosen: MasterVerb | null = null;
    for (const verb of candidates) {
      const sentenceId = `usine:${verb.id}:${tense}:${person}`;
      if (used.has(sentenceId) || excluded.has(sentenceId)) continue;
      if (session.length > 0 && session[session.length - 1].verb.id === verb.id && candidates.length > 1) continue;
      chosen = verb;
      break;
    }
    if (!chosen) {
      // Exclusions exhausted the preferred combos: relax to any unused sentence.
      outer: for (const verb of shuffleSeeded(pool, rng)) {
        for (const t of shuffleSeeded(USINE_TENSES, rng)) {
          for (const p of shuffleSeeded([0, 1, 2, 3, 4, 5], rng)) {
            const sentenceId = `usine:${verb.id}:${t}:${p}`;
            if (!used.has(sentenceId)) {
              const round = makeRound(level, verb, p, t, rng);
              used.add(round.id);
              session.push(round);
              break outer;
            }
          }
        }
      }
      continue;
    }
    const round = makeRound(level, chosen, person, tense, rng);
    used.add(round.id);
    session.push(round);
  }
  return session;
}

/**
 * A fresh retry after a mistake: same level (and same tense when possible,
 * so the lesson lands), but a sentence that has not been seen this shift.
 */
export function buildUsineRetry(
  levelId: string,
  opts: { seed?: number | string; excludeSentenceIds?: string[]; focusTense?: Tense } = {},
): UsineRound | null {
  const level = usineLevelById(levelId);
  const rng = seededRng(hashSeed(`usine-retry:${level.id}:${opts.seed ?? Date.now()}`));
  const excluded = new Set(opts.excludeSentenceIds ?? []);
  const pool = shuffleSeeded(usineVerbPool(level), rng);
  const tenseOrder = opts.focusTense
    ? [opts.focusTense, ...shuffleSeeded(USINE_TENSES.filter((t) => t !== opts.focusTense), rng)]
    : shuffleSeeded(USINE_TENSES, rng);
  for (const tense of tenseOrder) {
    for (const verb of pool) {
      for (const person of shuffleSeeded([0, 1, 2, 3, 4, 5], rng)) {
        const sentenceId = `usine:${verb.id}:${tense}:${person}`;
        if (excluded.has(sentenceId)) continue;
        return makeRound(level, verb, person, tense, rng);
      }
    }
  }
  return null;
}

/* ---------------- combo specials ---------------- */

export type UsineSpecial = "slow" | "time" | "hint";
export const USINE_SPECIALS: UsineSpecial[] = ["slow", "time", "hint"];
export const USINE_SPECIAL_META: Record<UsineSpecial, { icon: string; darija: string; english: string; francais: string }> = {
  slow: { icon: "🐌", darija: "بطّأ الحزام", english: "Slow belt", francais: "Ralentis le tapis" },
  time: { icon: "⏱️", darija: "زيد الوقت", english: "+6 seconds", francais: "+6 secondes" },
  hint: { icon: "💡", darija: "عطيني تلميح", english: "Hint", francais: "Indice" },
};

/** Every 3-combo charges one special (stored up to 3). */
export function usineChargeEarned(previousCombo: number, nextCombo: number): boolean {
  return nextCombo > previousCombo && nextCombo % 3 === 0;
}
export const USINE_MAX_CHARGES = 3;
export const USINE_SLOW_ROUNDS = 3;
export const USINE_EXTRA_SECONDS = 6;
export const USINE_MAX_RETRIES = 4;
export const USINE_MACHINE_BOLTS = 5;

export function usineBeltSeconds(level: UsineLevel, slowActive: boolean): number {
  return Math.round(level.beltSeconds * (slowActive ? 1.6 : 1) * 10) / 10;
}

/* ---------------- missions, stars, progress ---------------- */

export interface UsineShiftStats {
  correct: number;
  total: number;
  wrong: number;
  bestCombo: number;
  shipped: number;
  target: number;
}

export interface UsineMission {
  id: "ship" | "combo" | "clean";
  icon: string;
  darija: string;
  english: string;
  francais: string;
}

export function usineMissions(level: UsineLevel): UsineMission[] {
  return [
    {
      id: "ship", icon: "📦",
      darija: `صيّفط ${level.rounds} صندوق قبل ما تسالي الخدمة`,
      english: `Ship all ${level.rounds} boxes`,
      francais: `Expédie les ${level.rounds} boîtes`,
    },
    {
      id: "combo", icon: "🔥",
      darija: `دير سلسلة ديال ${level.comboMission} صحاح ورا بعضهم`,
      english: `Reach a combo of ${level.comboMission}`,
      francais: `Atteins un combo de ${level.comboMission}`,
    },
    {
      id: "clean", icon: "🧤",
      darija: "سالي الخدمة بغلطة وحدة على الأكثر",
      english: "Finish with at most one mistake",
      francais: "Termine avec une erreur maximum",
    },
  ];
}

export function evaluateUsineMissions(level: UsineLevel, stats: UsineShiftStats): string[] {
  const done: string[] = [];
  if (stats.shipped >= stats.target && stats.target > 0) done.push("ship");
  if (stats.bestCombo >= level.comboMission) done.push("combo");
  if (stats.total > 0 && stats.wrong <= 1 && stats.shipped >= stats.target) done.push("clean");
  return done;
}

/** Mirrors Anime City star thresholds; a wrong-only shift earns nothing. */
export function usineStars(correct: number, total: number): number {
  if (correct <= 0 || total <= 0) return 0;
  const pct = correct / total;
  return pct >= 0.9 ? 3 : pct >= 0.7 ? 2 : pct >= 0.5 ? 1 : 0;
}

export interface UsineProgress {
  /** how many levels are unlocked (1 = only the first family) */
  unlocked: number;
  stars: Record<string, number>;
  best: Record<string, number>;
  plays: Record<string, number>;
  missions: Record<string, string[]>;
  boxesShipped: number;
  lastLevelId: string | null;
}

export const emptyUsineProgress: UsineProgress = {
  unlocked: 1, stars: {}, best: {}, plays: {}, missions: {}, boxesShipped: 0, lastLevelId: null,
};

const num = (v: unknown): number =>
  typeof v === "number" && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
const numRecord = (v: unknown): Record<string, number> => {
  if (!v || typeof v !== "object" || Array.isArray(v)) return {};
  return Object.fromEntries(
    Object.entries(v as Record<string, unknown>)
      .map(([k, x]) => [k, num(x)] as const)
      .filter(([, x]) => x > 0),
  );
};

export function mergeUsineProgress(raw: unknown): UsineProgress {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return { ...emptyUsineProgress };
  const r = raw as Partial<UsineProgress>;
  const missions: Record<string, string[]> = {};
  if (r.missions && typeof r.missions === "object" && !Array.isArray(r.missions)) {
    for (const [levelId, ids] of Object.entries(r.missions as Record<string, unknown>)) {
      if (Array.isArray(ids)) {
        missions[levelId] = [...new Set(ids.filter((x): x is string => typeof x === "string"))];
      }
    }
  }
  return {
    unlocked: Math.max(1, Math.min(USINE_LEVELS.length, num(r.unlocked) || 1)),
    stars: numRecord(r.stars),
    best: numRecord(r.best),
    plays: numRecord(r.plays),
    missions,
    boxesShipped: num(r.boxesShipped),
    lastLevelId: typeof r.lastLevelId === "string" ? r.lastLevelId : null,
  };
}

export function isUsineLevelUnlocked(progress: UsineProgress, level: UsineLevel): boolean {
  return level.index < progress.unlocked;
}

export function applyUsineShift(
  prevRaw: unknown,
  levelId: string,
  stats: UsineShiftStats,
): { progress: UsineProgress; stars: number; missionsDone: string[]; newlyDone: string[]; unlockedNext: boolean } {
  const prev = mergeUsineProgress(prevRaw);
  const level = usineLevelById(levelId);
  const stars = usineStars(stats.correct, stats.total);
  const missionsDone = evaluateUsineMissions(level, stats);
  const before = new Set(prev.missions[level.id] ?? []);
  const newlyDone = missionsDone.filter((id) => !before.has(id));
  const unlockedBefore = prev.unlocked;
  // One star opens the next workshop on the path; the boss is last.
  const unlocked = stars >= 1
    ? Math.max(prev.unlocked, Math.min(USINE_LEVELS.length, level.index + 2))
    : prev.unlocked;
  const progress: UsineProgress = {
    unlocked,
    stars: { ...prev.stars, [level.id]: Math.max(prev.stars[level.id] ?? 0, stars) },
    best: { ...prev.best, [level.id]: Math.max(prev.best[level.id] ?? 0, stats.correct) },
    plays: { ...prev.plays, [level.id]: (prev.plays[level.id] ?? 0) + 1 },
    missions: {
      ...prev.missions,
      [level.id]: [...new Set([...(prev.missions[level.id] ?? []), ...missionsDone])],
    },
    boxesShipped: prev.boxesShipped + Math.max(0, stats.shipped),
    lastLevelId: level.id,
  };
  return { progress, stars, missionsDone, newlyDone, unlockedNext: unlocked > unlockedBefore };
}

export function usineTotalStars(progress: UsineProgress): number {
  return USINE_LEVELS.reduce((sum, level) => sum + Math.min(3, progress.stars[level.id] ?? 0), 0);
}

/** The level the path points at today: first unlocked level without 3 stars, else the boss. */
export function usineFrontierLevel(progress: UsineProgress): UsineLevel {
  const open = USINE_LEVELS.filter((level) => isUsineLevelUnlocked(progress, level));
  return open.find((level) => (progress.stars[level.id] ?? 0) < 1)
    ?? open[open.length - 1]
    ?? USINE_LEVELS[0];
}
