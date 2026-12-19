import type { Tense, VerbConjugation } from "../lib/types";


/**
 * Most-used French verbs in 4 tenses. Forms are je / tu / il-elle / nous / vous / ils-elles.
 * Passé composé uses the masculine default: singular for je/tu/il/vous (e.g. "suis allé",
 * "êtes allé"), masculine plural for nous/ils with être (e.g. "sommes allés").
 * Passer/monter/descendre/sortir are listed with être (intransitive use);
 * with a direct object they take avoir (j'ai passé un bon week-end).
 */
export const PERSONS = ["je", "tu", "il/elle", "nous", "vous", "ils/elles"] as const;

export const TENSE_LABELS: Record<Tense, { fr: string; darija: string; english: string }> = {
  present: { fr: "présent", darija: "présent (daba)", english: "present" },
  passeCompose: { fr: "passé composé", darija: "passé composé (lmadi li sala)", english: "passé composé" },
  futurSimple: { fr: "futur simple", darija: "futur simple (lmousta9bal)", english: "future simple" },
  imparfait: { fr: "imparfait", darija: "imparfait (kent kan...)", english: "imparfait" },
};

export const verbConjugations: VerbConjugation[] = [
  {
    verb: "être", darija: "koun (ana, nta...)", english: "to be", auxiliary: "avoir", participle: "été",
    forms: {
      present: ["suis", "es", "est", "sommes", "êtes", "sont"],
      passeCompose: ["ai été", "as été", "a été", "avons été", "avez été", "ont été"],
      futurSimple: ["serai", "seras", "sera", "serons", "serez", "seront"],
      imparfait: ["étais", "étais", "était", "étions", "étiez", "étaient"],
    },
  },
  {
    verb: "avoir", darija: "3ndi (l'milk)", english: "to have", auxiliary: "avoir", participle: "eu",
    forms: {
      present: ["ai", "as", "a", "avons", "avez", "ont"],
      passeCompose: ["ai eu", "as eu", "a eu", "avons eu", "avez eu", "ont eu"],
      futurSimple: ["aurai", "auras", "aura", "aurons", "aurez", "auront"],
      imparfait: ["avais", "avais", "avait", "avions", "aviez", "avaient"],
    },
  },
  {
    verb: "aller", darija: "mcha", english: "to go", auxiliary: "être", participle: "allé",
    forms: {
      present: ["vais", "vas", "va", "allons", "allez", "vont"],
      passeCompose: ["suis allé", "es allé", "est allé", "sommes allés", "êtes allé", "sont allés"],
      futurSimple: ["irai", "iras", "ira", "irons", "irez", "iront"],
      imparfait: ["allais", "allais", "allait", "allions", "alliez", "allaient"],
    },
  },
  {
    verb: "faire", darija: "dar / swwb", english: "to do, to make", auxiliary: "avoir", participle: "fait",
    forms: {
      present: ["fais", "fais", "fait", "faisons", "faites", "font"],
      passeCompose: ["ai fait", "as fait", "a fait", "avons fait", "avez fait", "ont fait"],
      futurSimple: ["ferai", "feras", "fera", "ferons", "ferez", "feront"],
      imparfait: ["faisais", "faisais", "faisait", "faisions", "faisiez", "faisaient"],
    },
  },
  {
    verb: "pouvoir", darija: "9der", english: "can, to be able to", auxiliary: "avoir", participle: "pu",
    forms: {
      present: ["peux", "peux", "peut", "pouvons", "pouvez", "peuvent"],
      passeCompose: ["ai pu", "as pu", "a pu", "avons pu", "avez pu", "ont pu"],
      futurSimple: ["pourrai", "pourras", "pourra", "pourrons", "pourrez", "pourront"],
      imparfait: ["pouvais", "pouvais", "pouvait", "pouvions", "pouviez", "pouvaient"],
    },
  },
  {
    verb: "vouloir", darija: "bgha", english: "to want", auxiliary: "avoir", participle: "voulu",
    forms: {
      present: ["veux", "veux", "veut", "voulons", "voulez", "veulent"],
      passeCompose: ["ai voulu", "as voulu", "a voulu", "avons voulu", "avez voulu", "ont voulu"],
      futurSimple: ["voudrai", "voudras", "voudra", "voudrons", "voudrez", "voudront"],
      imparfait: ["voulais", "voulais", "voulait", "voulions", "vouliez", "voulaient"],
    },
  },
  {
    verb: "devoir", darija: "khassni / wajib", english: "must, to have to", auxiliary: "avoir", participle: "dû",
    forms: {
      present: ["dois", "dois", "doit", "devons", "devez", "doivent"],
      passeCompose: ["ai dû", "as dû", "a dû", "avons dû", "avez dû", "ont dû"],
      futurSimple: ["devrai", "devras", "devra", "devrons", "devrez", "devront"],
      imparfait: ["devais", "devais", "devait", "devions", "deviez", "devaient"],
    },
  },
  {
    verb: "savoir", darija: "3ref (ma3louma)", english: "to know (a fact)", auxiliary: "avoir", participle: "su",
    forms: {
      present: ["sais", "sais", "sait", "savons", "savez", "savent"],
      passeCompose: ["ai su", "as su", "a su", "avons su", "avez su", "ont su"],
      futurSimple: ["saurai", "sauras", "saura", "saurons", "saurez", "sauront"],
      imparfait: ["savais", "savais", "savait", "savions", "saviez", "savaient"],
    },
  },
  {
    verb: "venir", darija: "ja", english: "to come", auxiliary: "être", participle: "venu",
    forms: {
      present: ["viens", "viens", "vient", "venons", "venez", "viennent"],
      passeCompose: ["suis venu", "es venu", "est venu", "sommes venus", "êtes venu", "sont venus"],
      futurSimple: ["viendrai", "viendras", "viendra", "viendrons", "viendrez", "viendront"],
      imparfait: ["venais", "venais", "venait", "venions", "veniez", "venaient"],
    },
  },
  {
    verb: "dire", darija: "gal", english: "to say, to tell", auxiliary: "avoir", participle: "dit",
    forms: {
      present: ["dis", "dis", "dit", "disons", "dites", "disent"],
      passeCompose: ["ai dit", "as dit", "a dit", "avons dit", "avez dit", "ont dit"],
      futurSimple: ["dirai", "diras", "dira", "dirons", "direz", "diront"],
      imparfait: ["disais", "disais", "disait", "disions", "disiez", "disaient"],
    },
  },
  {
    verb: "voir", darija: "chaf", english: "to see", auxiliary: "avoir", participle: "vu",
    forms: {
      present: ["vois", "vois", "voit", "voyons", "voyez", "voient"],
      passeCompose: ["ai vu", "as vu", "a vu", "avons vu", "avez vu", "ont vu"],
      futurSimple: ["verrai", "verras", "verra", "verrons", "verrez", "verront"],
      imparfait: ["voyais", "voyais", "voyait", "voyions", "voyiez", "voyaient"],
    },
  },
  {
    verb: "prendre", darija: "khed / khda", english: "to take", auxiliary: "avoir", participle: "pris",
    forms: {
      present: ["prends", "prends", "prend", "prenons", "prenez", "prennent"],
      passeCompose: ["ai pris", "as pris", "a pris", "avons pris", "avez pris", "ont pris"],
      futurSimple: ["prendrai", "prendras", "prendra", "prendrons", "prendrez", "prendront"],
      imparfait: ["prenais", "prenais", "prenait", "prenions", "preniez", "prenaient"],
    },
  },
  {
    verb: "mettre", darija: "hatt / dar (f blasa)", english: "to put", auxiliary: "avoir", participle: "mis",
    forms: {
      present: ["mets", "mets", "met", "mettons", "mettez", "mettent"],
      passeCompose: ["ai mis", "as mis", "a mis", "avons mis", "avez mis", "ont mis"],
      futurSimple: ["mettrai", "mettras", "mettra", "mettrons", "mettrez", "mettront"],
      imparfait: ["mettais", "mettais", "mettait", "mettions", "mettiez", "mettaient"],
    },
  },
  {
    verb: "ouvrir", darija: "hel / fteh", english: "to open", auxiliary: "avoir", participle: "ouvert",
    forms: {
      present: ["ouvre", "ouvres", "ouvre", "ouvrons", "ouvrez", "ouvrent"],
      passeCompose: ["ai ouvert", "as ouvert", "a ouvert", "avons ouvert", "avez ouvert", "ont ouvert"],
      futurSimple: ["ouvrirai", "ouvriras", "ouvrira", "ouvrirons", "ouvrirez", "ouvriront"],
      imparfait: ["ouvrais", "ouvrais", "ouvrait", "ouvrions", "ouvriez", "ouvraient"],
    },
  },
  {
    verb: "partir", darija: "mcha / ghader", english: "to leave", auxiliary: "être", participle: "parti",
    forms: {
      present: ["pars", "pars", "part", "partons", "partez", "partent"],
      passeCompose: ["suis parti", "es parti", "est parti", "sommes partis", "êtes parti", "sont partis"],
      futurSimple: ["partirai", "partiras", "partira", "partirons", "partirez", "partiront"],
      imparfait: ["partais", "partais", "partait", "partions", "partiez", "partaient"],
    },
  },
  {
    verb: "arriver", darija: "wsal", english: "to arrive", auxiliary: "être", participle: "arrivé",
    forms: {
      present: ["arrive", "arrives", "arrive", "arrivons", "arrivez", "arrivent"],
      passeCompose: ["suis arrivé", "es arrivé", "est arrivé", "sommes arrivés", "êtes arrivé", "sont arrivés"],
      futurSimple: ["arriverai", "arriveras", "arrivera", "arriverons", "arriverez", "arriveront"],
      imparfait: ["arrivais", "arrivais", "arrivait", "arrivions", "arriviez", "arrivaient"],
    },
  },
  {
    verb: "rester", darija: "b9a", english: "to stay", auxiliary: "être", participle: "resté",
    forms: {
      present: ["reste", "restes", "reste", "restons", "restez", "restent"],
      passeCompose: ["suis resté", "es resté", "est resté", "sommes restés", "êtes resté", "sont restés"],
      futurSimple: ["resterai", "resteras", "restera", "resterons", "resterez", "resteront"],
      imparfait: ["restais", "restais", "restait", "restions", "restiez", "restaient"],
    },
  },
  {
    verb: "entrer", darija: "dkhel", english: "to enter, to go in", auxiliary: "être", participle: "entré",
    forms: {
      present: ["entre", "entres", "entre", "entrons", "entrez", "entrent"],
      passeCompose: ["suis entré", "es entré", "est entré", "sommes entrés", "êtes entré", "sont entrés"],
      futurSimple: ["entrerai", "entreras", "entrera", "entrerons", "entrerez", "entreront"],
      imparfait: ["entrais", "entrais", "entrait", "entrions", "entriez", "entraient"],
    },
  },
  {
    verb: "sortir", darija: "khrej", english: "to go out", auxiliary: "être", participle: "sorti",
    forms: {
      present: ["sors", "sors", "sort", "sortons", "sortez", "sortent"],
      passeCompose: ["suis sorti", "es sorti", "est sorti", "sommes sortis", "êtes sorti", "sont sortis"],
      futurSimple: ["sortirai", "sortiras", "sortira", "sortirons", "sortirez", "sortiront"],
      imparfait: ["sortais", "sortais", "sortait", "sortions", "sortiez", "sortaient"],
    },
  },
  {
    verb: "monter", darija: "tla3", english: "to go up, to climb", auxiliary: "être", participle: "monté",
    forms: {
      present: ["monte", "montes", "monte", "montons", "montez", "montent"],
      passeCompose: ["suis monté", "es monté", "est monté", "sommes montés", "êtes monté", "sont montés"],
      futurSimple: ["monterai", "monteras", "montera", "monterons", "monterez", "monteront"],
      imparfait: ["montais", "montais", "montait", "montions", "montiez", "montaient"],
    },
  },
  {
    verb: "descendre", darija: "nzel / hbat", english: "to go down", auxiliary: "être", participle: "descendu",
    forms: {
      present: ["descends", "descends", "descend", "descendons", "descendez", "descendent"],
      passeCompose: ["suis descendu", "es descendu", "est descendu", "sommes descendus", "êtes descendu", "sont descendus"],
      futurSimple: ["descendrai", "descendras", "descendra", "descendrons", "descendrez", "descendront"],
      imparfait: ["descendais", "descendais", "descendait", "descendions", "descendiez", "descendaient"],
    },
  },
  {
    verb: "tomber", darija: "tah", english: "to fall", auxiliary: "être", participle: "tombé",
    forms: {
      present: ["tombe", "tombes", "tombe", "tombons", "tombez", "tombent"],
      passeCompose: ["suis tombé", "es tombé", "est tombé", "sommes tombés", "êtes tombé", "sont tombés"],
      futurSimple: ["tomberai", "tomberas", "tombera", "tomberons", "tomberez", "tomberont"],
      imparfait: ["tombais", "tombais", "tombait", "tombions", "tombiez", "tombaient"],
    },
  },
  {
    verb: "retourner", darija: "rja3", english: "to return, to go back", auxiliary: "être", participle: "retourné",
    forms: {
      present: ["retourne", "retournes", "retourne", "retournons", "retournez", "retournent"],
      passeCompose: ["suis retourné", "es retourné", "est retourné", "sommes retournés", "êtes retourné", "sont retournés"],
      futurSimple: ["retournerai", "retourneras", "retournera", "retournerons", "retournerez", "retourneront"],
      imparfait: ["retournais", "retournais", "retournait", "retournions", "retourniez", "retournaient"],
    },
  },
  {
    verb: "passer", darija: "daz", english: "to pass, to go by", auxiliary: "être", participle: "passé",
    forms: {
      present: ["passe", "passes", "passe", "passons", "passez", "passent"],
      passeCompose: ["suis passé", "es passé", "est passé", "sommes passés", "êtes passé", "sont passés"],
      futurSimple: ["passerai", "passeras", "passera", "passerons", "passerez", "passeront"],
      imparfait: ["passais", "passais", "passait", "passions", "passiez", "passaient"],
    },
  },
  {
    verb: "parler", darija: "hder", english: "to speak, to talk", auxiliary: "avoir", participle: "parlé",
    forms: {
      present: ["parle", "parles", "parle", "parlons", "parlez", "parlent"],
      passeCompose: ["ai parlé", "as parlé", "a parlé", "avons parlé", "avez parlé", "ont parlé"],
      futurSimple: ["parlerai", "parleras", "parlera", "parlerons", "parlerez", "parleront"],
      imparfait: ["parlais", "parlais", "parlait", "parlions", "parliez", "parlaient"],
    },
  },
  {
    verb: "manger", darija: "kla", english: "to eat", auxiliary: "avoir", participle: "mangé",
    forms: {
      present: ["mange", "manges", "mange", "mangeons", "mangez", "mangent"],
      passeCompose: ["ai mangé", "as mangé", "a mangé", "avons mangé", "avez mangé", "ont mangé"],
      futurSimple: ["mangerai", "mangeras", "mangera", "mangerons", "mangerez", "mangeront"],
      imparfait: ["mangeais", "mangeais", "mangeait", "mangions", "mangiez", "mangeaient"],
    },
  },
  {
    verb: "travailler", darija: "khdem", english: "to work", auxiliary: "avoir", participle: "travaillé",
    forms: {
      present: ["travaille", "travailles", "travaille", "travaillons", "travaillez", "travaillent"],
      passeCompose: ["ai travaillé", "as travaillé", "a travaillé", "avons travaillé", "avez travaillé", "ont travaillé"],
      futurSimple: ["travaillerai", "travailleras", "travaillera", "travaillerons", "travaillerez", "travailleront"],
      imparfait: ["travaillais", "travaillais", "travaillait", "travaillions", "travailliez", "travaillaient"],
    },
  },
  {
    verb: "habiter", darija: "sken", english: "to live (in a place)", auxiliary: "avoir", participle: "habité",
    forms: {
      present: ["habite", "habites", "habite", "habitons", "habitez", "habitent"],
      passeCompose: ["ai habité", "as habité", "a habité", "avons habité", "avez habité", "ont habité"],
      futurSimple: ["habiterai", "habiteras", "habitera", "habiterons", "habiterez", "habiteront"],
      imparfait: ["habitais", "habitais", "habitait", "habitions", "habitiez", "habitaient"],
    },
  },
  {
    verb: "aimer", darija: "bgha / hbb", english: "to like, to love", auxiliary: "avoir", participle: "aimé",
    forms: {
      present: ["aime", "aimes", "aime", "aimons", "aimez", "aiment"],
      passeCompose: ["ai aimé", "as aimé", "a aimé", "avons aimé", "avez aimé", "ont aimé"],
      futurSimple: ["aimerai", "aimeras", "aimera", "aimerons", "aimerez", "aimeront"],
      imparfait: ["aimais", "aimais", "aimait", "aimions", "aimiez", "aimaient"],
    },
  },
  {
    verb: "acheter", darija: "chra", english: "to buy", auxiliary: "avoir", participle: "acheté",
    forms: {
      present: ["achète", "achètes", "achète", "achetons", "achetez", "achètent"],
      passeCompose: ["ai acheté", "as acheté", "a acheté", "avons acheté", "avez acheté", "ont acheté"],
      futurSimple: ["achèterai", "achèteras", "achètera", "achèterons", "achèterez", "achèteront"],
      imparfait: ["achetais", "achetais", "achetait", "achetions", "achetiez", "achetaient"],
    },
  },
  {
    verb: "chercher", darija: "9elleb 3la", english: "to look for", auxiliary: "avoir", participle: "cherché",
    forms: {
      present: ["cherche", "cherches", "cherche", "cherchons", "cherchez", "cherchent"],
      passeCompose: ["ai cherché", "as cherché", "a cherché", "avons cherché", "avez cherché", "ont cherché"],
      futurSimple: ["chercherai", "chercheras", "cherchera", "chercherons", "chercherez", "chercheront"],
      imparfait: ["cherchais", "cherchais", "cherchait", "cherchions", "cherchiez", "cherchaient"],
    },
  },
  {
    verb: "donner", darija: "3ta", english: "to give", auxiliary: "avoir", participle: "donné",
    forms: {
      present: ["donne", "donnes", "donne", "donnons", "donnez", "donnent"],
      passeCompose: ["ai donné", "as donné", "a donné", "avons donné", "avez donné", "ont donné"],
      futurSimple: ["donnerai", "donneras", "donnera", "donnerons", "donnerez", "donneront"],
      imparfait: ["donnais", "donnais", "donnait", "donnions", "donniez", "donnaient"],
    },
  },
  {
    verb: "comprendre", darija: "fhem", english: "to understand", auxiliary: "avoir", participle: "compris",
    forms: {
      present: ["comprends", "comprends", "comprend", "comprenons", "comprenez", "comprennent"],
      passeCompose: ["ai compris", "as compris", "a compris", "avons compris", "avez compris", "ont compris"],
      futurSimple: ["comprendrai", "comprendras", "comprendra", "comprendrons", "comprendrez", "comprendront"],
      imparfait: ["comprenais", "comprenais", "comprenait", "comprenions", "compreniez", "comprenaient"],
    },
  },
  {
    verb: "dormir", darija: "n3es", english: "to sleep", auxiliary: "avoir", participle: "dormi",
    forms: {
      present: ["dors", "dors", "dort", "dormons", "dormez", "dorment"],
      passeCompose: ["ai dormi", "as dormi", "a dormi", "avons dormi", "avez dormi", "ont dormi"],
      futurSimple: ["dormirai", "dormiras", "dormira", "dormirons", "dormirez", "dormiront"],
      imparfait: ["dormais", "dormais", "dormait", "dormions", "dormiez", "dormaient"],
    },
  },
  {
    verb: "boire", darija: "chreb", english: "to drink", auxiliary: "avoir", participle: "bu",
    forms: {
      present: ["bois", "bois", "boit", "buvons", "buvez", "boivent"],
      passeCompose: ["ai bu", "as bu", "a bu", "avons bu", "avez bu", "ont bu"],
      futurSimple: ["boirai", "boiras", "boira", "boirons", "boirez", "boiront"],
      imparfait: ["buvais", "buvais", "buvait", "buvions", "buviez", "buvaient"],
    },
  },
  {
    verb: "lire", darija: "9ra (ktab)", english: "to read", auxiliary: "avoir", participle: "lu",
    forms: {
      present: ["lis", "lis", "lit", "lisons", "lisez", "lisent"],
      passeCompose: ["ai lu", "as lu", "a lu", "avons lu", "avez lu", "ont lu"],
      futurSimple: ["lirai", "liras", "lira", "lirons", "lirez", "liront"],
      imparfait: ["lisais", "lisais", "lisait", "lisions", "lisiez", "lisaient"],
    },
  },
  {
    verb: "écrire", darija: "kteb", english: "to write", auxiliary: "avoir", participle: "écrit",
    forms: {
      present: ["écris", "écris", "écrit", "écrivons", "écrivez", "écrivent"],
      passeCompose: ["ai écrit", "as écrit", "a écrit", "avons écrit", "avez écrit", "ont écrit"],
      futurSimple: ["écrirai", "écriras", "écrira", "écrirons", "écrirez", "écriront"],
      imparfait: ["écrivais", "écrivais", "écrivait", "écrivions", "écriviez", "écrivaient"],
    },
  },
];

