/**
 * Clickable translations: tap ANY word in a story chapter and get
 * English + Darija + français facile + part of speech.
 * Lookup order: chapter expressions/vocab → app vocabulary (852) →
 * verb-master forms (infinitive + tense + person) → adjectives (masc/fem) →
 * decoder breakdown with an honest "not in dictionary yet" note.
 */
import { allWords } from "../data/content";
import { masterVerbs, conjugateAll, PERSONS, type Tense } from "../data/verb-master";
import { adjectives } from "../data/adjectives";
import type { Chapter } from "../data/seasons-types";
import { normalizeFr, stripArticle } from "./evaluate";
import { decodeWord, type WordDecode } from "./decoder";

export interface LookupResult {
  found: boolean;
  /** display headword */
  title: string;
  pos: string; // verbe / nom / adjectif / expression / mot
  darija: string;
  english: string;
  defFr: string;
  /** extra grammar detail: infinitive+tense+person, masc/fem, article/gender… */
  detail?: string;
  example?: string;
  decode: WordDecode;
}

const TENSE_FR: Record<Tense, string> = {
  present: "présent",
  passeCompose: "passé composé",
  futurSimple: "futur simple",
  imparfait: "imparfait",
};

/* ---------- indexes (built once) ---------- */

interface VocabHit { fr: string; darija: string; english: string; defFr: string; example: string }
const vocabIndex = new Map<string, VocabHit>();
for (const w of allWords) {
  const hit: VocabHit = { fr: w.fr, darija: w.darija, english: w.english, defFr: w.definitionFr, example: w.exampleFr };
  vocabIndex.set(normalizeFr(w.fr), hit);
  const core = normalizeFr(stripArticle(w.fr));
  if (!vocabIndex.has(core)) vocabIndex.set(core, hit);
}

interface VerbHit { infinitive: string; tense: Tense; person: string; darija: string; english: string; defFr: string }
const verbIndex = new Map<string, VerbHit>();
for (const v of masterVerbs) {
  const all = conjugateAll(v);
  (Object.keys(all) as Tense[]).forEach((tense) => {
    all[tense].forEach((form, i) => {
      // index full form ("ai mangé", "me suis levé") and last token (participle)
      const hit: VerbHit = {
        infinitive: v.infinitive, tense, person: PERSONS[i],
        darija: v.darija, english: v.english, defFr: v.francais,
      };
      const full = normalizeFr(form);
      if (!verbIndex.has(full)) verbIndex.set(full, hit);
      const last = full.split(" ").pop() ?? full;
      if (tense === "passeCompose" && !verbIndex.has(last)) verbIndex.set(last, hit);
    });
  });
  const inf = normalizeFr(v.infinitive);
  if (!verbIndex.has(inf)) {
    verbIndex.set(inf, {
      infinitive: v.infinitive, tense: "present", person: "infinitif",
      darija: v.darija, english: v.english, defFr: v.francais,
    });
  }
}

interface AdjHit { masc: string; fem: string; darija: string; english: string; defFr: string; example: string; form: string }
const adjIndex = new Map<string, AdjHit>();
for (const a of adjectives) {
  const forms: [string, string][] = [
    [a.masc, "masculin"], [a.fem, "féminin"], [a.mascPlural, "masculin pluriel"], [a.femPlural, "féminin pluriel"],
    ...(a.mascBeforeVowel ? [[a.mascBeforeVowel, "masculin (devant voyelle)"] as [string, string]] : []),
  ];
  for (const [form, label] of forms) {
    const key = normalizeFr(form);
    if (!adjIndex.has(key)) {
      adjIndex.set(key, {
        masc: a.masc, fem: a.fem, darija: a.darija, english: a.english,
        defFr: a.francais, example: a.example, form: label,
      });
    }
  }
}

const ARTICLES: Record<string, string> = {
  le: "nom masculin", la: "nom féminin", les: "nom pluriel",
  un: "nom masculin", une: "nom féminin", des: "nom pluriel", du: "nom masculin",
};

export function lookupWord(raw: string, chapter?: Chapter): LookupResult {
  const clean = raw.replace(/[«»"“”.,!?;:()…]/g, "").trim();
  const key = normalizeFr(clean);
  const decode = decodeWord(clean.split(/\s+/)[0] ?? clean);

  // 1) chapter expressions (multiword) + vocab first — most relevant meaning
  if (chapter) {
    for (const e of chapter.expressions) {
      if (normalizeFr(e.text) === key) {
        return { found: true, title: e.text, pos: "expression", darija: e.darija, english: e.english, defFr: e.defFr, decode };
      }
    }
    for (const v of chapter.vocab) {
      if (normalizeFr(v.fr) === key || normalizeFr(stripArticle(v.fr)) === key) {
        const art = v.fr.toLowerCase().split(/\s+/)[0];
        return {
          found: true, title: v.fr, pos: v.pos, darija: v.darija, english: v.english, defFr: v.defFr,
          detail: v.pos === "nom" ? ARTICLES[art] : undefined, decode,
        };
      }
    }
  }

  // 2) verb forms (before vocab: "mange" is a verb form, not a noun)
  const verb = verbIndex.get(key);
  if (verb && key.length > 1) {
    return {
      found: true,
      title: clean,
      pos: "verbe",
      darija: verb.darija,
      english: verb.english,
      defFr: verb.defFr,
      detail: verb.person === "infinitif"
        ? `infinitif : ${verb.infinitive}`
        : `${verb.infinitive} · ${TENSE_FR[verb.tense]} · ${verb.person}`,
      decode,
    };
  }

  // 3) adjectives
  const adj = adjIndex.get(key);
  if (adj) {
    return {
      found: true, title: `${adj.masc} / ${adj.fem}`, pos: "adjectif",
      darija: adj.darija, english: adj.english, defFr: adj.defFr,
      detail: `forme : ${adj.form} · masculin ${adj.masc}, féminin ${adj.fem}`,
      example: adj.example, decode,
    };
  }

  // 4) app vocabulary
  const word = vocabIndex.get(key);
  if (word) {
    const art = word.fr.toLowerCase().split(/\s+/)[0];
    return {
      found: true, title: word.fr, pos: ARTICLES[art] ? "nom" : "mot",
      darija: word.darija, english: word.english, defFr: word.defFr,
      detail: ARTICLES[art], example: word.example, decode,
    };
  }

  // 5) honest fallback: decoder breakdown only
  return {
    found: false,
    title: clean,
    pos: "mot",
    darija: "Had lkelma mazal ma kaynach f dictionnaire dyal l'app — walakin t9der t9raha b décodage lte7t.",
    english: "This word is not in the app dictionary yet — but you can read it with the decoding below.",
    defFr: "Ce mot n'est pas encore dans le dictionnaire de l'app. Lis-le avec le décodage en bas.",
    decode,
  };
}
