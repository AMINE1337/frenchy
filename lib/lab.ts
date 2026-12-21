import { darijaAr } from "./darija-ar";
/**
 * Methods Lab logic — pure, testable generators and checkers.
 * No audio anywhere: everything here is text.
 */
import { allWords, categories } from "../data/content";
import { grammarLessons } from "../data/grammar";
import { chunks, oralEntries } from "../data/oral";
import { stories, type Story } from "../data/stories";
import { generateConjugationDrill, verbConjugations } from "../data/verbs";
import { diaryPrompts, feynmanConcepts, paretoVerbs, paretoWords, type DiaryPrompt, type FeynmanConcept } from "../data/lab";
import { checkTyped, normalizeFr, pickDistractors, shuffle } from "./evaluate";
import type { ProgressState, Skill } from "./storage";
import type { HelpLang, Word as VocabWord } from "./types";
import { chunkFr, oralFr } from "../data/fr-explain";
import { meaningOf } from "./evaluate";

/* ---------------- interleaving / mixed questions ---------------- */

export type LabQuestionType =
  | "vocab-mc"
  | "vocab-typing"
  | "grammar-mc"
  | "oral"
  | "conjugation"
  | "chunk";

export interface LabQuestion {
  id: string;
  type: LabQuestionType;
  skill: Skill;
  prompt: string;
  sub?: string;
  options?: string[];
  answer: string;
  whyDarija: string;
  whyEn: string;
  whyFr?: string;
  wordId?: string;
  categoryId?: string;
}

export const LAB_QUESTION_TYPES: LabQuestionType[] = [
  "vocab-mc", "vocab-typing", "grammar-mc", "oral", "conjugation", "chunk",
];

/** Type sequence with no two identical neighbours (when count allows). */
export function interleavedTypes(count: number, rng: () => number = Math.random): LabQuestionType[] {
  const order = shuffle([...LAB_QUESTION_TYPES], rng);
  const seq: LabQuestionType[] = [];
  while (seq.length < count) {
    for (const t of order) {
      if (seq.length >= count) break;
      if (seq[seq.length - 1] === t) continue;
      seq.push(t);
    }
  }
  return seq;
}

function vocabMc(word: VocabWord, helpLang: HelpLang, rng: () => number): LabQuestion {
  const meaning = meaningOf(word, helpLang);
  const distractors = pickDistractors(allWords, word, 3, (w) => w.fr, rng);
  return {
    id: `vmc-${word.id}`, type: "vocab-mc", skill: "vocabulaire",
    prompt: meaning, sub: helpLang === "darija" ? darijaAr("Kifach katgoulha b français?") : helpLang === "francais" ? "Comment on dit ça en français ?" : "How do you say it in French?",
    options: shuffle([word.fr, ...distractors.map((d) => d.fr)], rng),
    answer: word.fr,
    whyDarija: `${word.fr} = ${word.darija}. Exemple: ${word.exampleFr}`,
    whyEn: `${word.fr} = ${word.english}. Example: ${word.exampleFr}`,
    whyFr: `${word.fr} : ${word.definitionFr}. Exemple : ${word.exampleFr}`,
    wordId: word.id, categoryId: word.categoryId,
  };
}

function vocabTyping(word: VocabWord, helpLang: HelpLang): LabQuestion {
  const meaning = meaningOf(word, helpLang);
  return {
    id: `vty-${word.id}`, type: "vocab-typing", skill: "vocabulaire",
    prompt: meaning, sub: helpLang === "darija" ? darijaAr("Ktebha b français (bla options!)") : helpLang === "francais" ? "Écris le mot en français, sans choix !" : "Type it in French (no options!)",
    answer: word.fr,
    whyDarija: `${word.fr} = ${word.darija}. Exemple: ${word.exampleFr}`,
    whyEn: `${word.fr} = ${word.english}. Example: ${word.exampleFr}`,
    whyFr: `${word.fr} : ${word.definitionFr}. Exemple : ${word.exampleFr}`,
    wordId: word.id, categoryId: word.categoryId,
  };
}