export type ConjugationDrill = {
  verb: string;
  tense: Tense;
  personIndex: number;
  prompt: string;
  answer: string;
  options: string[];
};

const TENSES: Tense[] = ["present", "passeCompose", "futurSimple", "imparfait"];

function shuffle<T>(items: T[], rng: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Build conjugation drills, e.g. prompt "nous + aller + passé composé".
 * Distractors are other persons/tenses of the same verb.
 * Pass a seeded rng for deterministic output in tests.
 */
export function generateConjugationDrill(
  count: number,
  rng: () => number = Math.random,
): ConjugationDrill[] {
  const drills: ConjugationDrill[] = [];
  const seen = new Set<string>();
  let guard = 0;
  while (drills.length < count && guard < count * 50 + 50) {
    guard++;
    const entry = verbConjugations[Math.floor(rng() * verbConjugations.length)];
    const tense = TENSES[Math.floor(rng() * TENSES.length)];
    const personIndex = Math.floor(rng() * PERSONS.length);
    const key = `${entry.verb}:${tense}:${personIndex}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const answer = entry.forms[tense][personIndex];
    const pool = [
      ...new Set(
        TENSES.flatMap((t) => entry.forms[t]).filter((form) => form !== answer),
      ),
    ];
    const distractors = shuffle(pool, rng).slice(0, 3);
    drills.push({
      verb: entry.verb,
      tense,
      personIndex,
      prompt: `${PERSONS[personIndex]} + ${entry.verb} + ${TENSE_LABELS[tense].fr}`,
      answer,
      options: shuffle([answer, ...distractors], rng),
    });
  }
  return drills;
}
