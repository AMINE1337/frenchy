import { darijaAr } from "./darija-ar";
import { adjectives, adjectiveById } from "../data/adjectives";
import { allWords } from "../data/content";
import { dialogues } from "../data/dialogues";
import { chunks, oralEntries } from "../data/oral";
import { decodedWords, trickyWords } from "../data/reading";
import { stories } from "../data/stories";
import { seasons } from "../data/seasons";
import { loanwords } from "../data/darija-loanwords";
import { conjugateExtended, masterVerbs, TOP30_VERB_IDS, trioSentences, withSubject, type ExtendedTense } from "../data/verb-master";
import { chapterLevel, chunkLevel, currentLevel, dialogueLevel, difficultyFor, levelIndex, oralLevel, wordLevel, type LearnerLevel } from "./level";
import type { ProgressState, Skill, WordProgress } from "./storage";
import {
  ANA_GRADIENT,
  EPISODE_GRADIENT,
  anaPoolItems,
  buildStoryStream,
  type AnaFeedCard,
  type EpisodeFeedCard,
} from "./scroll-story";

export type { AnaFeedCard, EpisodeFeedCard };
import type { HelpLang } from "./types";

/**
 * Scroll feed generator — pure logic (rng injectable for tests).
 *
 * Cards are generated from existing app data, interleaved so no two cards
 * of the same type sit next to each other (in "Kolchi" mode), with a
 * micro-quiz every 5 cards. Due/weak SRS items and favorites are weighted
 * to resurface more often. No audio anywhere: cards are read aloud by Adam.
 */

export type FeedFilter = "all" | "story" | "ana" | "verbs" | "adjectives" | "conversations" | "oral" | "reading" | "words";
export type FeedCardKind = "verb" | "adjective" | "conversation" | "oral" | "word" | "reading" | "story" | "quiz" | "darija" | "ana" | "episode";

export const FEED_FILTERS: { id: FeedFilter; emoji: string; darija: string; english: string; francais: string }[] = [
  { id: "all", emoji: "✨", darija: "Kolchi", english: "All", francais: "Tout" },
  { id: "story", emoji: "📖", darija: "Histoires", english: "Stories", francais: "Histoires" },
  { id: "ana", emoji: "🗣️", darija: "Ana kandwi", english: "I speak", francais: "C'est moi qui parle" },
  { id: "verbs", emoji: "🏃", darija: "Af3al", english: "Verbs", francais: "Verbes" },
  { id: "adjectives", emoji: "🎨", darija: "Sifat", english: "Adjectives", francais: "Adjectifs" },
  { id: "conversations", emoji: "💬", darija: "Mohadatat", english: "Conversations", francais: "Conversations" },
  { id: "oral", emoji: "🗣️", darija: "Oral", english: "Spoken", francais: "Oral" },
  { id: "reading", emoji: "📖", darija: "9raya", english: "Reading", francais: "Lecture" },
  { id: "words", emoji: "📚", darija: "Kalemat", english: "Words", francais: "Mots" },
];

export const CARD_GRADIENTS: Record<FeedCardKind, [string, string]> = {
  verb: ["#C62F3B", "#C75B12"],
  adjective: ["#7C5CBF", "#C2187A"],
  conversation: ["#118AB2", "#12809A"],
  oral: ["#047857", "#178A4C"],
  word: ["#4361EE", "#7C5CBF"],
  reading: ["#0F766E", "#047857"],
  story: ["#8338EC", "#C2185B"],
  quiz: ["#9A7200", "#C75B12"],
  darija: ["#9A3412", "#C1272D"],
  ana: ANA_GRADIENT,
  episode: EPISODE_GRADIENT,
};

export const CARD_EMOJI: Record<FeedCardKind, string> = {
  verb: "🏃",
  adjective: "🎨",
  conversation: "💬",
  oral: "🗣️",
  word: "📚",
  reading: "📖",
  story: "🦊",
  quiz: "🎯",
  darija: "🇲🇦",
  ana: "🗣️",
  episode: "📖",
};

interface FeedCardBase {
  /** Stable id: `${kind}:${itemId}` — likes/saves/exclusions key on this. */
  id: string;
  kind: FeedCardKind;
  itemId: string;
  emoji: string;
  gradient: [string, string];
  shareText: string;
}