function makeQuestion(
  type: LabQuestionType,
  helpLang: HelpLang,
  rng: () => number,
  wordPool: VocabWord[],
): LabQuestion {
  switch (type) {
    case "vocab-mc":
      return vocabMc(wordPool[Math.floor(rng() * wordPool.length)], helpLang, rng);
    case "vocab-typing":
      return vocabTyping(wordPool[Math.floor(rng() * wordPool.length)], helpLang);
    case "grammar-mc": {
      const lesson = grammarLessons[Math.floor(rng() * grammarLessons.length)];
      const q = lesson.questions[Math.floor(rng() * lesson.questions.length)];
      return {
        id: `gr-${lesson.id}-${q.q}`, type, skill: "grammaire",
        prompt: q.q, sub: lesson.titleFr,
        options: q.options, answer: q.options[q.answer],
        whyDarija: q.whyDarija, whyEn: q.whyEn, whyFr: `La bonne réponse : « ${q.options[q.answer]} ». Regarde la leçon « ${lesson.titleFr} ».`,
      };
    }
    case "oral": {
      const entry = oralEntries[Math.floor(rng() * oralEntries.length)];
      const others = shuffle(oralEntries.filter((e) => e.id !== entry.id), rng).slice(0, 3);
      const meaning = helpLang === "darija" ? darijaAr(entry.darija) : helpLang === "francais" ? (entry.francais ?? oralFr[entry.id]?.meaning ?? entry.written) : entry.english;
      return {
        id: `or-${entry.id}`, type, skill: "oral",
        prompt: `« ${entry.oral} »`, sub: helpLang === "darija" ? darijaAr("Chnou kat3ni f l'oral?") : helpLang === "francais" ? "Qu'est-ce que ça veut dire quand on parle ?" : "What does it mean in spoken French?",
        options: shuffle([meaning, ...others.map((e) => (helpLang === "darija" ? darijaAr(e.darija) : helpLang === "francais" ? (e.francais ?? oralFr[e.id]?.meaning ?? e.written) : e.english))], rng),
        answer: meaning,
        whyDarija: `${entry.oral} = ${entry.written} — ${entry.darija}`,
        whyEn: `${entry.oral} = ${entry.written} — ${entry.english}`,
        whyFr: `${entry.oral} = ${entry.written}. ${oralFr[entry.id]?.meaning ?? ""}`,
      };
    }
    case "conjugation": {
      const [q] = generateConjugationDrill(1, rng);
      return {
        id: `cj-${q.verb}-${q.tense}-${q.personIndex}`, type, skill: "grammaire",
        prompt: q.prompt, sub: "Conjugaison",
        options: q.options, answer: q.answer,
        whyDarija: `${q.prompt} = ${q.answer}`, whyEn: `${q.prompt} = ${q.answer}`, whyFr: `${q.prompt} = ${q.answer}`,
      };
    }
    case "chunk": {
      const chunk = chunks[Math.floor(rng() * chunks.length)];
      const others = shuffle(chunks.filter((c) => c.id !== chunk.id), rng).slice(0, 3);
      const meaning = helpLang === "darija" ? darijaAr(chunk.darija) : helpLang === "francais" ? (chunk.francais ?? chunkFr[chunk.id] ?? chunk.fr) : chunk.english;
      return {
        id: `ch-${chunk.id}`, type, skill: "conversation",
        prompt: `« ${chunk.fr} »`, sub: helpLang === "darija" ? darijaAr("Chnou kat3ni had phrase?") : helpLang === "francais" ? "Quand est-ce qu'on dit cette phrase ?" : "What does this phrase mean?",
        options: shuffle([meaning, ...others.map((c) => (helpLang === "darija" ? darijaAr(c.darija) : helpLang === "francais" ? (c.francais ?? chunkFr[c.id] ?? c.fr) : c.english))], rng),
        answer: meaning,
        whyDarija: `${chunk.fr} = ${chunk.darija}`, whyEn: `${chunk.fr} = ${chunk.english}`,
        whyFr: chunk.francais ?? chunkFr[chunk.id] ?? chunk.fr,
      };
    }
  }
}

