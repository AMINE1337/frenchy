import { darijaAr } from "./darija-ar";
/**
 * Games hub generators — pure, rng-injectable, no audio anywhere.
 * Every generator reuses existing data (vocab, verb-master, adjectives,
 * oral chunks, decoder) and weights weak/due items higher so games double
 * as spaced review. UI lives in components/Games.tsx.
 */
import { allWords, categoryById } from "../data/content";
import {
  conjugateExtended,
  EXTENDED_TENSE_LABELS,
  type ExtendedTense,
  masterVerbs,
  top30Verbs,
  trioSentences,
  withSubject,
  type MasterVerb,
} from "../data/verb-master";
import { adjectives, type Adjective } from "../data/adjectives";
import { chunks, generateOralQuiz } from "../data/oral";
import { PERSONS, TENSE_LABELS } from "../data/verbs";
import { DECODER_PRACTICE_WORDS, decodeWord } from "./decoder";
import {
  meaningOf,
  normalizeFr,
  pickDistractors,
  shuffle,
  stripArticle,
  type Rng,
} from "./evaluate";
import { pick } from "./i18n";
import type { ProgressState, Skill, WordProgress } from "./storage";
import type { HelpLang, Word } from "./types";
import { atMostLevel, chunkLevel, currentLevel, difficultyFor, levelIndex, oralLevel, wordLevel, type LearnerLevel } from "./level";
import { oralEntries } from "../data/oral";

export type GameId =
  | "memory"
  | "pendu"
  | "anagramme"
  | "vrai-faux"
  | "phrase-builder"
  | "roue"
  | "bingo"
  | "boss";

export interface GameMeta {
  id: GameId;
  emoji: string;
  color: string;
  title: Record<HelpLang, string>;
  how: Record<HelpLang, string>;
}

export const GAMES: GameMeta[] = [
  {
    id: "memory", emoji: "🧠", color: "#7C5CBF",
    title: { darija: "Memory: les paires", english: "Memory Pairs", francais: "Mémoire : les paires" },
    how: {
      darija: "9alleb les cartes w l9a kol kelma m3a lma3na dyalha.",
      english: "Flip the cards and match each French word with its meaning.",
      francais: "Retourne les cartes et trouve chaque mot avec son sens.",
    },
  },
  {
    id: "pendu", emoji: "🎯", color: "#D63A3A",
    title: { darija: "Pendu: sauve lfox", english: "Hangman: save the fox", francais: "Le pendu : sauve le renard" },
    how: {
      darija: "Devine lkelma lettre b lettre. 3ndek 7 vies!",
      english: "Guess the word letter by letter. You have 7 lives!",
      francais: "Devine le mot lettre par lettre. Tu as 7 vies !",
    },
  },
  {
    id: "anagramme", emoji: "🔀", color: "#12809A",
    title: { darija: "Anagramme", english: "Anagram", francais: "Anagramme" },
    how: {
      darija: "Rakkeb les lettres bach tl9a lkelma s7i7a.",
      english: "Tap the letters in order to rebuild the word.",
      francais: "Touche les lettres dans l'ordre pour refaire le mot.",
    },
  },
  {
    id: "vrai-faux", emoji: "⚡", color: "#B45309",
    title: { darija: "Vrai ou Faux", english: "True or False", francais: "Vrai ou faux" },
    how: {
      darija: "60 secondes: gol vrai wla faux, b zerba! Streak = points kter.",
      english: "60 seconds: say true or false, fast! Streaks multiply points.",
      francais: "60 secondes : vrai ou faux, vite ! Les séries donnent plus de points.",
    },
  },
  {
    id: "phrase-builder", emoji: "🏗️", color: "#178A4C",
    title: { darija: "Rakkeb ljomla", english: "Sentence Builder", francais: "Fais la phrase" },
    how: {
      darija: "Ratteb les mots bach tsayyeb jomla s7i7a, 9bel ma ysali lwa9t.",
      english: "Put the word tiles in order to build the sentence, against the clock.",
      francais: "Mets les mots dans l'ordre pour faire la phrase, vite !",
    },
  },
  {
    id: "roue", emoji: "🎡", color: "#C2187A",
    title: { darija: "Roue des verbes", english: "Verb Wheel", francais: "La roue des verbes" },
    how: {
      darija: "Dawwer la roue, w kteb lverbe m3a « je » f ltemps li ja.",
      english: "Spin the wheel, then type the « je » form in the tense it lands on.",
      francais: "Tourne la roue, puis écris le verbe avec « je » au temps indiqué.",
    },
  },
  {
    id: "bingo", emoji: "🃏", color: "#4361EE",
    title: { darija: "Bingo des mots", english: "Word Bingo", francais: "Le bingo des mots" },
    how: {
      darija: "9ra lma3na w 9iss lkelma s7i7a. Kamel ligne bach trba7!",
      english: "Read the meaning and tap the matching word. Complete a line to win!",
      francais: "Lis le sens et touche le bon mot. Fais une ligne pour gagner !",
    },
  },
  {
    id: "boss", emoji: "👑", color: "#D90429",
    title: { darija: "Boss Battle: Lina 🦊", english: "Boss Battle: Lina 🦊", francais: "Boss Battle : Lina 🦊" },
    how: {
      darija: "10 questions. Nta 3ndek 3 9loub ❤️, Lina 3ndha 10 HP. Rba7ha!",
      english: "10 mixed questions. You have 3 hearts ❤️, Lina has 10 HP. Beat her!",
      francais: "10 questions mélangées. Tu as 3 cœurs ❤️, Lina a 10 HP. Gagne !",
    },
  },
];