export interface VerbFeedCard extends FeedCardBase { kind: "verb" }
export interface AdjectiveFeedCard extends FeedCardBase {
  kind: "adjective";
  /** Accord choice: phrase with ___ + options, answer is the correct form. */
  prompt: string;
  options: string[];
  answer: string;
}
export interface ConversationFeedCard extends FeedCardBase {
  kind: "conversation";
  source: "dialogue" | "chunk";
  dialogueId?: string;
  turnIndex?: number;
  npcSpeaker?: string;
  npcLine?: string;
  promptDarija: string;
  promptEn: string;
  options: string[];
  answer: string;
  whyDarija: string;
  whyEn: string;
}
export interface OralFeedCard extends FeedCardBase { kind: "oral" }
export interface DarijaFeedCard extends FeedCardBase { kind: "darija" }
export interface WordFeedCard extends FeedCardBase { kind: "word" }
export interface ReadingFeedCard extends FeedCardBase {
  kind: "reading";
  source: "tricky" | "decoded";
}
export interface StoryFeedCard extends FeedCardBase {
  kind: "story";
  storyId: string;
  questionIndex: number;
}
export interface QuizFeedCard extends FeedCardBase {
  kind: "quiz";
  quizKind: "verb" | "adjective" | "word" | "oral";
  prompt: string;
  subDarija: string;
  subEn: string;
  subFr: string;
  options: string[];
  answer: string;
  whyDarija: string;
  whyEn: string;
  whyFr: string;
  skill: Skill;
  /** SRS target to update on answer, when the quiz is about a tracked item. */
  target?: { type: "verb" | "adjective" | "word"; id: string };
}

export type FeedCard =
  | AnaFeedCard
  | EpisodeFeedCard
  | VerbFeedCard
  | AdjectiveFeedCard
  | ConversationFeedCard
  | OralFeedCard
  | WordFeedCard
  | ReadingFeedCard
  | StoryFeedCard
  | QuizFeedCard
  | DarijaFeedCard;

type Rng = () => number;

function shuffle<T>(arr: T[], rng: Rng): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pick<T>(arr: T[], rng: Rng): T {
  return arr[Math.floor(rng() * arr.length)];
}

/**
 * Resurfacing weight for an SRS-tracked item: due and weak items come back
 * often, favorites resurface, mastered items rest.
 */
export function itemWeight(progress: WordProgress | undefined, favorite = false, now: number = Date.now()): number {
  let weight = 1;
  if (!progress || progress.seen === 0) weight += 0.6; // new items get discovered
  else {
    if (typeof progress.dueAt === "number" && progress.dueAt <= now) weight += 14; // due now: resurface hard
    if (progress.box <= 1) weight += 9; // weak
    else if (progress.box === 2) weight += 4;
    else if (progress.box >= 4) weight *= 0.3; // mastered: rest
    if (progress.wrong > progress.correct) weight += 3;
  }
  if (favorite) weight += 2.5;
  return Math.max(0.1, weight);
}

interface PoolItem {
  itemId: string;
  weight: number;
  make: () => FeedCard;
}

function base(kind: FeedCardKind, itemId: string, shareText: string): FeedCardBase {
  return {
    id: `${kind}:${itemId}`,
    kind,
    itemId,
    emoji: CARD_EMOJI[kind],
    gradient: CARD_GRADIENTS[kind],
    shareText,
  };
}

/** Level fit: same band resurfaces hard, below rests a bit, above is rare discovery. */
export function levelBoost(item: LearnerLevel, current: LearnerLevel): number {
  const d = levelIndex(item) - levelIndex(current);
  return d === 0 ? 6 : d === -1 ? 1.5 : d < -1 ? 0.5 : d === 1 ? -0.8 : -1;
}
function savedBoost(state: ProgressState, cardId: string): number {
  let boost = 0;
  if ((state.scrollSaved ?? []).includes(cardId)) boost += 2.5;
  if ((state.scrollLiked ?? []).includes(cardId)) boost += 1.5;
  return boost;
}

function verbPool(state: ProgressState, now: number): PoolItem[] {
  const top30 = new Set<string>(TOP30_VERB_IDS as unknown as string[]);
  return masterVerbs.map((verb) => {
    const trio = trioSentences(verb, 0).map((t) => t.sentence).join(" ");
    return {
      itemId: verb.id,
      weight:
        itemWeight(state.verbProgress?.[verb.id], false, now) +
        (top30.has(verb.id) ? 1.5 : 0) +
        savedBoost(state, `verb:${verb.id}`),
      make: (): FeedCard => ({ ...base("verb", verb.id, `🏃 ${verb.infinitive} — ${trio}`), kind: "verb" }),
    };
  });
}