/** Interleaving session: mixed skills, no two same types in a row. */
export function generateInterleaving(
  count = 12,
  helpLang: HelpLang = "darija",
  rng: () => number = Math.random,
  wordPool: VocabWord[] = allWords,
): LabQuestion[] {
  return interleavedTypes(count, rng).map((type) => makeQuestion(type, helpLang, rng, wordPool));
}

/** Focused vocab quiz from a specific word list (Pareto, weak spots…). */
export function generateWordQuiz(
  words: VocabWord[],
  count = 10,
  helpLang: HelpLang = "darija",
  rng: () => number = Math.random,
): LabQuestion[] {
  if (words.length === 0) return [];
  const picked = shuffle([...words], rng).slice(0, Math.min(count, words.length));
  return picked.map((word, i) => (i % 2 === 0 ? vocabMc(word, helpLang, rng) : vocabTyping(word, helpLang)));
}

export function checkLabAnswer(q: LabQuestion, given: string): boolean {
  if (q.options) return given === q.answer;
  return checkTyped(given, q.answer).correct;
}

/* ---------------- calibration ---------------- */

export interface CalibrationResult {
  sureRight: number;
  sureWrong: number;
  unsureRight: number;
  unsureWrong: number;
  total: number;
  accuracy: number; // 0..100
  /** share of "sure" answers that were actually right, 0..100 or null */
  sureAccuracy: number | null;
}

export function calibrationCalc(entries: { sure: boolean; correct: boolean }[]): CalibrationResult {
  const r: CalibrationResult = {
    sureRight: 0, sureWrong: 0, unsureRight: 0, unsureWrong: 0,
    total: entries.length, accuracy: 0, sureAccuracy: null,
  };
  for (const e of entries) {
    if (e.sure && e.correct) r.sureRight++;
    else if (e.sure) r.sureWrong++;
    else if (e.correct) r.unsureRight++;
    else r.unsureWrong++;
  }
  const right = r.sureRight + r.unsureRight;
  r.accuracy = r.total ? Math.round((right / r.total) * 100) : 0;
  const sureTotal = r.sureRight + r.sureWrong;
  r.sureAccuracy = sureTotal ? Math.round((r.sureRight / sureTotal) * 100) : null;
  return r;
}

/* ---------------- Feynman checker ---------------- */

export interface FeynmanResult {
  found: boolean[];
  foundCount: number;
  total: number;
  score: number; // 0..100
}

export function checkFeynman(concept: FeynmanConcept, text: string): FeynmanResult {
  const norm = ` ${normalizeFr(text)} `;
  const found = concept.keyIdeas.map((idea) =>
    idea.anyOf.some((syn) => norm.includes(normalizeFr(syn))),
  );
  const foundCount = found.filter(Boolean).length;
  return {
    found, foundCount, total: concept.keyIdeas.length,
    score: concept.keyIdeas.length ? Math.round((foundCount / concept.keyIdeas.length) * 100) : 0,
  };
}

export { feynmanConcepts };

/* ---------------- diary checker (structure, not teacher correction) ---------------- */

export const DIARY_CONNECTORS = [
  "parce que", "du coup", "ensuite", "mais", "et", "alors", "d'abord",
  "après", "puis", "donc", "en fait", "bref", "aussi", "cependant",
];

const TENSE_MARKERS: Record<DiaryPrompt["tense"], string[]> = {
  passe: ["hier", "j'ai", "je suis", "nous avons", "était", "avait", "faisais", "allé", "mangé", "parti", "venu", "regardé", "travaillé"],
  present: ["aujourd'hui", "je suis", "je vais", "je fais", "je travaille", "j'aime", "il fait", "je me", "maintenant"],
  futur: ["demain", "je vais", "je ferai", "j'irai", "semaine prochaine", "je veux", "je voudrais", "année prochaine", "plus tard"],
  mixte: ["hier", "aujourd'hui", "demain", "j'ai", "je vais"],
};

