/**
 * Clickable translations: tap ANY word anywhere (easy stories, Scroll,
 * entretien, dialogues…) and get Darija (Arabic script) + English +
 * français facile + part of speech.
 * Lookup order: chapter expressions/vocab → verb forms (Verb Master +
 * regular morphology) → adjectives → lexicon (function words) →
 * app vocabulary (1,445) → all chapter/story glossaries → oral/chunks →
 * plural/feminine morphology → decoder with an honest fallback.
 * Coverage over easy-story tokens is test-asserted (>95%).
 */
import { allWords } from "../data/content";
import { masterVerbs, conjugateAll, PERSONS, type Tense } from "../data/verb-master";
import { adjectives } from "../data/adjectives";
import { lexicon } from "../data/lexicon";
import { allChapters } from "../data/seasons";
import { stories } from "../data/stories";
import { oralEntries, chunks } from "../data/oral";
import type { Chapter } from "../data/seasons-types";
import { normalizeFr, stripArticle } from "./evaluate";
import { decodeWord, type WordDecode } from "./decoder";

export interface LookupResult {
  found: boolean;
  title: string;
  /** canonical headword for the personal dictionary */
  canonical: string;
  pos: string;
  darija: string;
  english: string;
  defFr: string;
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

interface Hit { title: string; canonical: string; pos: string; darija: string; english: string; defFr: string; detail?: string; example?: string }

/* ---------- vocabulary ---------- */
const vocabIndex = new Map<string, Hit>();
for (const w of allWords) {
  const core = stripArticle(w.fr);
  const hit: Hit = {
    title: w.fr, canonical: core, pos: "nom", darija: w.darija, english: w.english,
    defFr: w.definitionFr, example: w.exampleFr,
  };
  if (!vocabIndex.has(normalizeFr(w.fr))) vocabIndex.set(normalizeFr(w.fr), hit);
  if (!vocabIndex.has(normalizeFr(core))) vocabIndex.set(normalizeFr(core), hit);
  // head token of multiword entries ("le nettoyage" → nettoyage already core;
  // "bon de livraison" → livraison helps story taps)
  const last = normalizeFr(core).split(" ").pop();
  if (last && last.length > 3 && !vocabIndex.has(last)) vocabIndex.set(last, hit);
}

/* ---------- lexicon (function words + common story words) ---------- */
const lexiconIndex = new Map<string, Hit>();
for (const [fr, pos, darija, english, defFr] of lexicon) {
  const key = normalizeFr(fr);
  if (!lexiconIndex.has(key)) {
    lexiconIndex.set(key, { title: fr, canonical: fr, pos, darija, english, defFr });
  }
}

/* ---------- glossaries: every chapter + every easy story ---------- */
const glossaryIndex = new Map<string, Hit>();
for (const ch of allChapters) {
  for (const v of ch.vocab) {
    const core = stripArticle(v.fr);
    const hit: Hit = { title: v.fr, canonical: core, pos: v.pos, darija: v.darija, english: v.english, defFr: v.defFr };
    if (!glossaryIndex.has(normalizeFr(core))) glossaryIndex.set(normalizeFr(core), hit);
    if (!glossaryIndex.has(normalizeFr(v.fr))) glossaryIndex.set(normalizeFr(v.fr), hit);
  }
  for (const e of ch.expressions) {
    if (!glossaryIndex.has(normalizeFr(e.text))) {
      glossaryIndex.set(normalizeFr(e.text), { title: e.text, canonical: e.text, pos: "expression", darija: e.darija, english: e.english, defFr: e.defFr });
    }
  }
}
for (const s of stories) {
  for (const g of s.glossary) {
    const core = stripArticle(g.word.replace(/\s*\(.*\)\s*$/, ""));
    const hit: Hit = { title: g.word, canonical: core, pos: "mot", darija: g.darija, english: g.english, defFr: `Mot de l'histoire « ${s.titleFr} ».` };
    if (!glossaryIndex.has(normalizeFr(core))) glossaryIndex.set(normalizeFr(core), hit);
  }
}

/* ---------- oral + chunks (single-word forms) ---------- */
const oralIndex = new Map<string, Hit>();
for (const e of oralEntries) {
  for (const form of [e.oral, e.written]) {
    const key = normalizeFr(form);
    if (key && !key.includes(" ") && !oralIndex.has(key)) {
      oralIndex.set(key, { title: form, canonical: e.written, pos: "oral", darija: e.darija, english: e.english, defFr: e.francais, example: e.example });
    }
  }
}
for (const c of chunks) {
  const key = normalizeFr(c.fr);
  if (key && !oralIndex.has(key)) {
    oralIndex.set(key, { title: c.fr, canonical: c.fr, pos: "expression", darija: c.darija, english: c.english, defFr: c.francais });
  }
}

/* ---------- verbs: master forms + regular morphology ---------- */
interface VerbHit { infinitive: string; tense: Tense; person: string; darija: string; english: string; defFr: string }
const verbIndex = new Map<string, VerbHit>();
const knownInfinitives = new Map<string, { infinitive: string; darija: string; english: string; defFr: string }>();

for (const v of masterVerbs) {
  knownInfinitives.set(normalizeFr(v.baseInfinitive), { infinitive: v.infinitive, darija: v.darija, english: v.english, defFr: v.francais });
  const all = conjugateAll(v);
  (Object.keys(all) as Tense[]).forEach((tense) => {
    all[tense].forEach((form, i) => {
      const hit: VerbHit = { infinitive: v.infinitive, tense, person: PERSONS[i], darija: v.darija, english: v.english, defFr: v.francais };
      const full = normalizeFr(form);
      if (!verbIndex.has(full)) verbIndex.set(full, hit);
      const last = full.split(" ").pop() ?? full;
      if (!verbIndex.has(last)) verbIndex.set(last, hit);
    });
  });
  const inf = normalizeFr(v.infinitive);
  if (!verbIndex.has(inf)) verbIndex.set(inf, { infinitive: v.infinitive, tense: "present", person: "infinitif", darija: v.darija, english: v.english, defFr: v.francais });
  const base = normalizeFr(v.baseInfinitive);
  if (!verbIndex.has(base)) verbIndex.set(base, { infinitive: v.infinitive, tense: "present", person: "infinitif", darija: v.darija, english: v.english, defFr: v.francais });
}

// infinitives known from vocab / lexicon / chapter vocab → generate regular forms
function registerInfinitive(inf: string, darija: string, english: string, defFr: string) {
  const key = normalizeFr(inf);
  if (!/(er|ir|re|oir)$/.test(key) || key.includes(" ")) return;
  if (!knownInfinitives.has(key)) knownInfinitives.set(key, { infinitive: inf, darija, english, defFr });
}
for (const w of allWords) {
  const core = stripArticle(w.fr);
  if (/^(se |s')/.test(core.toLowerCase())) registerInfinitive(core.replace(/^(se |s')/i, ""), w.darija, w.english, w.definitionFr);
  else registerInfinitive(core, w.darija, w.english, w.definitionFr);
}
for (const [fr, pos, darija, english, defFr] of lexicon) if (pos === "verbe") registerInfinitive(fr, darija, english, defFr);
for (const ch of allChapters) for (const v of ch.vocab) if (v.pos === "verbe") registerInfinitive(stripArticle(v.fr).replace(/^(se |s')/i, ""), v.darija, v.english, v.defFr);

const PERSON_LABELS = ["je", "tu", "il/elle", "nous", "vous", "ils/elles"];
function regularForms(infKey: string): { form: string; tense: Tense; person: string }[] {
  const out: { form: string; tense: Tense; person: string }[] = [];
  const add = (forms: string[], tense: Tense) => forms.forEach((f, i) => out.push({ form: f, tense, person: PERSON_LABELS[i] }));
  if (infKey.endsWith("er") && infKey.length > 3) {
    const s = infKey.slice(0, -2);
    add([s + "e", s + "es", s + "e", s + "ons", s + "ez", s + "ent"], "present");
    add([s + "ais", s + "ais", s + "ait", s + "ions", s + "iez", s + "aient"], "imparfait");
    add([infKey + "ai", infKey + "as", infKey + "a", infKey + "ons", infKey + "ez", infKey + "ont"], "futurSimple");
    out.push({ form: s + "e", tense: "passeCompose", person: "participe passé" });
    out.push({ form: s + "ee", tense: "passeCompose", person: "participe passé" });
    out.push({ form: s + "es", tense: "passeCompose", person: "participe passé" });
    out.push({ form: s + "ant", tense: "present", person: "participe présent" });
    out.push({ form: s + "ez", tense: "present", person: "vous (impératif)" });
    // -ger / -cer spelling variants (mangeons, commençons, mangeais…)
    if (s.endsWith("g")) {
      out.push({ form: s + "eons", tense: "present", person: "nous" });
      out.push({ form: s + "eais", tense: "imparfait", person: "je" });
      out.push({ form: s + "eait", tense: "imparfait", person: "il/elle" });
      out.push({ form: s + "eaient", tense: "imparfait", person: "ils/elles" });
    }
    if (s.endsWith("c")) out.push({ form: s.slice(0, -1) + "cons", tense: "present", person: "nous" });
  } else if (infKey.endsWith("ir") && infKey.length > 3) {
    const s = infKey.slice(0, -2);
    add([s + "is", s + "is", s + "it", s + "issons", s + "issez", s + "issent"], "present");
    add([s + "issais", s + "issais", s + "issait", s + "issions", s + "issiez", s + "issaient"], "imparfait");
    add([infKey + "ai", infKey + "as", infKey + "a", infKey + "ons", infKey + "ez", infKey + "ont"], "futurSimple");
    out.push({ form: s + "i", tense: "passeCompose", person: "participe passé" });
    out.push({ form: s + "ie", tense: "passeCompose", person: "participe passé" });
    out.push({ form: s + "issant", tense: "present", person: "participe présent" });
    // partir-type fallback forms
    add([s + "s", s + "s", s + "t", s + "ons", s + "ez", s + "ent"], "present");
  } else if (infKey.endsWith("re") && infKey.length > 3) {
    const s = infKey.slice(0, -2);
    add([s + "s", s + "s", s, s + "ons", s + "ez", s + "ent"], "present");
    add([s + "ais", s + "ais", s + "ait", s + "ions", s + "iez", s + "aient"], "imparfait");
    const fut = infKey.slice(0, -1);
    add([fut + "ai", fut + "as", fut + "a", fut + "ons", fut + "ez", fut + "ont"], "futurSimple");
    out.push({ form: s + "u", tense: "passeCompose", person: "participe passé" });
    out.push({ form: s + "ue", tense: "passeCompose", person: "participe passé" });
    out.push({ form: s + "ant", tense: "present", person: "participe présent" });
  }
  return out;
}
for (const [key, info] of knownInfinitives) {
  if (!verbIndex.has(key)) verbIndex.set(key, { infinitive: info.infinitive, tense: "present", person: "infinitif", darija: info.darija, english: info.english, defFr: info.defFr });
  for (const f of regularForms(key)) {
    if (f.form.length > 1 && !verbIndex.has(f.form)) {
      verbIndex.set(f.form, { infinitive: info.infinitive, tense: f.tense, person: f.person, darija: info.darija, english: info.english, defFr: info.defFr });
    }
  }
}

/* ---------- adjectives ---------- */
interface AdjHit { masc: string; fem: string; darija: string; english: string; defFr: string; example: string; form: string }
const adjIndex = new Map<string, AdjHit>();
for (const a of adjectives) {
  const forms: [string, string][] = [
    [a.masc, "masculin"], [a.fem, "féminin"], [a.mascPlural, "masculin pluriel"], [a.femPlural, "féminin pluriel"],
    ...(a.mascBeforeVowel ? [[a.mascBeforeVowel, "masculin (devant voyelle)"] as [string, string]] : []),
  ];
  for (const [form, label] of forms) {
    const key = normalizeFr(form);
    if (!adjIndex.has(key)) adjIndex.set(key, { masc: a.masc, fem: a.fem, darija: a.darija, english: a.english, defFr: a.francais, example: a.example, form: label });
  }
}

const ARTICLES: Record<string, string> = {
  le: "nom masculin", la: "nom féminin", les: "nom pluriel",
  un: "nom masculin", une: "nom féminin", des: "nom pluriel", du: "nom masculin",
};

/** Morphology candidates: plurals, feminine, -aux, verb-ish endings. */
function morphologyCandidates(key: string): string[] {
  const out = new Set<string>();
  if (key.endsWith("aux")) { out.add(key.slice(0, -3) + "al"); out.add(key.slice(0, -3) + "ail"); }
  if (key.endsWith("eaux")) out.add(key.slice(0, -1));
  if (key.endsWith("s") || key.endsWith("x")) out.add(key.slice(0, -1));
  if (key.endsWith("es")) out.add(key.slice(0, -2));
  if (key.endsWith("e")) out.add(key.slice(0, -1));
  if (key.endsWith("elle")) out.add(key.slice(0, -4) + "el");
  if (key.endsWith("enne")) out.add(key.slice(0, -4) + "en");
  if (key.endsWith("onne")) out.add(key.slice(0, -4) + "on");
  if (key.endsWith("ive")) out.add(key.slice(0, -3) + "if");
  if (key.endsWith("euse")) out.add(key.slice(0, -4) + "eur");
  if (key.endsWith("trice")) out.add(key.slice(0, -5) + "teur");
  if (key.endsWith("ère")) out.add(key.slice(0, -3) + "er");
  if (key.endsWith("ere")) out.add(key.slice(0, -3) + "er");
  return [...out].filter((c) => c.length > 1 && c !== key);
}

function hitToResult(hit: Hit, decode: WordDecode, detail?: string): LookupResult {
  return { found: true, title: hit.title, canonical: hit.canonical, pos: hit.pos, darija: hit.darija, english: hit.english, defFr: hit.defFr, detail: detail ?? hit.detail, example: hit.example, decode };
}

export function lookupWord(raw: string, chapter?: Chapter): LookupResult {
  const clean = raw.replace(/[«»"“”.,!?;:()…]/g, "").trim();
  const lower = clean.toLowerCase();
  const decode = decodeWord((clean.split(/\s+/)[0] ?? clean).replace(/^[^a-zà-ÿ]+/i, ""));

  // accent-sensitive function words (à≠a, où≠ou, là≠la, dès≠des, sûr≠sur)
  const accentKey: Record<string, string> = { "à": "à", "où": "où", "là": "là", "dès": "depuis", "sûr": "sûr", "même": "même" };
  if (accentKey[lower]) {
    const hit = lexiconIndex.get(normalizeFr(accentKey[lower]));
    if (hit) return hitToResult({ ...hit, title: clean }, decode);
  }

  // elision: l'agence / d'accord / j'habite → look up the main part
  const elided = lower.match(/^(l|d|j|c|s|n|t|m|qu|jusqu)'(.+)$/);
  const key = normalizeFr(clean);
  const mainKey = elided ? normalizeFr(elided[2]) : key;

  // 1) current chapter expressions + vocab (most relevant meaning)
  if (chapter) {
    for (const e of chapter.expressions) {
      if (normalizeFr(e.text) === key) return { found: true, title: e.text, canonical: e.text, pos: "expression", darija: e.darija, english: e.english, defFr: e.defFr, decode };
    }
    for (const v of chapter.vocab) {
      if (normalizeFr(v.fr) === key || normalizeFr(stripArticle(v.fr)) === mainKey) {
        const art = v.fr.toLowerCase().split(/\s+/)[0];
        return { found: true, title: v.fr, canonical: stripArticle(v.fr), pos: v.pos, darija: v.darija, english: v.english, defFr: v.defFr, detail: v.pos === "nom" ? ARTICLES[art] : undefined, decode };
      }
    }
  }

  const tryKey = (k: string): LookupResult | null => {
    if (!k) return null;
    const verb = verbIndex.get(k);
    // single letters a/y are function words, handled by lexicon below
    if (verb && k.length > 1) {
      return {
        found: true, title: clean, canonical: verb.infinitive, pos: "verbe",
        darija: verb.darija, english: verb.english, defFr: verb.defFr,
        detail: verb.person === "infinitif" ? `infinitif : ${verb.infinitive}` : `${verb.infinitive} · ${TENSE_FR[verb.tense]} · ${verb.person}`,
        decode,
      };
    }
    const adj = adjIndex.get(k);
    if (adj) {
      return { found: true, title: `${adj.masc} / ${adj.fem}`, canonical: adj.masc, pos: "adjectif", darija: adj.darija, english: adj.english, defFr: adj.defFr, detail: `forme : ${adj.form} · masculin ${adj.masc}, féminin ${adj.fem}`, example: adj.example, decode };
    }
    const lex = lexiconIndex.get(k);
    if (lex) return hitToResult(lex, decode);
    const word = vocabIndex.get(k);
    if (word) {
      const art = word.title.toLowerCase().split(/\s+/)[0];
      return hitToResult(word, decode, ARTICLES[art]);
    }
    const gloss = glossaryIndex.get(k);
    if (gloss) return hitToResult(gloss, decode);
    const oral = oralIndex.get(k);
    if (oral) return hitToResult(oral, decode);
    return null;
  };

  const direct = tryKey(key) ?? (mainKey !== key ? tryKey(mainKey) : null);
  if (direct) return direct;

  // hyphenated: week-end, rendez-vous, peut-être…
  if (key.includes("-") || clean.includes("-")) {
    for (const part of normalizeFr(clean.replace(/-/g, " ")).split(" ")) {
      const r = tryKey(part);
      if (r) return { ...r, title: clean, detail: r.detail ? `${r.detail} · dans « ${clean} »` : `dans « ${clean} »` };
    }
  }

  // morphology: plurals / feminine / derived forms
  for (const cand of morphologyCandidates(mainKey)) {
    const r = tryKey(cand);
    if (r) return { ...r, detail: r.detail ? `${r.detail} · forme de « ${r.canonical} »` : `forme de « ${r.canonical} »` };
  }

  // honest fallback: decoder breakdown only + candidate for dictionary
  return {
    found: false, title: clean, canonical: clean, pos: "mot",
    darija: "هاد الكلمة مازال ما كايناش في قاموس التطبيق — ولكن تقدر تقراها بالتفكيك لتحت، وتزيدها لقاموسك.",
    english: "This word is not in the app dictionary yet — but you can read it with the decoding below, and save it to your dictionary.",
    defFr: "Ce mot n'est pas encore dans le dictionnaire de l'app. Lis-le avec le décodage en bas, et garde-le dans ton dictionnaire.",
    decode,
  };
}

/** Token coverage over easy stories (chapters + Saison 1), for tests/audit. */
export function storyTokenCoverage(): { total: number; found: number; pct: number; missing: [string, number][] } {
  const miss = new Map<string, number>();
  let total = 0; let found = 0;
  const add = (text: string, ch?: Chapter) => {
    for (const tok of text.toLowerCase().replace(/[«»"“”()…:;,.!?]/g, " ").split(/\s+/)) {
      for (const part of tok.split(/[-]/)) {
        if (!/[a-zà-ÿ]/.test(part)) continue;
        total += 1;
        if (lookupWord(part, ch).found) found += 1;
        else miss.set(normalizeFr(part), (miss.get(normalizeFr(part)) ?? 0) + 1);
      }
    }
  };
  for (const ch of allChapters) {
    ch.paragraphs.forEach((p) => add(p, ch));
    ch.dialogue.forEach((d) => add(d.formal, ch));
  }
  for (const s of stories) s.paragraphs.forEach((p) => add(p));
  return { total, found, pct: total ? (found / total) * 100 : 100, missing: [...miss.entries()].sort((a, b) => b[1] - a[1]) };
}