function adjectiveOptions(adjId: string, rng: Rng): { prompt: string; options: string[]; answer: string } {
  const adj = adjectiveById[adjId];
  const gender = adj.nounExample.gender;
  const answer = gender === "f" ? adj.fem : adj.masc;
  const article = gender === "f" ? "une" : "un";
  const noun = adj.nounExample.noun;
  // Prompt follows the adjective's real placement so the phrase stays natural.
  const prompt =
    adj.placement === "avant" ? `${article} ___ ${noun}` : `${article} ${noun} ___`;
  const forms = [adj.masc, adj.fem, adj.mascPlural, adj.femPlural, adj.mascBeforeVowel ?? ""].filter(Boolean);
  const distractors = shuffle([...new Set(forms)].filter((f) => f !== answer), rng).slice(0, 2);
  // Fallback distractors from other adjectives if this one has <3 distinct forms.
  while (distractors.length < 2) {
    const other = pick(adjectives, rng);
    const form = gender === "f" ? other.fem : other.masc;
    if (form !== answer && !distractors.includes(form)) distractors.push(form);
  }
  return { prompt, options: shuffle([answer, ...distractors], rng), answer };
}

function adjectivePool(state: ProgressState, now: number, rng: Rng): PoolItem[] {
  return adjectives.map((adj) => ({
    itemId: adj.id,
    weight: itemWeight(state.adjectiveProgress?.[adj.id], false, now) + savedBoost(state, `adjective:${adj.id}`),
    make: (): FeedCard => ({
      ...base("adjective", adj.id, `🎨 ${adj.masc} / ${adj.fem} — ${adj.example}`),
      kind: "adjective",
      ...adjectiveOptions(adj.id, rng),
    }),
  }));
}

function conversationPool(state: ProgressState, rng: Rng): PoolItem[] {
  const items: PoolItem[] = [];
  for (const dialogue of dialogues) {
    const done = state.dialogues[dialogue.id]?.done;
    dialogue.turns.forEach((turn, turnIndex) => {
      if (turn.kind !== "choice") return;
      const correct = turn.options.find((o) => o.correct) ?? turn.options[0];
      const prevNpc = [...dialogue.turns.slice(0, turnIndex)].reverse().find((t) => t.kind === "npc");
      const itemId = `${dialogue.id}:${turnIndex}`;
      items.push({
        itemId,
        weight: Math.max(0.15, (done ? 1 : 2.2) + levelBoost(dialogueLevel(dialogue), currentLevel(state)) + savedBoost(state, `conversation:${itemId}`)),
        make: (): FeedCard => ({
          ...base("conversation", itemId, `💬 ${dialogue.titleFr} — « ${correct.text} »`),
          kind: "conversation",
          source: "dialogue",
          dialogueId: dialogue.id,
          turnIndex,
          npcSpeaker: prevNpc && prevNpc.kind === "npc" ? prevNpc.speaker : dialogue.emoji,
          npcLine: prevNpc && prevNpc.kind === "npc" ? prevNpc.fr : dialogue.titleFr,
          promptDarija: turn.promptDarija,
          promptEn: turn.promptEn,
          options: turn.options.map((o) => o.text),
          answer: correct.text,
          whyDarija: correct.whyDarija,
          whyEn: correct.whyEn,
        }),
      });
    });
  }
  // Ready-to-use chunks: meaning -> choose the French phrase.
  for (const chunk of chunks) {
    const itemId = `chunk:${chunk.fr}`;
    const favorite = state.favoritePhrases.includes(chunk.fr);
    items.push({
      itemId,
      weight: Math.max(0.15, 1.4 + levelBoost(chunkLevel(chunk), currentLevel(state)) + (favorite ? 2.5 : 0) + savedBoost(state, `conversation:${itemId}`)),
      make: (): FeedCard => {
        const others = shuffle(chunks.filter((c) => c.group === chunk.group && c.fr !== chunk.fr), rng)
          .slice(0, 2)
          .map((c) => c.fr);
        while (others.length < 2) others.push(pick(chunks, rng).fr);
        return {
          ...base("conversation", itemId, `💬 « ${chunk.fr} » — ${chunk.darija}`),
          kind: "conversation",
          source: "chunk",
          npcSpeaker: "🦊",
          npcLine: chunk.whenDarija,
          promptDarija: `Kifach tgol: « ${chunk.darija} » ?`,
          promptEn: `How do you say: "${chunk.english}"?`,
          options: shuffle([chunk.fr, ...new Set(others)], rng),
          answer: chunk.fr,
          whyDarija: chunk.whenDarija,
          whyEn: chunk.whenEn,
        };
      },
    });
  }
  return items;
}