export interface DiaryResult {
  sentences: number;
  words: number;
  uniqueWords: number;
  connectors: string[];
  tenseMarkers: string[];
  score: number; // 0..100 structure score
  feedbackDarija: string[];
  feedbackEn: string[];
}

export function checkDiary(prompt: DiaryPrompt, text: string): DiaryResult {
  const trimmed = text.trim();
  const sentences = trimmed ? trimmed.split(/[.!?…]+/).map((s) => s.trim()).filter(Boolean).length : 0;
  const words = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
  const unique = new Set(words.map((w) => normalizeFr(w)).filter(Boolean));
  const norm = ` ${normalizeFr(trimmed)} `;
  const connectors = DIARY_CONNECTORS.filter((c) => norm.includes(` ${normalizeFr(c)} `) || norm.includes(` ${normalizeFr(c)},`));
  const tenseMarkers = TENSE_MARKERS[prompt.tense].filter((m) => norm.includes(normalizeFr(m)));

  let score = 0;
  if (sentences >= 3) score += 30; else if (sentences >= 1) score += sentences * 8;
  if (words.length >= 30) score += 25; else score += Math.round((words.length / 30) * 25);
  score += Math.min(20, connectors.length * 7);
  score += Math.min(25, tenseMarkers.length * 9);
  score = Math.min(100, score);

  const feedbackDarija: string[] = [];
  const feedbackEn: string[] = [];
  if (sentences < 3) {
    feedbackDarija.push(`Zid phrases: 3ndek ${sentences}, lhadaf 3-5.`);
    feedbackEn.push(`Add sentences: you have ${sentences}, goal is 3–5.`);
  }
  if (connectors.length === 0) {
    feedbackDarija.push("Sta3mel connecteur: parce que, du coup, ensuite, mais…");
    feedbackEn.push("Use a connector: parce que, du coup, ensuite, mais…");
  }
  if (tenseMarkers.length === 0) {
    feedbackDarija.push("Ma banouch marques dyal temps المطلوب — rje3 l prompt.");
    feedbackEn.push("No markers of the target tense found — check the prompt.");
  }
  if (feedbackDarija.length === 0) {
    feedbackDarija.push("Structure mzyana! Kamel hakda.");
    feedbackEn.push("Good structure! Keep going.");
  }
  return {
    sentences, words: words.length, uniqueWords: unique.size,
    connectors, tenseMarkers, score, feedbackDarija, feedbackEn,
  };
}

export function diaryPromptForDay(dayKeyStr: string): DiaryPrompt {
  let hash = 0;
  for (const ch of dayKeyStr) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return diaryPrompts[hash % diaryPrompts.length];
}

/* ---------------- Pareto ---------------- */

export function resolveParetoWords(): { resolved: VocabWord[]; missing: string[] } {
  const byFr = new Map(allWords.map((w) => [normalizeFr(w.fr), w]));
  const resolved: VocabWord[] = [];
  const missing: string[] = [];
  for (const fr of paretoWords) {
    const hit = byFr.get(normalizeFr(fr));
    if (hit) resolved.push(hit);
    else missing.push(fr);
  }
  return { resolved, missing };
}

export function resolveParetoVerbs(): { resolved: string[]; missing: string[] } {
  const known = new Set(verbConjugations.map((v) => v.verb));
  return {
    resolved: paretoVerbs.filter((v) => known.has(v)),
    missing: paretoVerbs.filter((v) => !known.has(v)),
  };
}

/** A word counts as mastered at Leitner box >= 3. */
export function isMastered(state: ProgressState, wordId: string): boolean {
  const w = state.words[wordId];
  return !!w && w.seen > 0 && w.box >= 3;
}