export const GAME_IDS: GameId[] = GAMES.map((g) => g.id);

/** XP ceiling for one finished game (daily bonus comes on top). */
export const GAME_XP_CAP = 25;
export const DAILY_BONUS_XP = 10;

export function clampXp(xp: number, cap: number = GAME_XP_CAP): number {
  if (!Number.isFinite(xp)) return 0;
  return Math.min(cap, Math.max(0, Math.round(xp)));
}

/** The ⭐ daily game rotates through the hub by calendar date. */
export function dailyGameId(today: string): GameId {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(today);
  let days: number;
  if (m) {
    days = Math.floor(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])) / 86_400_000);
  } else {
    days = [...today].reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  }
  return GAME_IDS[((days % GAME_IDS.length) + GAME_IDS.length) % GAME_IDS.length];
}

export interface GameGenOpts {
  rng?: Rng;
  lang?: HelpLang;
  state?: ProgressState;
  now?: number;
  level?: LearnerLevel;
}
export function gameLevel(opts: GameGenOpts): LearnerLevel {
  return opts.level ?? (opts.state ? currentLevel(opts.state) : "A1");
}
export function bossParams(level: LearnerLevel) {
  const d = difficultyFor(level);
  return { questions: d.bossQuestions, hp: d.bossHp, hearts: 3, seconds: d.gameSeconds, hangmanLives: d.hangmanLives };
}

/* ---------------- weighting: weak / due items come back more ---------------- */

function progressWeight(p: WordProgress | undefined, now: number): number {
  if (!p || p.seen === 0) return 1.2; // new items are welcome too
  if (typeof p.dueAt === "number" && p.dueAt <= now) return 4; // SRS due
  if (p.box <= 1) return 3;
  if (p.box === 2) return 2.4;
  if (p.box === 3) return 1.6;
  if (p.box === 4) return 0.8;
  return 0.5;
}

/** Weighted shuffle (Efraimidis–Spirakis): heavier items tend to come first. */
function weightedOrder<T>(items: T[], weight: (item: T) => number, rng: Rng): T[] {
  return items
    .map((item) => ({ item, key: Math.pow(Math.max(rng(), 1e-9), 1 / Math.max(weight(item), 0.01)) }))
    .sort((a, b) => b.key - a.key)
    .map((x) => x.item);
}

export function gameMeaning(word: Word, lang: HelpLang): string {
  if (lang === "francais") return word.definitionFr || word.english;
  return meaningOf(word, lang);
}

function verbMeaning(verb: MasterVerb, lang: HelpLang): string {
  return lang === "darija" ? darijaAr(verb.darija) : lang === "francais" ? verb.francais : verb.english;
}

function adjectiveMeaning(adj: Adjective, lang: HelpLang): string {
  return lang === "darija" ? darijaAr(adj.darija) : lang === "francais" ? adj.francais : adj.english;
}

export function tenseLabel(tense: ExtendedTense, lang: HelpLang): string {
  if (tense === "conditionnel" || tense === "subjonctif") {
    const l = EXTENDED_TENSE_LABELS[tense];
    return lang === "darija" ? darijaAr(l.darija) : lang === "francais" ? l.fr : l.english;
  }
  const label = TENSE_LABELS[tense];
  return lang === "darija" ? darijaAr(label.darija) : lang === "francais" ? label.fr : label.english;
}
export function gameTenses(opts: GameGenOpts): ExtendedTense[] {
  return difficultyFor(gameLevel(opts)).tenses as ExtendedTense[];
}

/**
 * Pick n words (weak/due first) with distinct French forms AND distinct
 * displayed meanings, so no card/prompt is ever ambiguous.
 */