function oralPool(state: ProgressState): PoolItem[] {
  return oralEntries.map((entry) => ({
    itemId: entry.id,
    weight: Math.max(0.15,
      1.2 + levelBoost(oralLevel(entry), currentLevel(state)) +
      ((state.favoriteOral ?? []).includes(entry.id) ? 2.5 : 0) +
      savedBoost(state, `oral:${entry.id}`)),
    make: (): FeedCard => ({
      ...base("oral", entry.id, `🗣️ ${entry.written} → « ${entry.oral} » — ${entry.darija}`),
      kind: "oral",
    }),
  }));
}

function wordPool(state: ProgressState, now: number): PoolItem[] {
  return allWords.map((word) => ({
    itemId: word.id,
    weight: Math.max(0.1,
      itemWeight(state.words[word.id], state.favorites.includes(word.id), now) +
      levelBoost(wordLevel(word), currentLevel(state)) +
      savedBoost(state, `word:${word.id}`)),
    make: (): FeedCard => ({
      ...base("word", word.id, `📚 ${word.fr} — ${word.darija} · ${word.exampleFr}`),
      kind: "word",
    }),
  }));
}

function darijaPool(state: ProgressState): PoolItem[] {
  const lvl = currentLevel(state);
  return loanwords.map((w) => ({
    itemId: w.id,
    weight: Math.max(0.15, 1.6 + levelBoost(w.level, lvl) + savedBoost(state, `darija:${w.id}`)),
    make: (): FeedCard => ({
      ...base("darija", w.id, `🇲🇦 ${w.darija} ${w.arabic} → 🇫🇷 ${w.french} — ${w.exampleFr}`),
      kind: "darija",
    }),
  }));
}

function readingPool(state: ProgressState, now: number): PoolItem[] {
  const tricky: PoolItem[] = trickyWords.map((w) => ({
    itemId: w.id,
    weight:
      itemWeight(state.readingProgress?.[w.id], (state.favoriteReading ?? []).includes(w.id), now) +
      savedBoost(state, `reading:${w.id}`),
    make: (): FeedCard => ({
      ...base("reading", w.id, `📖 ${w.word} ${w.ipa} — ${w.chunks.join("·")}`),
      kind: "reading",
      source: "tricky",
    }),
  }));
  const decoded: PoolItem[] = decodedWords.map((w) => ({
    itemId: w.id,
    weight:
      itemWeight(state.readingProgress?.[w.id], (state.favoriteReading ?? []).includes(w.id), now) +
      savedBoost(state, `reading:${w.id}`),
    make: (): FeedCard => ({
      ...base("reading", w.id, `📖 ${w.word} — ${w.chunks.join("·")} (${w.syllables.join("-")})`),
      kind: "reading",
      source: "decoded",
    }),
  }));
  // Dedupe by id (a word can be both tricky and decoded): keep the tricky one.
  const seen = new Set<string>();
  return [...tricky, ...decoded].filter((item) => {
    if (seen.has(item.itemId)) return false;
    seen.add(item.itemId);
    return true;
  });
}

function storyPool(state: ProgressState): PoolItem[] {
  const items: PoolItem[] = [];
  for (const story of stories) {
    const done = state.stories[story.id]?.done;
    story.questions.forEach((_, questionIndex) => {
      const itemId = `${story.id}:${questionIndex}`;
      items.push({
        itemId,
        weight: (done ? 0.9 : 1.6) + savedBoost(state, `story:${itemId}`),
        make: (): FeedCard => ({
          ...base("story", itemId, `${story.emoji} ${story.titleFr} — ${story.questions[questionIndex].q}`),
          kind: "story",
          storyId: story.id,
          questionIndex,
        }),
      });
    });
  }
  // New connected seasons: chapter comprehension questions, weighted by path.
  for (const season of seasons) {
    const pathBoost = state.profile?.path === season.path ? 1.2 : 0;
    for (const chapter of season.chapters) {
      const done = state.seasonChapters?.[chapter.id]?.done;
      chapter.questions.forEach((q, questionIndex) => {
        const itemId = `${chapter.id}:${questionIndex}`;
        items.push({
          itemId,
          weight: Math.max(0.15, (done ? 0.9 : 1.8) + pathBoost + levelBoost(chapterLevel(chapter), currentLevel(state)) + savedBoost(state, `story:${itemId}`)),
          make: (): FeedCard => ({
            ...base("story", itemId, `${season.emoji} ${chapter.titleFr} — ${q.q}`),
            kind: "story",
            storyId: chapter.id,
            questionIndex,
          }),
        });
      });
    }
  }
  return items;
}