/* ---------------- weak spots (deliberate practice) ---------------- */

export interface WeakCategory {
  categoryId: string;
  answered: number;
  accuracy: number; // 0..100
}

export function weakestCategories(state: ProgressState, limit = 3): WeakCategory[] {
  const perCat = new Map<string, { answered: number; correct: number }>();
  for (const word of allWords) {
    const p = state.words[word.id];
    if (!p || p.seen === 0) continue;
    const cur = perCat.get(word.categoryId) ?? { answered: 0, correct: 0 };
    cur.answered += p.correct + p.wrong;
    cur.correct += p.correct;
    perCat.set(word.categoryId, cur);
  }
  return [...perCat.entries()]
    .filter(([, v]) => v.answered >= 3)
    .map(([categoryId, v]) => ({
      categoryId,
      answered: v.answered,
      accuracy: Math.round((v.correct / v.answered) * 100),
    }))
    .sort((a, b) => a.accuracy - b.accuracy || b.answered - a.answered)
    .slice(0, limit);
}

/**
 * Words for the weak-spot trainer: recent mistake words first, then weak
 * (box <= 2) words, then words from the weakest categories. Falls back to
 * Pareto words when there is no history yet.
 */
export function weakSpotWords(state: ProgressState, limit = 12): VocabWord[] {
  const byId = new Map(allWords.map((w) => [w.id, w]));
  const picked: VocabWord[] = [];
  const seen = new Set<string>();
  const add = (id: string | undefined) => {
    if (!id || seen.has(id) || picked.length >= limit) return;
    const w = byId.get(id);
    if (w) { picked.push(w); seen.add(id); }
  };
  for (const m of state.mistakes ?? []) add(m.wordId);
  const weak = Object.entries(state.words)
    .filter(([, w]) => w.seen > 0 && w.box <= 2)
    .sort((a, b) => a[1].box - b[1].box || b[1].wrong - a[1].wrong);
  for (const [id] of weak) add(id);
  for (const wc of weakestCategories(state)) {
    const cat = categories.find((c) => c.id === wc.categoryId);
    if (cat) for (const w of cat.words) add(w.id);
  }
  if (picked.length === 0) {
    for (const w of resolveParetoWords().resolved) add(w.id);
  }
  return picked.slice(0, limit);
}

/* ---------------- i+1 story recommender ---------------- */

export interface StoryFit {
  story: Story;
  /** 0..100 estimated % of story vocabulary the learner already knows */
  knownPct: number;
  label: "facile" | "parfait" | "difficile";
  unknownGlossary: { word: string; darija: string; english: string }[];
}

/**
 * Approximation (documented honestly in the UI): a glossary word counts as
 * known when a matching vocabulary entry is mastered (box >= 3) or seen
 * correctly at least twice. Story fit = known glossary share, blended with
 * overall vocabulary coverage so brand-new learners don't get 0% everywhere.
 */
export function storyFit(state: ProgressState, story: Story): StoryFit {
  const byFr = new Map(allWords.map((w) => [normalizeFr(w.fr), w]));
  const unknownGlossary: StoryFit["unknownGlossary"] = [];
  let known = 0;
  for (const g of story.glossary) {
    const word = byFr.get(normalizeFr(g.word));
    const p = word ? state.words[word.id] : undefined;
    const isKnown = !!p && p.seen > 0 && (p.box >= 3 || p.correct >= 2);
    if (isKnown) known++;
    else unknownGlossary.push(g);
  }
  const glossaryPct = story.glossary.length ? (known / story.glossary.length) * 100 : 50;
  const seenWords = Object.values(state.words).filter((w) => w.seen > 0).length;
  const coveragePct = Math.min(100, (seenWords / allWords.length) * 100 * 2);
  const knownPct = Math.round(glossaryPct * 0.7 + coveragePct * 0.3);
  const label = knownPct >= 85 ? "facile" : knownPct >= 55 ? "parfait" : "difficile";
  return { story, knownPct, label, unknownGlossary };
}