function pickDistinctWords(
  n: number,
  lang: HelpLang,
  opts: GameGenOpts,
  filter: (w: Word) => boolean = () => true,
): Word[] {
  const rng = opts.rng ?? Math.random;
  const now = opts.now ?? Date.now();
  const pool = allWords.filter((w) => gameMeaning(w, lang).trim().length > 0 && filter(w));
  const lvl = gameLevel(opts); const diff = difficultyFor(lvl);
  const ordered = weightedOrder(pool, (w) => {
    const d = levelIndex(wordLevel(w)) - levelIndex(lvl);
    const len = w.fr.replace(/^(le|la|les|l'|un|une)\s+/i, "").length;
    const lenFit = len >= diff.wordMinLen && len <= diff.wordMaxLen ? 1.6 : 0.7;
    const pw = progressWeight(opts.state?.words[w.id], now);
    return pw * pw * (d === 0 ? 5 : d === -1 ? 1.5 : d < -1 ? 0.8 : 0.15) * lenFit;
  }, rng);
  const seenFr = new Set<string>();
  const seenMeaning = new Set<string>();
  const out: Word[] = [];
  for (const w of ordered) {
    const fr = normalizeFr(w.fr);
    const meaning = normalizeFr(lang === "darija" ? w.darija : gameMeaning(w, lang));
    if (seenFr.has(fr) || seenMeaning.has(meaning)) continue;
    seenFr.add(fr);
    seenMeaning.add(meaning);
    out.push(w);
    if (out.length >= n) break;
  }
  return out;
}

const top30Ids = new Set(top30Verbs.map((v) => v.id));

function pickVerbs(n: number, opts: GameGenOpts, filter: (v: MasterVerb) => boolean = () => true): MasterVerb[] {
  const rng = opts.rng ?? Math.random;
  const now = opts.now ?? Date.now();
  const pool = masterVerbs.filter(filter);
  return weightedOrder(
    pool,
    (v) => progressWeight(opts.state?.verbProgress?.[v.id], now) * (top30Ids.has(v.id) ? 1.6 : 1),
    rng,
  ).slice(0, n);
}

function pickAdjectives(
  n: number,
  opts: GameGenOpts,
  filter: (a: Adjective) => boolean = () => true,
): Adjective[] {
  const rng = opts.rng ?? Math.random;
  const now = opts.now ?? Date.now();
  return weightedOrder(
    adjectives.filter(filter),
    (a) => progressWeight(opts.state?.adjectiveProgress?.[a.id], now),
    rng,
  ).slice(0, n);
}

function pickOne<T>(items: T[], rng: Rng): T {
  return items[Math.floor(rng() * items.length)];
}

/* ---------------- 1. Memory Pairs ---------------- */

export interface MemoryCard {
  id: string;
  wordId: string;
  kind: "fr" | "meaning";
  text: string;
}

export interface MemoryGame {
  words: Word[];
  cards: MemoryCard[]; // 12 cards, shuffled, 6 pairs
}

export function genMemory(opts: GameGenOpts = {}): MemoryGame {
  const lang = opts.lang ?? "darija";
  const rng = opts.rng ?? Math.random;
  const words = pickDistinctWords(6, lang, opts);
  const cards = shuffle(
    words.flatMap((w): MemoryCard[] => [
      { id: `${w.id}:fr`, wordId: w.id, kind: "fr", text: w.fr },
      { id: `${w.id}:meaning`, wordId: w.id, kind: "meaning", text: gameMeaning(w, lang) },
    ]),
    rng,
  );
  return { words, cards };
}

export function memoryScore(moves: number, seconds: number): number {
  const raw = 130 - Math.max(0, moves - 6) * 9 - Math.floor(Math.max(0, seconds) / 4);
  return Math.min(120, Math.max(10, raw));
}

export function memoryXp(moves: number, seconds: number): number {
  return clampXp(Math.max(6, Math.round(memoryScore(moves, seconds) / 6)), 20);
}

/* ---------------- 2. Pendu (hangman) ---------------- */

export const HANGMAN_LIVES = 7;
/** Keyboard: A–Z plus the accent row. Answers only use these letters. */
export const HANGMAN_KEYS: string[] = [
  ..."abcdefghijklmnopqrstuvwxyz",
  ..."éèêàçùîô",
];

const HANGMAN_LETTERS = new Set(HANGMAN_KEYS);

export interface HangmanGame {
  word: Word;
  /** lowercase single token to guess, article stripped */
  answer: string;
  clue: string;
  categoryId: string;
  categoryTitle: string;
  categoryEmoji: string;
}

export function hangmanAnswerOf(word: Word): string {
  return stripArticle(word.fr).toLowerCase();
}

function isHangmanWord(w: Word, lang: HelpLang): boolean {
  const answer = hangmanAnswerOf(w);
  if (answer.length < 3 || answer.length > 10) return false;
  if (![...answer].every((ch) => HANGMAN_LETTERS.has(ch))) return false;
  // the clue must not give the word away (cognates, definitions quoting it…)
  if (normalizeFr(lang === "darija" ? w.darija : gameMeaning(w, lang)).includes(normalizeFr(answer))) return false;
  return true;
}

export function genHangman(opts: GameGenOpts = {}): HangmanGame {
  const lang = opts.lang ?? "darija";
  const [word] = pickDistinctWords(1, lang, opts, (w) => isHangmanWord(w, lang));
  const cat = categoryById.get(word.categoryId);
  return {
    word,
    answer: hangmanAnswerOf(word),
    clue: gameMeaning(word, lang),
    categoryId: word.categoryId,
    categoryTitle: cat ? (lang === "darija" ? darijaAr(cat.titleDarija) : lang === "francais" ? cat.titleFr : cat.titleEn) : word.categoryId,
    categoryEmoji: cat?.emoji ?? "📚",
  };
}

export function hangmanScore(won: boolean, livesLeft: number, correctLetters: number): number {
  return won ? 50 + Math.max(0, livesLeft) * 10 : Math.max(0, correctLetters) * 5;
}

/* ---------------- 3. Anagramme ---------------- */

export interface AnagramRound {
  id: string;
  kind: "word" | "verb";
  /** lowercase answer, single token */
  answer: string;
  /** shuffled letters — a permutation of the answer, never already solved */
  letters: string[];
  hint: string;
  word?: Word;
  verbId?: string;
  tense?: ExtendedTense;
}

const SINGLE_TOKEN = /^[a-zàâäéèêëîïôöùûüçœæ]+$/;

function scramble(answer: string, rng: Rng): string[] {
  const letters = [...answer];
  for (let i = 0; i < 16; i++) {
    const shuffled = shuffle(letters, rng);
    if (shuffled.join("") !== answer) return shuffled;
  }
  // all-same-letter edge (shouldn't happen with real words): rotate once
  return [...letters.slice(1), letters[0]];
}

export function genAnagram(opts: GameGenOpts = {}): AnagramRound {
  const lang = opts.lang ?? "darija";
  const rng = opts.rng ?? Math.random;
  if (rng() < 0.5) {
    const verb = pickVerbs(1, opts, (v) =>
      gameTenses(opts).some((t) => {
        const form = conjugateExtended(v, t)[0].toLowerCase();
        return form.length >= 3 && form.length <= 10 && SINGLE_TOKEN.test(form);
      }),
    )[0];
    const tenses = gameTenses(opts).filter((t) => {
      const form = conjugateExtended(verb, t)[0].toLowerCase();
      return form.length >= 3 && form.length <= 10 && SINGLE_TOKEN.test(form);
    });
    const tense = pickOne(tenses, rng);
    const answer = conjugateExtended(verb, tense)[0].toLowerCase();
    return {
      id: `verb:${verb.id}:${tense}`,
      kind: "verb",
      answer,
      letters: scramble(answer, rng),
      hint: `${verb.infinitive} (${tenseLabel(tense, lang)}) — je ___ · ${verbMeaning(verb, lang)}`,
      verbId: verb.id,
      tense,
    };
  }
  const [word] = pickDistinctWords(1, lang, opts, (w) => {
    const core = hangmanAnswerOf(w);
    return core.length >= 4 && core.length <= 9 && SINGLE_TOKEN.test(core);
  });
  const answer = hangmanAnswerOf(word);
  return {
    id: `word:${word.id}`,
    kind: "word",
    answer,
    letters: scramble(answer, rng),
    hint: gameMeaning(word, lang),
    word,
  };
}

export function genAnagramSet(count = 5, opts: GameGenOpts = {}): AnagramRound[] {
  const rng = opts.rng ?? Math.random;
  const rounds: AnagramRound[] = [];
  const seen = new Set<string>();
  let guard = 0;
  while (rounds.length < count && guard < count * 30) {
    guard++;
    const round = genAnagram({ ...opts, rng });
    if (seen.has(round.answer)) continue;
    seen.add(round.answer);
    rounds.push(round);
  }
  return rounds;
}

/* ---------------- 4. Vrai ou Faux ---------------- */

export interface VraiFauxStatement {
  id: string;
  kind: "translation" | "adjective" | "verb";
  text: string;
  isTrue: boolean;
  /** what the statement claims / the correct value (isTrue ⇔ shown = correct) */
  shown: string;
  correct: string;
  /** full correct version, shown after answering */
  correction: string;
  skill: Skill;
  word?: Word;
  verbId?: string;
  adjectiveId?: string;
}

/** Adjectives whose example phrase contains the gender-correct form as a token. */
function adjectiveExampleToken(adj: Adjective): { form: string; wrongForm: string; tokens: string[]; index: number } | null {
  const form = adj.nounExample.gender === "f" ? adj.fem : adj.masc;
  const wrongForm = adj.nounExample.gender === "f" ? adj.masc : adj.fem;
  if (normalizeFr(form) === normalizeFr(wrongForm)) return null;
  const tokens = adj.example.split(/\s+/);
  const index = tokens.findIndex((tok) => tok.replace(/[.,!?;:]+$/, "").toLowerCase() === form.toLowerCase());
  if (index === -1) return null;
  return { form, wrongForm, tokens, index };
}

function replaceToken(tokens: string[], index: number, replacement: string): string {
  const copy = [...tokens];
  const suffix = /[.,!?;:]+$/.exec(copy[index])?.[0] ?? "";
  copy[index] = replacement + suffix;
  return copy.join(" ");
}



function genVraiFauxOne(kind: VraiFauxStatement["kind"], opts: GameGenOpts, seq: number): VraiFauxStatement {
  const lang = opts.lang ?? "darija";
  const rng = opts.rng ?? Math.random;
  const isTrue = rng() < 0.5;

  if (kind === "translation") {
    const [word, other] = pickDistinctWords(2, lang, opts);
    const correct = gameMeaning(word, lang);
    const shown = isTrue ? correct : gameMeaning(other, lang);
    return {
      id: `vf-translation-${seq}-${word.id}`,
      kind,
      text: lang === "francais" ? `« ${word.fr} » veut dire : ${shown}` : `« ${word.fr} » = ${shown}`,
      isTrue,
      shown,
      correct,
      correction: `« ${word.fr} » = ${correct}`,
      skill: "vocabulaire",
      word,
    };
  }

  if (kind === "adjective") {
    const adj = pickAdjectives(1, opts, (a) => adjectiveExampleToken(a) !== null)[0];
    const info = adjectiveExampleToken(adj)!;
    const shownPhrase = isTrue ? adj.example : replaceToken(info.tokens, info.index, info.wrongForm);
    return {
      id: `vf-adjective-${seq}-${adj.id}`,
      kind,
      text: shownPhrase,
      isTrue,
      shown: shownPhrase,
      correct: adj.example,
      correction: `${adj.example} (${adjectiveMeaning(adj, lang)})`,
      skill: "grammaire",
      adjectiveId: adj.id,
    };
  }

  const verb = pickVerbs(1, opts)[0];
  const tense = pickOne(gameTenses(opts), rng);
  const person = Math.floor(rng() * 6);
  const forms = conjugateExtended(verb, tense);
  const correctForm = forms[person];
  const wrongCandidates = [
    ...forms.filter((_, i) => i !== person),
    ...gameTenses(opts).filter((t) => t !== tense).map((t) => conjugateExtended(verb, t)[person]),
  ].filter((f) => normalizeFr(f) !== normalizeFr(correctForm));
  const shownForm = isTrue ? correctForm : pickOne(wrongCandidates, rng);
  return {
    id: `vf-verb-${seq}-${verb.id}`,
    kind,
    text: `${verb.infinitive} (${tenseLabel(tense, lang)}) : ${withSubject(person, shownForm)}`,
    isTrue,
    shown: shownForm,
    correct: correctForm,
    correction: `${verb.infinitive} (${tenseLabel(tense, lang)}) : ${withSubject(person, correctForm)}`,
    skill: "grammaire",
    verbId: verb.id,
  };
}

export function genVraiFaux(count = 40, opts: GameGenOpts = {}): VraiFauxStatement[] {
  const rng = opts.rng ?? Math.random;
  const kinds: VraiFauxStatement["kind"][] = ["translation", "adjective", "verb"];
  const statements: VraiFauxStatement[] = [];
  const seenText = new Set<string>();
  let guard = 0;
  while (statements.length < count && guard < count * 20) {
    guard++;
    const kind = kinds[statements.length % kinds.length];
    const stmt = genVraiFauxOne(kind, { ...opts, rng }, statements.length);
    if (seenText.has(stmt.text)) continue;
    seenText.add(stmt.text);
    statements.push(stmt);
  }
  return statements;
}

/** Streak multiplier: every 3-streak adds ×1, capped at ×4. */
export function vraiFauxMultiplier(streak: number): number {
  return Math.min(4, 1 + Math.floor(Math.max(0, streak) / 3));
}

/* ---------------- 5. Phrase Builder ---------------- */

export interface BuilderRound {
  id: string;
  sentence: string;
  answerTokens: string[];
  tiles: string[]; // shuffled answerTokens
  hint: string;
  source: "chunk" | "verb";
  verbId?: string;
}

function sentenceTokens(sentence: string): string[] {
  return sentence.replace(/[.!?…]+$/, "").trim().split(/\s+/).filter(Boolean);
}

function shuffledTiles(tokens: string[], rng: Rng): string[] {
  for (let i = 0; i < 16; i++) {
    const tiles = shuffle(tokens, rng);
    if (tiles.join(" ") !== tokens.join(" ")) return tiles;
  }
  return [...tokens.slice(1), tokens[0]];
}

export function genPhraseBuilder(count = 5, opts: GameGenOpts = {}): BuilderRound[] {
  const lang = opts.lang ?? "darija";
  const rng = opts.rng ?? Math.random;
  const rounds: BuilderRound[] = [];
  const seen = new Set<string>();
  const sources = shuffle(
    Array.from({ length: count }, (_, i): "chunk" | "verb" => (i % 2 === 0 ? "chunk" : "verb")),
    rng,
  );
  let guard = 0;
  while (rounds.length < count && guard < count * 40) {
    guard++;
    const source = sources[rounds.length] ?? "chunk";
    if (source === "chunk") {
      const lvl = gameLevel(opts);
      const maxTok = lvl === "A1" ? 6 : lvl === "A2" ? 8 : lvl === "B1" ? 10 : 12;
      const poolAll = chunks.filter((c) => {
        const tokens = sentenceTokens(c.fr);
        return tokens.length >= 3 && tokens.length <= maxTok && !/[…/()]/.test(c.fr);
      });
      const poolLvl = poolAll.filter((c) => atMostLevel(chunkLevel(c), lvl));
      const pool = poolLvl.length >= 8 ? poolLvl : poolAll;
      const chunk = pickOne(pool, rng);
      if (seen.has(chunk.id)) continue;
      seen.add(chunk.id);
      const answerTokens = sentenceTokens(chunk.fr);
      rounds.push({
        id: `chunk:${chunk.id}`,
        sentence: answerTokens.join(" "),
        answerTokens,
        tiles: shuffledTiles(answerTokens, rng),
        hint: lang === "darija" ? darijaAr(chunk.darija) : lang === "francais" ? chunk.francais : chunk.english,
        source,
      });
    } else {
      const verb = pickVerbs(1, opts, (v) => v.complement.length > 0)[0];
      const trio = trioSentences(verb, rng() < 0.5 ? 0 : 1);
      const row = pickOne(trio, rng);
      const id = `verb:${verb.id}:${row.tense}`;
      if (seen.has(id)) continue;
      const answerTokens = sentenceTokens(row.sentence);
      if (answerTokens.length < 3 || answerTokens.length > 9) continue;
      seen.add(id);
      rounds.push({
        id,
        sentence: answerTokens.join(" "),
        answerTokens,
        tiles: shuffledTiles(answerTokens, rng),
        hint: `${verb.infinitive} — ${verbMeaning(verb, lang)}`,
        source,
        verbId: verb.id,
      });
    }
  }
  return rounds;
}

/* ---------------- 6. Roue des verbes ---------------- */

export interface WheelRound {
  verb: MasterVerb;
  tense: ExtendedTense;
  /** je form, without subject (reflexive pronoun included) */
  form: string;
  /** full « je … » / « j'… » version */
  subjectForm: string;
}

export function genWheel(count = 5, opts: GameGenOpts = {}): WheelRound[] {
  const rng = opts.rng ?? Math.random;
  return pickVerbs(count, opts).map((verb) => {
    const tense = pickOne(gameTenses(opts), rng);
    const form = conjugateExtended(verb, tense)[0];
    return { verb, tense, form, subjectForm: withSubject(0, form) };
  });
}

/** Accent-tolerant check; « je »/« j' » prefix is optional. */
export function checkWheelAnswer(input: string, round: WheelRound): boolean {
  const got = normalizeFr(input).replace(/^je /, "").replace(/^j'/, "");
  return got.length > 0 && got === normalizeFr(round.form);
}

/* ---------------- 7. Bingo des mots ---------------- */

export interface BingoGame {
  words: Word[]; // 9 cells, row-major 3×3
  prompts: Word[]; // prompt order — every cell word exactly once
}

export function genBingo(opts: GameGenOpts = {}): BingoGame {
  const lang = opts.lang ?? "darija";
  const rng = opts.rng ?? Math.random;
  const words = pickDistinctWords(9, lang, opts);
  return { words, prompts: shuffle(words, rng) };
}

export const BINGO_LINES: number[][] = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
  [0, 4, 8], [2, 4, 6], // diagonals
];

export function bingoLinesComplete(marked: ReadonlySet<number> | number[]): number[] {
  const set = marked instanceof Set ? marked : new Set(marked);
  return BINGO_LINES.map((line, i) => (line.every((cell) => set.has(cell)) ? i : -1)).filter((i) => i >= 0);
}

export function bingoScore(hits: number, mistakes: number, hasLine: boolean, fullCard: boolean): number {
  return Math.max(0, hits * 10 + (hasLine ? 30 : 0) + (fullCard ? 50 : 0) - mistakes * 5);
}

/* ---------------- 8. Boss Battle ---------------- */

export type BossKind = "vocab" | "verb" | "adjective" | "oral" | "reading";

export interface BossQuestion {
  id: string;
  kind: BossKind;
  prompt: string;
  options: string[]; // 4, unique, contains answer
  answer: string;
  explanation: string;
  skill: Skill;
  word?: Word;
  verbId?: string;
  adjectiveId?: string;
}

function bossVocab(opts: GameGenOpts, usedWordIds: Set<string>, seq: number): BossQuestion {
  const lang = opts.lang ?? "darija";
  const rng = opts.rng ?? Math.random;
  const [word] = pickDistinctWords(1, lang, opts, (w) => !usedWordIds.has(w.id));
  usedWordIds.add(word.id);
  const frToMeaning = seq % 2 === 0;
  const display = frToMeaning ? (w: Word) => gameMeaning(w, lang) : (w: Word) => w.fr;
  const distractors = pickDistractors(allWords, word, 3, display, rng);
  const answer = display(word);
  return {
    id: `boss-vocab-${word.id}`,
    kind: "vocab",
    prompt: frToMeaning
      ? pick(lang, `Chno kat3ni « ${word.fr} » ?`, `What does « ${word.fr} » mean?`, `Que veut dire « ${word.fr} » ?`)
      : pick(lang, `Kifach katgol « ${gameMeaning(word, lang)} » b lfrançais ?`, `How do you say « ${gameMeaning(word, lang)} » in French?`, `Comment dit-on « ${gameMeaning(word, lang)} » en français ?`),
    options: shuffle([answer, ...distractors.map(display)], rng),
    answer,
    explanation: `« ${word.fr} » = ${gameMeaning(word, lang)} · ${word.exampleFr}`,
    skill: "vocabulaire",
    word,
  };
}

function bossVerb(opts: GameGenOpts, usedVerbIds: Set<string>): BossQuestion {
  const lang = opts.lang ?? "darija";
  const rng = opts.rng ?? Math.random;
  const verb = pickVerbs(1, opts, (v) => !usedVerbIds.has(v.id))[0];
  usedVerbIds.add(verb.id);
  const tense = pickOne(gameTenses(opts), rng);
  const person = Math.floor(rng() * 6);
  const forms = conjugateExtended(verb, tense);
  const answer = forms[person];
  const candidates = shuffle(
    [
      ...forms.filter((_, i) => i !== person),
      ...gameTenses(opts).filter((t) => t !== tense).map((t) => conjugateExtended(verb, t)[person]),
    ].filter((f) => normalizeFr(f) !== normalizeFr(answer)),
    rng,
  );
  const distractors: string[] = [];
  for (const f of candidates) {
    if (distractors.some((d) => normalizeFr(d) === normalizeFr(f))) continue;
    distractors.push(f);
    if (distractors.length === 3) break;
  }
  return {
    id: `boss-verb-${verb.id}-${tense}-${person}`,
    kind: "verb",
    prompt: `${verb.infinitive} — ${PERSONS[person]} (${tenseLabel(tense, lang)}) = ?`,
    options: shuffle([answer, ...distractors], rng),
    answer,
    explanation: `${withSubject(person, answer)} · ${verb.infinitive} = ${verbMeaning(verb, lang)}`,
    skill: "grammaire",
    verbId: verb.id,
  };
}

function bossAdjective(opts: GameGenOpts, usedAdjIds: Set<string>): BossQuestion | null {
  const lang = opts.lang ?? "darija";
  const rng = opts.rng ?? Math.random;
  const pool = pickAdjectives(8, opts, (a) => {
    if (usedAdjIds.has(a.id) || !adjectiveExampleToken(a)) return false;
    const forms = [a.masc, a.fem, a.mascPlural, a.femPlural].map(normalizeFr);
    return new Set(forms).size === 4;
  });
  const adj = pool[0];
  if (!adj) return null;
  usedAdjIds.add(adj.id);
  const info = adjectiveExampleToken(adj)!;
  return {
    id: `boss-adjective-${adj.id}`,
    kind: "adjective",
    prompt: replaceToken(info.tokens, info.index, "___"),
    options: shuffle([adj.masc, adj.fem, adj.mascPlural, adj.femPlural], rng),
    answer: info.form,
    explanation: `${adj.example} · ${adj.masc}/${adj.fem} = ${adjectiveMeaning(adj, lang)}`,
    skill: "grammaire",
    adjectiveId: adj.id,
  };
}

function bossOral(opts: GameGenOpts, usedPrompts: Set<string>): BossQuestion | null {
  const lang = opts.lang ?? "darija";
  const rng = opts.rng ?? Math.random;
  for (let i = 0; i < 12; i++) {
    const [q] = generateOralQuiz(1, rng, oralEntries.filter((e) => difficultyFor(gameLevel(opts)).oralSections.includes(e.section) && atMostLevel(oralLevel(e), gameLevel(opts))));
    if (!q || usedPrompts.has(q.prompt)) continue;
    usedPrompts.add(q.prompt);
    return {
      id: `boss-oral-${q.promptKind}-${normalizeFr(q.prompt).replace(/\s+/g, "-")}`,
      kind: "oral",
      prompt:
        q.promptKind === "oral"
          ? pick(lang, `F l'écrit, kifach katkteb « ${q.prompt} » ?`, `In writing, how do you write « ${q.prompt} »?`, `À l'écrit, comment écrire « ${q.prompt} » ?`)
          : pick(lang, `F l'oral, kifach katgol « ${q.prompt} » ?`, `When speaking fast, how do you say « ${q.prompt} »?`, `À l'oral, comment dit-on « ${q.prompt} » ?`),
      options: q.options,
      answer: q.answer,
      explanation:
        lang === "darija" ? darijaAr(q.explanationDarija) : lang === "francais" ? `« ${q.prompt} » → « ${q.answer} »` : q.explanationEn,
      skill: "oral",
    };
  }
  return null;
}

function bossReading(opts: GameGenOpts, usedWords: Set<string>): BossQuestion | null {
  const lang = opts.lang ?? "darija";
  const rng = opts.rng ?? Math.random;
  const pool = shuffle(DECODER_PRACTICE_WORDS.filter((w) => !usedWords.has(w)), rng);
  for (const word of pool.slice(0, 8)) {
    const decoded = decodeWord(word);
    if (!decoded.ipa) continue;
    const answer = `/${decoded.ipa}/`;
    const distractors: string[] = [];
    for (const other of shuffle(DECODER_PRACTICE_WORDS, rng)) {
      if (other === word) continue;
      const ipa = `/${decodeWord(other).ipa}/`;
      if (normalizeFr(ipa) === normalizeFr(answer)) continue;
      if (distractors.some((d) => normalizeFr(d) === normalizeFr(ipa))) continue;
      distractors.push(ipa);
      if (distractors.length === 3) break;
    }
    if (distractors.length < 3) continue;
    usedWords.add(word);
    return {
      id: `boss-reading-${word}`,
      kind: "reading",
      prompt: pick(lang, `Kifach kat9ra « ${word} » ?`, `How do you read « ${word} »?`, `Comment se lit « ${word} » ?`),
      options: shuffle([answer, ...distractors], rng),
      answer,
      explanation: `${word} = ${decoded.syllables.join(" · ")} → ${answer}`,
      skill: "lecture",
    };
  }
  return null;
}

export const BOSS_QUESTIONS = 10;
export const BOSS_HP = 10;
export const BOSS_HEARTS = 3;

/** Mixed questions scaled by level: A1 8 · A2 10 · B1 12 · B2 15. */
export function genBoss(opts: GameGenOpts = {}): BossQuestion[] {
  const rng = opts.rng ?? Math.random;
  const kinds: BossKind[] = ["vocab", "verb", "adjective", "oral", "reading"];
  const total = bossParams(gameLevel(opts)).questions;
  const bag: BossKind[] = Array.from({ length: total }, (_, i) => kinds[i % kinds.length]);
  let order = shuffle(bag, rng);
  for (let i = 0; i < 24 && order.some((k, idx) => idx > 0 && order[idx - 1] === k); i++) {
    order = shuffle(bag, rng);
  }
  const usedWordIds = new Set<string>();
  const usedVerbIds = new Set<string>();
  const usedAdjIds = new Set<string>();
  const usedOralPrompts = new Set<string>();
  const usedReadingWords = new Set<string>();
  const questions: BossQuestion[] = [];
  order.forEach((kind, seq) => {
    let q: BossQuestion | null = null;
    if (kind === "vocab") q = bossVocab({ ...opts, rng }, usedWordIds, seq);
    else if (kind === "verb") q = bossVerb({ ...opts, rng }, usedVerbIds);
    else if (kind === "adjective") q = bossAdjective({ ...opts, rng }, usedAdjIds);
    else if (kind === "oral") q = bossOral({ ...opts, rng }, usedOralPrompts);
    else q = bossReading({ ...opts, rng }, usedReadingWords);
    // never ship a broken question: fall back to vocab
    if (!q || q.options.length !== 4 || !q.options.includes(q.answer)) {
      q = bossVocab({ ...opts, rng }, usedWordIds, seq + 1);
    }
    questions.push(q);
  });
  return questions;
}