/* ---------------- micro-quiz cards ---------------- */

function makeQuizCard(state: ProgressState, rng: Rng, now: number): QuizFeedCard {
  const quizKind = pick(["verb", "adjective", "word", "oral"] as const, rng);
  if (quizKind === "verb") {
    const verb = pick(masterVerbs, rng);
    const lvlTenses = difficultyFor(currentLevel(state)).tenses as ExtendedTense[];
    const tense = pick(lvlTenses, rng);
    const marker = tense === "passeCompose" ? "Hier" : tense === "present" ? "Aujourd'hui"
      : tense === "imparfait" ? "Avant, chaque jour," : tense === "conditionnel" ? "Si je pouvais,"
      : tense === "subjonctif" ? "Il faut que je" : "Demain";
    const answer = tense === "subjonctif" ? conjugateExtended(verb, tense)[0] : withSubject(0, conjugateExtended(verb, tense)[0]);
    const otherTenses = lvlTenses
      .filter((t) => t !== tense)
      .map((t) => (t === "subjonctif" ? conjugateExtended(verb, t)[0] : withSubject(0, conjugateExtended(verb, t)[0])));
    const options = shuffle([...new Set([answer, ...otherTenses])], rng);
    return {
      ...base("quiz", `verb:${verb.id}:${tense}`, `🎯 ${marker}, je ___ (${verb.infinitive}) → ${answer}`),
      kind: "quiz",
      quizKind,
      prompt: (tense === "subjonctif" ? `${marker} ___ ${verb.complement} (${verb.infinitive})` : `${marker}, je ___ ${verb.complement} (${verb.infinitive})`).replace(/\s+/g, " ").trim(),
      subDarija: "Khtar lforme s7i7a dyal lverbe",
      subEn: "Choose the correct verb form",
      subFr: "Choisis la bonne forme du verbe",
      options,
      answer,
      whyDarija: trioSentences(verb, 0).map((t) => t.sentence).join(" "),
      whyEn: trioSentences(verb, 0).map((t) => t.sentence).join(" "),
      whyFr: trioSentences(verb, 0).map((t) => t.sentence).join(" "),
      skill: "grammaire",
      target: { type: "verb", id: verb.id },
    };
  }
  if (quizKind === "adjective") {
    const adj = pick(adjectives, rng);
    const { prompt, options, answer } = adjectiveOptions(adj.id, rng);
    return {
      ...base("quiz", `adjective:${adj.id}`, `🎯 ${prompt} → ${answer}`),
      kind: "quiz",
      quizKind,
      prompt,
      subDarija: `Khtar l'accord s7i7 dyal « ${adj.masc} » (${adj.darija})`,
      subEn: `Choose the correct agreement of "${adj.masc}" (${adj.english})`,
      subFr: `Choisis le bon accord de « ${adj.masc} »`,
      options,
      answer,
      whyDarija: `${adj.example} — ${adj.darija}`,
      whyEn: `${adj.example} — ${adj.english}`,
      whyFr: `${adj.example} — ${adj.francais}`,
      skill: "grammaire",
      target: { type: "adjective", id: adj.id },
    };
  }
  if (quizKind === "oral") {
    const oralPoolLvl = oralEntries.filter((e) => difficultyFor(currentLevel(state)).oralSections.includes(e.section));
    const entry = pick(oralPoolLvl.length ? oralPoolLvl : oralEntries, rng);
    const others = shuffle(oralEntries.filter((e) => e.section === entry.section && e.id !== entry.id), rng)
      .slice(0, 2)
      .map((e) => e.darija);
    return {
      ...base("quiz", `oral:${entry.id}`, `🎯 « ${entry.oral} » = ${entry.darija}`),
      kind: "quiz",
      quizKind,
      prompt: `« ${entry.oral} »`,
      subDarija: "Chnou kat3ni f l'oral?",
      subEn: "What does it mean in spoken French?",
      subFr: "Qu'est-ce que ça veut dire à l'oral ?",
      options: shuffle([entry.darija, ...new Set(others)], rng),
      answer: entry.darija,
      whyDarija: `${entry.written} → « ${entry.oral} » · ${entry.example}`,
      whyEn: `${entry.written} → « ${entry.oral} » · ${entry.example}`,
      whyFr: entry.francais,
      skill: "oral",
    };
  }
  // word meaning, weighted toward due/weak
  const pool = wordPool(state, now);
  const item = weightedPick(pool, rng, new Set());
  const word = allWords.find((w) => w.id === item.itemId) ?? allWords[0];
  const others = shuffle(allWords.filter((w) => w.categoryId === word.categoryId && w.id !== word.id), rng)
    .slice(0, 2)
    .map((w) => w.darija);
  return {
    ...base("quiz", `word:${word.id}`, `🎯 ${word.fr} = ${word.darija}`),
    kind: "quiz",
    quizKind: "word",
    prompt: word.fr,
    subDarija: "Chnou kat3ni had lkelma?",
    subEn: "What does this word mean?",
    subFr: "Qu'est-ce que ce mot veut dire ?",
    options: shuffle([word.darija, ...new Set(others)], rng),
    answer: word.darija,
    whyDarija: `${word.fr} — ${word.darija} · ${word.exampleFr}`,
    whyEn: `${word.fr} — ${word.english} · ${word.exampleFr}`,
    whyFr: `${word.fr} — ${word.definitionFr} · ${word.exampleFr}`,
    skill: "vocabulaire",
    target: { type: "word", id: word.id },
  };
}