export function recommendStories(state: ProgressState): StoryFit[] {
  return stories
    .map((s) => storyFit(state, s))
    .sort((a, b) => {
      const rank = (l: StoryFit["label"]) => (l === "parfait" ? 0 : l === "facile" ? 1 : 2);
      return rank(a.label) - rank(b.label) || b.knownPct - a.knownPct;
    });
}

/* ---------------- study plan generator ---------------- */

export type StudyGoal = "delf" | "travail" | "conversation";

export interface PlanDay {
  dayDarija: string;
  dayEn: string;
  tasks: { darija: string; en: string; minutes: number }[];
}

const PLAN_BLOCKS: Record<StudyGoal, { darija: string; en: string }[]> = {
  delf: [
    { darija: "Révision SRS (kalemat due)", en: "SRS review (due words)" },
    { darija: "Grammaire: lesson jdida + questions", en: "Grammar: new lesson + questions" },
    { darija: "Histoire + questions dyal fahm", en: "Story + comprehension questions" },
    { darija: "Journal: kteb 5 phrases (écriture DELF)", en: "Journal: write 5 sentences (DELF writing)" },
    { darija: "Conjugaison typing (passé/futur)", en: "Conjugation typing (past/future)" },
    { darija: "DELF A1 mock: lecture", en: "DELF A1 mock: reading" },
    { darija: "Calibration + notebook dyal aghlat", en: "Calibration + mistake notebook" },
  ],
  travail: [
    { darija: "Révision SRS (kalemat due)", en: "SRS review (due words)" },
    { darija: "Dialogue: entretien / appel téléphonique", en: "Dialogue: interview / phone call" },
    { darija: "Vocabulaire travail + professions", en: "Work + professions vocabulary" },
    { darija: "Journal: hder 3la khedmtek", en: "Journal: talk about your job" },
    { darija: "Français oral: chunks professionnels", en: "Oral French: professional chunks" },
    { darija: "Histoire: recherche d'emploi / entretien", en: "Story: job search / interview" },
    { darija: "Weak-spot trainer", en: "Weak-spot trainer" },
  ],
  conversation: [
    { darija: "Révision SRS (kalemat due)", en: "SRS review (due words)" },
    { darija: "Dialogue jdida (branching + free-write)", en: "New dialogue (branching + free-write)" },
    { darija: "Français oral: contractions + chunks", en: "Oral French: contractions + chunks" },
    { darija: "Interleaving mix session", en: "Interleaving mix session" },
    { darija: "Journal: nharek b français", en: "Journal: your day in French" },
    { darija: "Histoire m3a Lina + key phrases", en: "Lina story + key phrases" },
    { darija: "Retrieval sprint + error hunt", en: "Retrieval sprint + error hunt" },
  ],
};

const WEEK_DAYS = [
  { darija: "Ltnin", en: "Monday" }, { darija: "Tlat", en: "Tuesday" },
  { darija: "Larba3", en: "Wednesday" }, { darija: "Lkhmis", en: "Thursday" },
  { darija: "Jem3a", en: "Friday" }, { darija: "Sebt", en: "Saturday" },
  { darija: "7ed", en: "Sunday" },
];

/** Weekly plan: each day splits the daily minutes across 2–3 blocks. */
export function generateStudyPlan(minutesPerDay: number, goal: StudyGoal): PlanDay[] {
  const blocks = PLAN_BLOCKS[goal];
  const perDay = minutesPerDay >= 30 ? 3 : 2;
  return WEEK_DAYS.map((day, i) => {
    const tasks = Array.from({ length: perDay }, (_, j) => {
      const block = blocks[(i * perDay + j) % blocks.length];
      return { ...block, minutes: Math.max(5, Math.round(minutesPerDay / perDay)) };
    });
    return { dayDarija: day.darija, dayEn: day.en, tasks };
  });
}