/* ---------------- generator ---------------- */

function weightedPick(pool: PoolItem[], rng: Rng, usedIds: Set<string>): PoolItem {
  const available = pool.filter((item) => !usedIds.has(item.itemId));
  const source = available.length > 0 ? available : pool;
  const total = source.reduce((sum, item) => sum + item.weight, 0);
  let roll = rng() * total;
  for (const item of source) {
    roll -= item.weight;
    if (roll <= 0) return item;
  }
  return source[source.length - 1];
}

const FILTER_KIND: Record<Exclude<FeedFilter, "all">, FeedCardKind> = {
  story: "episode",
  ana: "ana",
  verbs: "verb",
  adjectives: "adjective",
  conversations: "conversation",
  oral: "oral",
  reading: "reading",
  words: "word",
};

function poolsFor(state: ProgressState, rng: Rng, now: number): Record<FeedCardKind, PoolItem[]> {
  return {
    verb: verbPool(state, now),
    adjective: adjectivePool(state, now, rng),
    conversation: conversationPool(state, rng),
    oral: oralPool(state),
    word: wordPool(state, now),
    reading: readingPool(state, now),
    story: storyPool(state),
    quiz: [],
    darija: darijaPool(state),
    ana: anaPoolItems(state, rng, now),
    episode: [],
  };
}

export interface GenerateFeedOptions {
  count?: number;
  rng?: Rng;
  now?: number;
  /** Card ids to avoid (recently seen) — reshuffle without immediate repeats. */
  excludeIds?: string[];
  /** Kind of the card right before this batch: never repeat it first. */
  avoidFirstKind?: FeedCardKind;
  /** Story reading: which story the infinite stream starts at. */
  episodeId?: string;
  /** Story reading: pool loop number for the stream start. */
  cycle?: number;
  /** Story reading: consecutive stories to materialise. */
  storyCount?: number;
}

/** Ana kandwi slots in Kolchi: ~1 in 6 cards (3 per 20-card batch). */
export const ANA_KOLCHI_SLOTS = [5, 11, 17];

/**
 * Generate a batch of feed cards.
 * - "all": interleaved kinds (never two same kind in a row), micro-quiz
 *   every 5 cards (positions 5, 10, 15…), Ana kandwi ~1 in 6, story
 *   question cards sprinkled in.
 * - "story": the infinite story-reading stream — consecutive stories as
 *   bite-size scenes (title → … → cliffhanger → next title), authored
 *   order, no repeats until the 53-story pool loops.
 * - a specific filter: only that kind (pure), weighted, no repeats in batch.
 */
export function generateFeed(
  state: ProgressState,
  filter: FeedFilter = "all",
  options: GenerateFeedOptions = {},
): FeedCard[] {
  const count = options.count ?? 20;
  const rng = options.rng ?? Math.random;
  const now = options.now ?? Date.now();
  const exclude = new Set(options.excludeIds ?? []);
  const pools = poolsFor(state, rng, now);
  const usedByKind = new Map<FeedCardKind, Set<string>>();
  const usedFor = (kind: FeedCardKind) => {
    if (!usedByKind.has(kind)) {
      const used = new Set<string>();
      for (const id of exclude) {
        if (id.startsWith(`${kind}:`)) used.add(id.slice(kind.length + 1));
      }
      usedByKind.set(kind, used);
    }
    return usedByKind.get(kind)!;
  };
  const draw = (kind: FeedCardKind): FeedCard => {
    const used = usedFor(kind);
    const item = weightedPick(pools[kind], rng, used);
    used.add(item.itemId);
    return item.make();
  };

  if (filter === "story") {
    // Infinite story stream: materialise a few stories; the feed appends
    // more as he reads. Swipe is never gated.
    return buildStoryStream(state, {
      startEpisodeId: options.episodeId,
      cycle: options.cycle,
      storyCount: options.storyCount ?? 3,
      now,
    });
  }
  if (filter !== "all") {
    const kind = FILTER_KIND[filter];
    return Array.from({ length: count }, () => draw(kind));
  }

  // Kind sequence: shuffled bags of the 7 content kinds, adjacency-safe.
  const contentKinds: FeedCardKind[] = ["verb", "adjective", "conversation", "oral", "word", "reading", "story", "darija"];
  const sequence: FeedCardKind[] = [];
  while (sequence.length < count) {
    const bag = shuffle(contentKinds, rng);
    if (sequence.length > 0 && bag[0] === sequence[sequence.length - 1]) {
      [bag[0], bag[1]] = [bag[1], bag[0]];
    }
    sequence.push(...bag);
  }

  const cards: FeedCard[] = [];
  let seqIndex = 0;
  for (let i = 0; i < count; i++) {
    if (ANA_KOLCHI_SLOTS.includes(i % 20)) {
      cards.push(draw("ana"));
    } else if ((i + 1) % 5 === 0) {
      // Micro-quiz every 5 cards; retry a few times to avoid repeating the
      // exact quiz item inside one batch.
      let quiz = makeQuizCard(state, rng, now);
      for (
        let attempt = 0;
        attempt < 8 && (cards.some((c) => c.id === quiz.id) || exclude.has(quiz.id));
        attempt++
      ) {
        quiz = makeQuizCard(state, rng, now);
      }
      cards.push(quiz);
    } else {
      cards.push(draw(sequence[seqIndex++]));
    }
  }
  // Batch boundary: don't open with the same kind the previous batch ended on.
  if (options.avoidFirstKind && cards.length > 2 && cards[0].kind === options.avoidFirstKind) {
    const swapAt = cards.findIndex(
      (c, i) => i > 0 && c.kind !== options.avoidFirstKind && c.kind !== cards[1].kind,
    );
    if (swapAt > 0) [cards[0], cards[swapAt]] = [cards[swapAt], cards[0]];
  }
  return cards;
}

/** Human label for a card kind, trilingual. */
export function feedKindLabel(kind: FeedCardKind, lang: HelpLang): string {
  const labels: Record<FeedCardKind, [string, string, string]> = {
    verb: ["🏃 Verbe · 4 temps", "🏃 Verb · 4 tenses", "🏃 Verbe · 4 temps"],
    adjective: ["🎨 Adjectif", "🎨 Adjective", "🎨 Adjectif"],
    conversation: ["💬 Mohadata", "💬 Conversation", "💬 Conversation"],
    oral: ["🗣️ Français oral", "🗣️ Spoken French", "🗣️ Français oral"],
    word: ["📚 Kelma", "📚 Word", "📚 Mot"],
    reading: ["📖 9raya", "📖 Reading", "📖 Lecture"],
    story: ["🦊 Histoire", "🦊 Story", "🦊 Histoire"],
    quiz: ["🎯 Micro-quiz", "🎯 Micro-quiz", "🎯 Micro-quiz"],
    darija: ["🇲🇦 Français f Darija", "🇲🇦 French in your Darija", "🇲🇦 Le français dans ta darija"],
    ana: ["🗣️ Ana kandwi — jawb nta", "🗣️ I speak — your answer", "🗣️ C'est moi qui parle — ta réponse"],
    episode: ["📖 Histoire — 9ra w swipe", "📖 Story — read & swipe", "📖 Histoire — lis et swipe"],
  };
  const [darija, english, francais] = labels[kind];
  return lang === "darija" ? darijaAr(darija) : lang === "francais" ? francais : english;
}


/* ---------------- scroll-feed interaction logic (pure, tested) ---------------- */

/** A card must be the settled, mostly-visible card this long to count seen. */
export const SEEN_SETTLE_MS = 600;
/** Fraction of a card that must be visible for it to be the active card. */
export const ACTIVE_RATIO = 0.6;
/** Session summary milestone: every N seen cards. */
export const SUMMARY_EVERY = 20;
/** How many recent card ids a reshuffle/append must not repeat. */
export const RESHUFFLE_EXCLUDE_WINDOW = 30;

export interface VisibilityEntry {
  index: number;
  ratio: number;
}

/**
 * Active card from IntersectionObserver entries: the most-visible card at
 * or above ACTIVE_RATIO; ties go to the one closest to the current card
 * (so a 50/50 mid-swipe doesn't flip-flop). No qualifying entry = keep
 * the current card instead of guessing from scroll math.
 */
export function pickActiveIndex(entries: VisibilityEntry[], current: number): number {
  let best: VisibilityEntry | null = null;
  for (const entry of entries) {
    if (!Number.isInteger(entry.index) || entry.index < 0 || entry.ratio < ACTIVE_RATIO) continue;
    if (
      best === null ||
      entry.ratio > best.ratio ||
      (entry.ratio === best.ratio &&
        Math.abs(entry.index - current) < Math.abs(best.index - current))
    ) {
      best = entry;
    }
  }
  return best ? best.index : current;
}

/**
 * Seen/XP counting rule: a card counts only once, and only when it either
 * settled on screen for SEEN_SETTLE_MS or the learner interacted with it.
 * Flying past a card during a fast swipe counts for nothing.
 */
export function shouldCountSeen(args: {
  alreadySeen: boolean;
  settledMs: number;
  interacted: boolean;
}): boolean {
  if (args.alreadySeen) return false;
  return args.interacted || args.settledMs >= SEEN_SETTLE_MS;
}

/**
 * Next summary milestone due, or null. Fires once per multiple of
 * SUMMARY_EVERY; `shownFor` is the last milestone already shown/dismissed,
 * so dismissing (or scrolling on) never re-triggers the same summary.
 */
export function summaryDue(sessionSeen: number, shownFor: number): number | null {
  if (sessionSeen < SUMMARY_EVERY) return null;
  const milestone = Math.floor(sessionSeen / SUMMARY_EVERY) * SUMMARY_EVERY;
  return milestone > shownFor ? milestone : null;
}

/**
 * Plan a filter change. Same filter = no-op (null). Otherwise the feed
 * regenerates from the top (index 0, scrollTop 0) while session XP,
 * streak and seen counts are explicitly kept.
 */
export function planFilterChange(
  current: FeedFilter,
  next: FeedFilter,
): { filter: FeedFilter; activeIndex: 0; scrollTop: 0; keepSession: true } | null {
  if (current === next) return null;
  return { filter: next, activeIndex: 0, scrollTop: 0, keepSession: true };
}

/**
 * Card ids a new batch must not repeat: the RESHUFFLE_EXCLUDE_WINDOW cards
 * ending at (and including) the active card — what the learner just saw —
 * plus any already-queued cards after it, so an append never repeats a
 * card that is still coming up.
 */
export function reshuffleExcludeIds(
  cards: Pick<FeedCard, "id">[],
  activeIndex: number,
  window: number = RESHUFFLE_EXCLUDE_WINDOW,
): string[] {
  if (cards.length === 0) return [];
  const end = Math.min(cards.length, Math.max(activeIndex + 1, cards.length - window));
  const start = Math.max(0, end - window);
  return [...new Set(cards.slice(start).map((c) => c.id))];
}

/** Clamp a target card index into [0, length-1] (keyboard / next button). */
export function clampFeedIndex(index: number, length: number): number {
  if (length <= 0) return 0;
  return Math.min(length - 1, Math.max(0, Math.round(index)));
}

export interface TapPoint {
  t: number;
  x: number;
  y: number;
}

/** Two background taps count as a double-tap only if close in time AND place. */
export function isDoubleTap(
  prev: TapPoint | null,
  next: TapPoint,
  maxMs = 350,
  maxDistPx = 48,
): boolean {
  if (!prev) return false;
  const dt = next.t - prev.t;
  if (dt <= 0 || dt > maxMs) return false;
  return Math.hypot(next.x - prev.x, next.y - prev.y) <= maxDistPx;
}

/** 0..1 progress toward the daily card goal, for the header progress bar. */
export function goalProgress(seenToday: number, goal: number): number {
  if (goal <= 0) return 0;
  return Math.min(1, Math.max(0, seenToday / goal));
}

/** The "swipe lfo9 ↑" hint shows only on the first 3 cards of a session. */
export function swipeHintVisible(activeIndex: number, sessionSeen: number): boolean {
  return activeIndex < 3 && sessionSeen < 3;
}
