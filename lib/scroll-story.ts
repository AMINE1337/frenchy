/**
 * 📖 Fun story reading + 🗣️ Ana kandwi cards — pure generation/grading.
 *
 * Stories are GENERATED into bite-size reading scenes from the existing
 * content, never re-authored: 36 season chapters + 12 original stories
 * flow as one infinite swipe stream (see the story section below).
 * Ana cards come from the 21 speaking scripts (NPC prompt -> my answer)
 * and live in the Kolchi feed. No audio anywhere: Adam reads himself.
 */
import { seasons, chapterById } from "../data/seasons";
import { stories } from "../data/stories";
import { speakingScripts, type ScriptLine, type SpeakingScript } from "../data/speaking-scripts";
import type { Chapter, Season, TenseNote, TriText } from "../data/seasons-types";
import { chapterLevel, currentLevel, levelIndex, type LearnerLevel } from "./level";
import { orderSeasons } from "./seasons-logic";
import { fillSlots } from "./speaking";
import { enroll, gradeEntry } from "./guided";
import {
  dayKey,
  starsForScore,
  withMistake,
  withSkillResult,
  withStoryFinished,
  type ProgressState,
} from "./storage";

export const EPISODE_GRADIENT: [string, string] = ["#5B21B6", "#9D174D"];
export const ANA_GRADIENT: [string, string] = ["#065F46", "#0F766E"];

/* ---------------- shared card base (mirrors lib/feed FeedCardBase) ---------------- */

interface ScrollCardBase {
  id: string;
  itemId: string;
  emoji: string;
  gradient: [string, string];
  shareText: string;
}

/* ---------------- Ana kandwi cards ---------------- */

export interface AnaFeedCard extends ScrollCardBase {
  kind: "ana";
  scriptId: string;
  lineId: string;
  scriptTitleFr: string;
  scriptEmoji: string;
  level: LearnerLevel;
  character: string;
  characterEmoji: string;
  npc: string;
  npcDarija: string;
  npcEn: string;
  /** model answer, personalisation slots applied (my edited line wins) */
  modelFormal: string;
  modelOral: string;
  darija: string;
  english: string;
  frFacile: string;
  chunks: string[];
  tense: ScriptLine["tense"];
  /** model + wrong-register + wrong-tense, shuffled */
  options: string[];
  answer: string;
}

function swapAll(text: string, pairs: [RegExp, string][]): string {
  let out = text;
  for (const [re, replacement] of pairs) {
    out = out.replace(re, (match) =>
      match[0] === match[0]?.toUpperCase() && match[0] !== match[0]?.toLowerCase()
        ? replacement[0].toUpperCase() + replacement.slice(1)
        : replacement,
    );
  }
  return out;
}

/** Plausible but wrong-register version: tu/salut where vous is required. */
export function wrongRegisterVersion(text: string, oral?: string): string {
  const out = swapAll(text, [
    [/s'il vous plaît/gi, "s'il te plaît"],
    [/pouvez-vous/gi, "tu peux"],
    [/vous pouvez/gi, "tu peux"],
    [/je vous/gi, "je te"],
    [/excusez-moi/gi, "pardon"],
    [/\bvotre\b/gi, "ton"],
    [/\bvos\b/gi, "tes"],
    [/\bvous\b/gi, "tu"],
    [/\bbonjour\b/gi, "salut"],
    [/\bmonsieur\b/gi, "mon pote"],
    [/\bmadame\b/gi, "ma pote"],
  ]);
  if (out !== text) return out;
  if (oral && oral !== text) return oral;
  return `Salut, ${text[0]?.toLowerCase() ?? ""}${text.slice(1)}`;
}

const TENSE_SWAPS: Record<ScriptLine["tense"], [RegExp, string][]> = {
  present: [
    [/je m'appelle/gi, "je m'appelais"],
    [/je suis/gi, "j'étais"],
    [/j'ai/gi, "j'avais"],
    [/je vais/gi, "je suis allé"],
    [/je peux/gi, "je pouvais"],
    [/je veux/gi, "je voulais"],
    [/je travaille/gi, "je travaillais"],
    [/je cherche/gi, "je cherchais"],
    [/je parle/gi, "je parlais"],
    [/je connais/gi, "je connaissais"],
    [/je sais/gi, "je savais"],
    [/il faut/gi, "il fallait"],
    [/c'est/gi, "c'était"],
  ],
  passeCompose: [
    [/je suis allé/gi, "je vais aller"],
    [/j'ai/gi, "j'aurai"],
    [/je suis/gi, "je serai"],
    [/c'était/gi, "ce sera"],
  ],
  futurSimple: [
    [/je vais/gi, "je suis allé"],
    [/j'irai/gi, "je suis allé"],
    [/je serai/gi, "j'étais"],
    [/j'aurai/gi, "j'avais"],
    [/je viendrai/gi, "je suis venu"],
    [/je ferai/gi, "j'ai fait"],
  ],
  imparfait: [
    [/j'étais/gi, "je suis"],
    [/j'avais/gi, "j'ai"],
    [/je travaillais/gi, "je travaille"],
    [/c'était/gi, "c'est"],
  ],
  conditionnel: [
    [/je voudrais/gi, "je veux"],
    [/j'aimerais/gi, "j'aime"],
    [/je pourrais/gi, "je peux"],
    [/ce serait/gi, "c'est"],
  ],
  imperatif: [
    [/répétez/gi, "tu répètes"],
    [/excusez/gi, "tu excuses"],
    [/pouvez-vous/gi, "tu peux"],
  ],
  mixte: [
    [/je suis/gi, "j'étais"],
    [/j'ai/gi, "j'avais"],
    [/je vais/gi, "je suis allé"],
    [/c'est/gi, "c'était"],
  ],
};

/** Plausible but wrong-tense version of a model answer. */
export function wrongTenseVersion(text: string, tense: ScriptLine["tense"]): string {
  const out = swapAll(text, TENSE_SWAPS[tense] ?? TENSE_SWAPS.mixte);
  if (out !== text) return out;
  const marker = tense === "futurSimple" || tense === "conditionnel" ? "Hier" : "Demain";
  return `${marker}, ${text[0]?.toLowerCase() ?? ""}${text.slice(1)}`;
}

function shuffleWith<T>(arr: T[], rng: () => number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Deterministic rng from a string seed (stable episode card order). */
export function seededRng(seedText: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < seedText.length; i++) {
    h ^= seedText.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  let s = h >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function anaModelText(state: ProgressState, script: SpeakingScript, line: ScriptLine): string {
  const mine = state.myScriptLines?.[`${script.id}:${line.id}`];
  return mine && mine.trim() ? mine.trim() : fillSlots(line.fr, state.scriptProfile ?? {});
}

/** Model + 2 plausible wrong answers (register, tense), all slot-filled. */
export function anaOptions(
  state: ProgressState,
  script: SpeakingScript,
  line: ScriptLine,
  rng: () => number = Math.random,
): { options: string[]; answer: string } {
  const profile = state.scriptProfile ?? {};
  const answer = anaModelText(state, script, line);
  const oral = fillSlots(line.oral, profile);
  const distractors: string[] = [];
  const add = (candidate: string) => {
    const clean = candidate.trim();
    if (clean && clean !== answer && !distractors.includes(clean)) distractors.push(clean);
  };
  add(wrongRegisterVersion(answer, oral));
  add(wrongTenseVersion(answer, line.tense));
  // Fallbacks from the same script (plausible lines, wrong for this prompt).
  for (const other of shuffleWith(script.lines.filter((l) => l.id !== line.id), rng)) {
    if (distractors.length >= 2) break;
    add(fillSlots(other.fr, profile));
  }
  return { options: shuffleWith([answer, ...distractors.slice(0, 2)], rng), answer };
}

const ANA_CHARACTER: Record<SpeakingScript["situation"], { name: string; emoji: string }> = {
  appel: { name: "Au téléphone", emoji: "📞" },
  entretien: { name: "Le recruteur", emoji: "🤝" },
  travail: { name: "Au travail", emoji: "👔" },
  vie: { name: "Dans la vie", emoji: "🏠" },
};

export function makeAnaCard(
  state: ProgressState,
  script: SpeakingScript,
  line: ScriptLine,
  rng: () => number = Math.random,
): AnaFeedCard {
  const profile = state.scriptProfile ?? {};
  const { options, answer } = anaOptions(state, script, line, rng);
  const character = ANA_CHARACTER[script.situation];
  const itemId = `${script.id}:${line.id}`;
  return {
    id: `ana:${itemId}`,
    kind: "ana",
    itemId,
    emoji: "🗣️",
    gradient: ANA_GRADIENT,
    shareText: `🗣️ Ana kandwi — ${script.titleFr} : « ${answer} »`,
    scriptId: script.id,
    lineId: line.id,
    scriptTitleFr: script.titleFr,
    scriptEmoji: script.emoji,
    level: script.level,
    character: character.name,
    characterEmoji: character.emoji,
    npc: fillSlots(line.npc ?? script.titleFr, profile),
    npcDarija: fillSlots(line.npcDarija ?? script.introDarija, profile),
    npcEn: fillSlots(line.npcEn ?? script.introEn, profile),
    modelFormal: answer,
    modelOral: fillSlots(line.oral, profile),
    darija: fillSlots(line.darija, profile),
    english: fillSlots(line.en, profile),
    frFacile: fillSlots(line.frFacile, profile),
    chunks: line.chunks.map((c) => fillSlots(c, profile)),
    tense: line.tense,
    options,
    answer,
  };
}

/**
 * Weighted Ana pool for the feed: due/weak SRS lines and weak scripts
 * resurface hard; exact level and the learner's path/metier boost.
 */
export function anaPoolItems(
  state: ProgressState,
  rng: () => number,
  now: number,
): { itemId: string; weight: number; make: () => AnaFeedCard }[] {
  const lvl = currentLevel(state);
  const path = state.profile?.path;
  const items: { itemId: string; weight: number; make: () => AnaFeedCard }[] = [];
  for (const script of speakingScripts) {
    const progress = state.speakingProgress?.[script.id];
    const levelDiff = levelIndex(script.level) - levelIndex(lvl);
    let scriptWeight = levelDiff === 0 ? 5 : levelDiff === -1 ? 2.2 : levelDiff < -1 ? 1.2 : 0.7;
    if (!progress || progress.best === 0) scriptWeight += 2.5; // undiscovered
    else if (!progress.done) scriptWeight += 3.5; // weak / in progress
    else scriptWeight *= 0.45; // mastered rests
    if (script.metier && path && script.metier === path) scriptWeight += 2.5;
    if (script.path && path && script.path === path) scriptWeight += 4;
    if (script.situation === "appel" || script.situation === "entretien") {
      if (path === "emploi" || path === "restaurant" || path === "hotel" || path === "retail" || path === "logistique") {
        scriptWeight += 1.2;
      }
    }
    for (const line of script.lines) {
      if (!line.npc) continue; // Ana cards always start from an NPC prompt
      const srs = state.srs?.[`phrase:script:${script.id}:${line.id}`];
      let weight = scriptWeight;
      if (srs) {
        if (srs.dueAt <= now) weight += 14; // due now
        weight += Math.min(9, (srs.lapses ?? 0) * 3); // forgotten before
        if ((srs.box ?? 0) <= 1) weight += 4;
        else if ((srs.box ?? 0) >= 4) weight *= 0.35;
      } else {
        weight += 1; // not enrolled yet: discover it
      }
      const itemId = `${script.id}:${line.id}`;
      if ((state.scrollSaved ?? []).includes(`ana:${itemId}`)) weight += 2.5;
      if ((state.scrollLiked ?? []).includes(`ana:${itemId}`)) weight += 1.5;
      items.push({
        itemId,
        weight: Math.max(0.1, weight),
        make: () => makeAnaCard(state, script, line, rng),
      });
    }
  }
  return items;
}

/**
 * Grade one Ana card: script mastery (scroll counts, best only once the
 * sample is real), unified SRS grade for the line, skill stat, and the
 * mistake notebook on failure.
 */
export function applyAnaResult(
  state: ProgressState,
  args: {
    scriptId: string;
    lineId: string;
    correct: boolean;
    prompt: string;
    yourAnswer: string;
    model: string;
    english: string;
    source: string;
  },
  now: number = Date.now(),
): ProgressState {
  const prev = state.speakingProgress?.[args.scriptId] ?? { best: 0, done: false, modes: [] };
  const scrollAnswered = (prev.scrollAnswered ?? 0) + 1;
  const scrollCorrect = (prev.scrollCorrect ?? 0) + (args.correct ? 1 : 0);
  const scrollPct = Math.round((scrollCorrect / scrollAnswered) * 100);
  // One lucky card must not fake mastery: cap the scroll-derived best
  // until at least 5 cards of this script were answered.
  const cappedPct = scrollAnswered >= 5 ? scrollPct : Math.min(60, scrollPct);
  const best = Math.max(prev.best, cappedPct);
  let next: ProgressState = {
    ...state,
    speakingProgress: {
      ...(state.speakingProgress ?? {}),
      [args.scriptId]: {
        ...prev,
        best,
        done: prev.done || (scrollAnswered >= 5 && scrollPct >= 80),
        modes: prev.modes.includes("scroll") ? prev.modes : [...prev.modes, "scroll"],
        scrollAnswered,
        scrollCorrect,
      },
    },
  };
  const srsId = `phrase:script:${args.scriptId}:${args.lineId}`;
  next = enroll(next, [{
    id: srsId,
    kind: "phrase",
    front: args.model,
    back: args.english,
    source: `🗣️ ${args.source}`,
  }], now);
  const entry = next.srs[srsId];
  if (entry) {
    next = {
      ...next,
      srs: { ...next.srs, [srsId]: gradeEntry(entry, args.correct ? "good" : "again", now) },
    };
  }
  next = withSkillResult(next, "conversation", args.correct ? 1 : 0, 1);
  if (!args.correct) {
    next = withMistake(next, {
      prompt: `🗣️ ${args.prompt}`,
      yourAnswer: args.yourAnswer,
      correct: args.model,
      skill: "conversation",
    }, now);
  }
  return next;
}

/* ---------------- 📖 Fun story reading (infinite swipe stream) ----------------
 *
 * Adam's correction, twice: NOT video, NOT gated episode lessons. Stories
 * to READ, in a fun way, so reading never bores him. One story flows scene
 * by scene (2–3 big sentences max), then the next story auto-starts. Swipe
 * ALWAYS works — decisions are light and optional, they only branch the
 * next scene. Scenes are GENERATED from the 41 chapters + 12 stories,
 * never re-authored; formats rotate (narration / chat / call / email /
 * sign / decision / cliffhanger / key phrase) so the reading surface
 * keeps changing. No audio: he reads aloud himself if he wants.
 */

export type EpisodeSource = "chapter" | "story";

export type StorySceneFormat =
  | "title"
  | "narration"
  | "chat"
  | "call"
  | "email"
  | "sign"
  | "decision"
  | "consequence"
  | "phrase"
  | "cliffhanger";

export const STORY_SCENE_FORMATS: StorySceneFormat[] = [
  "title", "narration", "chat", "call", "email", "sign",
  "decision", "consequence", "phrase", "cliffhanger",
];

/** Colorful story-scene gradients (moment colors; white text stays readable). */
export const STORY_GRADIENTS: [string, string][] = [
  ["#5B21B6", "#9D174D"],
  ["#065F46", "#0F766E"],
  ["#1E3A8A", "#5B21B6"],
  ["#7C2D12", "#9D174D"],
  ["#134E4A", "#1E3A8A"],
  ["#831843", "#7C2D12"],
];

export interface EpisodeOption {
  id: string;
  label: string;
  emoji: string;
  done: boolean;
  current: boolean;
}
export interface EpisodeOptionGroup {
  id: string;
  label: string;
  emoji: string;
  episodes: EpisodeOption[];
}

export interface StoryPhrase {
  fr: string;
  oral?: string;
  darija: string;
  english: string;
}

export type EpisodeStep =
  | {
      type: "title";
      format: "title";
      hook: TriText;
      seasonTitle: string;
      chapterLabel: string;
      characters: string[];
      optionGroups: EpisodeOptionGroup[];
      extension?: { line: string; question: string; answerHint: TriText };
    }
  | {
      type: "narration";
      format: "narration" | "email" | "sign";
      /** 1–3 sentences, big readable type */
      sentences: string[];
      text: string;
      paragraphIndex: number;
      tenseNotes: TenseNote[];
      glossary: { word: string; darija: string; english: string }[];
    }
  | {
      type: "dialogue";
      format: "chat" | "call" | "email";
      speaker: string;
      formal: string;
      oral: string;
      darija: string;
      english: string;
      register: TriText;
      tenseNotes: TenseNote[];
    }
  | {
      type: "decision";
      format: "decision";
      key: string;
      promptFr: string;
      prompt: TriText;
      options: { text: string; good: boolean; funny?: boolean }[];
    }
  | {
      type: "consequence";
      format: "consequence";
      key: string;
      decisionKey: string;
      promptFr: string;
      outcomes: { text: string; outcome: TriText; good: boolean; funny?: boolean }[];
    }
  | {
      type: "phrase";
      format: "phrase";
      phrase: StoryPhrase;
      part: number;
      totalParts: number;
      /** a weak/due SRS phrase resurfacing inside the story */
      echo?: boolean;
    }
  | {
      type: "cliffhanger";
      format: "cliffhanger";
      cliffhanger: TriText;
      nextEpisodeId: string;
      nextTitle: string;
      reviewCount: number;
      extension?: { line: string; question: string; answerHint: TriText };
    };

export interface EpisodeFeedCard extends ScrollCardBase {
  kind: "episode";
  episodeId: string;
  source: EpisodeSource;
  sourceId: string;
  seasonId?: string;
  /** scene index inside this story */
  index: number;
  /** scenes in this story */
  total: number;
  /** pool loop number (0 = first pass through the 53 stories) */
  cycle: number;
  format: StorySceneFormat;
  titleFr: string;
  level: LearnerLevel;
  glossDensity: "full" | "light";
  character: string;
  characterEmoji: string;
  step: EpisodeStep;
}

export const chapterEpisodeId = (chapterId: string) => `chapter:${chapterId}`;
export const storyEpisodeId = (storyId: string) => `story:${storyId}`;

export function parseEpisodeId(episodeId: string): { source: EpisodeSource; id: string } | null {
  const match = /^(chapter|story):(.+)$/.exec(episodeId ?? "");
  return match ? { source: match[1] as EpisodeSource, id: match[2] } : null;
}

export function episodeExists(episodeId: string): boolean {
  const parsed = parseEpisodeId(episodeId);
  if (!parsed) return false;
  return parsed.source === "chapter"
    ? Boolean(chapterById(parsed.id))
    : stories.some((s) => s.id === parsed.id);
}

export function allEpisodeIds(): string[] {
  return [
    ...seasons.flatMap((s) => s.chapters.map((c) => chapterEpisodeId(c.id))),
    ...stories.map((s) => storyEpisodeId(s.id)),
  ];
}

/**
 * Canonical infinite-stream order: the learner's profile path first
 * (orderSeasons), then the other seasons, then Saison 1. No story repeats
 * until the whole 48-story pool is exhausted; then it loops (cycle + 1)
 * with format/phrase variations.
 */
export function storyStreamOrder(state: ProgressState): string[] {
  return [
    ...orderSeasons(seasons, state.profile ?? null)
      .flatMap((s) => s.chapters.map((c) => chapterEpisodeId(c.id))),
    ...stories.map((s) => storyEpisodeId(s.id)),
  ];
}

/** Next story in the stream; `wrapped` = the pool looped back to the start. */
export function nextInStoryStream(
  state: ProgressState,
  episodeId: string,
): { episodeId: string; wrapped: boolean } {
  const order = storyStreamOrder(state);
  const idx = order.indexOf(episodeId);
  if (idx < 0) return { episodeId: order[0], wrapped: false };
  return idx + 1 < order.length
    ? { episodeId: order[idx + 1], wrapped: false }
    : { episodeId: order[0], wrapped: true };
}

export function nextEpisodeId(episodeId: string, state?: ProgressState): string {
  if (state) return nextInStoryStream(state, episodeId).episodeId;
  const order = allEpisodeIds();
  const idx = order.indexOf(episodeId);
  return idx >= 0 ? order[(idx + 1) % order.length] : order[0];
}

export function episodeTitle(episodeId: string): string {
  const parsed = parseEpisodeId(episodeId);
  if (!parsed) return "Histoire";
  if (parsed.source === "chapter") return chapterById(parsed.id)?.chapter.titleFr ?? "Chapitre";
  return stories.find((s) => s.id === parsed.id)?.titleFr ?? "Histoire";
}

/**
 * Where the stream starts: resume the saved story at its exact scene,
 * otherwise the next unfinished story in stream order (profile path
 * first), otherwise loop from the top.
 */
export function defaultEpisodeId(state: ProgressState): string {
  const saved = state.scrollEpisode;
  if (saved && episodeExists(saved.episodeId) && !saved.completedAt) return saved.episodeId;
  const order = storyStreamOrder(state);
  const isDone = (episodeId: string) => {
    const parsed = parseEpisodeId(episodeId);
    return parsed?.source === "chapter"
      ? Boolean(state.seasonChapters?.[parsed.id]?.done)
      : Boolean(parsed && state.stories?.[parsed.id]?.done);
  };
  const unfinished = order.find((id) => !isDone(id));
  if (unfinished) {
    // A just-completed story never reopens at its cliffhanger, even if
    // the Seasons sync was interrupted before progress landed.
    if (saved?.completedAt && unfinished === saved.episodeId) {
      return nextInStoryStream(state, unfinished).episodeId;
    }
    return unfinished;
  }
  // Everything finished: keep flowing after the last completed story.
  if (saved && episodeExists(saved.episodeId)) return nextInStoryStream(state, saved.episodeId).episodeId;
  return order[0];
}

const CHARACTER_EMOJI: [RegExp, string][] = [
  [/\blina\b/i, "👩"],
  [/\badam\b/i, "🧑"],
  [/nadia|recrut/i, "📞"],
  [/karim|chef/i, "👨‍🍳"],
  [/leroy|gouvernante/i, "🏨"],
  [/sophie|manager/i, "👩‍💼"],
  [/yassine/i, "🧑‍🤝‍🧑"],
  [/professeur/i, "🎓"],
  [/propriétaire|proprio/i, "🏠"],
  [/banque/i, "🏦"],
  [/client/i, "🛍️"],
  [/réception/i, "🛎️"],
  [/secrétaire|employée/i, "💼"],
  [/voisine/i, "🏘️"],
];

export function characterEmoji(name: string, fallback = "🦊"): string {
  return CHARACTER_EMOJI.find(([re]) => re.test(name))?.[1] ?? fallback;
}

/* ---------------- sentence splitting (bite-size scenes) ---------------- */

const ABBREV = /\b(Mme|Mlle|MM|Dr|Pr|St|etc)\./g;

/** Split French text into sentences (abbreviation-safe enough for stories). */
export function splitSentences(text: string): string[] {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return [];
  const protectedText = clean.replace(ABBREV, "$1<dot>").replace(/\bM\./g, "M<dot>");
  const parts = protectedText.match(/[^.!?…]+(?:[.!?…]+[»"']?|$)/g) ?? [protectedText];
  return parts
    .map((p) => p.replace(/<dot>/g, ".").trim())
    .filter((p) => /[\p{L}\p{N}]/u.test(p));
}

/** Max sentences per scene by level: A1 reads shorter bites. */
export function sceneSentenceLimit(level: LearnerLevel): { sentences: number; words: number } {
  switch (level) {
    case "A1": return { sentences: 2, words: 30 };
    case "A2": return { sentences: 3, words: 42 };
    case "B1": return { sentences: 3, words: 55 };
    case "B2": return { sentences: 3, words: 65 };
  }
}

const wordCount = (text: string) => text.split(/\s+/).filter(Boolean).length;

/** Chunk sentences into scenes of at most the level's sentence/word budget. */
export function chunkSentences(sentences: string[], level: LearnerLevel): string[][] {
  const limit = sceneSentenceLimit(level);
  const chunks: string[][] = [];
  let current: string[] = [];
  let words = 0;
  for (const sentence of sentences) {
    const w = wordCount(sentence);
    if (current.length > 0 && (current.length >= limit.sentences || words + w > limit.words)) {
      chunks.push(current);
      current = [];
      words = 0;
    }
    current.push(sentence);
    words += w;
  }
  if (current.length) chunks.push(current);
  return chunks;
}

function glossDensityFor(state: ProgressState): "full" | "light" {
  if (state.profile?.gloss) return state.profile.gloss;
  const level = currentLevel(state);
  return level === "A1" || level === "A2" ? "full" : "light";
}

function optionGroups(state: ProgressState, currentEpisodeId: string): EpisodeOptionGroup[] {
  const ordered = orderSeasons(seasons, state.profile ?? null);
  return [
    ...ordered.map((season) => ({
      id: season.id,
      label: season.titleFr,
      emoji: season.emoji,
      episodes: season.chapters.map((ch) => ({
        id: chapterEpisodeId(ch.id),
        label: `${ch.n}. ${ch.titleFr}`,
        emoji: ch.emoji,
        done: Boolean(state.seasonChapters?.[ch.id]?.done),
        current: chapterEpisodeId(ch.id) === currentEpisodeId,
      })),
    })),
    {
      id: "saison-1",
      label: "Saison 1 — Paris",
      emoji: "🦊",
      episodes: stories.map((story, i) => ({
        id: storyEpisodeId(story.id),
        label: `${i + 1}. ${story.titleFr}`,
        emoji: story.emoji,
        done: Boolean(state.stories?.[story.id]?.done),
        current: storyEpisodeId(story.id) === currentEpisodeId,
      })),
    },
  ];
}

function tenseNotesIn(chapter: Chapter, text: string): TenseNote[] {
  const lower = text.toLowerCase();
  return chapter.tenses.filter((t) => lower.includes(t.form.toLowerCase()));
}

/* ---------------- format derivation (rotation, not lessons) ---------------- */

const CALL_RE = /téléphone|appel|allô|recrut|agence|sonn/i;
const EMAIL_RE = /e-?mail|courriel|message|lettre|contrat|formulaire|document|CV\b|écrit/i;
const SIGN_RE = /panneau|menu|affiche|gare|RER|métro|horaire|prix|ticket|station|porte|enseigne/i;

function dialogueFormat(
  context: string,
  speaker: string,
  text: string,
  cycle: number,
): "chat" | "call" | "email" {
  if (/e-?mail|courriel/i.test(`${context} ${text}`)) return "email";
  const isCall = /allô|téléphone|appel/i.test(text)
    || CALL_RE.test(speaker)
    || (CALL_RE.test(context) && /\bvous\b|allô/i.test(text));
  // Loop variation: on later cycles some chats become calls and back.
  if (cycle % 2 === 1 && /\blina\b|ami|sophie|yassine/i.test(speaker)) return "call";
  return isCall ? "call" : "chat";
}

function narrationFormat(
  text: string,
  counts: Record<string, number>,
): "narration" | "email" | "sign" {
  if (EMAIL_RE.test(text) && (counts.email ?? 0) < 1) return "email";
  if (SIGN_RE.test(text) && (counts.sign ?? 0) < 1) return "sign";
  return "narration";
}

/** Weak/due SRS phrases that can resurface as an echo scene in a story. */
export function weakStoryPhrases(
  state: ProgressState,
  now: number = Date.now(),
): { id: string; front: string; back: string; backDarija?: string; source?: string }[] {
  return Object.values(state.srs ?? {})
    .filter((e) => e.kind === "phrase" && (e.dueAt <= now || (e.lapses ?? 0) > 0 || e.box <= 1))
    .sort((a, b) =>
      (b.lapses ?? 0) - (a.lapses ?? 0) || a.dueAt - b.dueAt || a.front.localeCompare(b.front))
    .map((e) => ({ id: e.id, front: e.front, back: e.back, backDarija: e.backDarija, source: e.source }));
}

const FUNNY_OPTION = {
  text: "Je souris : « Un café d'abord, on réfléchit après ! » 😅",
  good: false,
  funny: true,
  outcome: {
    darija: "Koulchi kaydha9! Adam kaychreb 9ahwa, kaytneffes… w men be3d kaydir l7aja s7i7a. 😄",
    english: "Everyone laughs! Adam drinks a coffee, breathes… then does the right thing. 😄",
    francais: "Tout le monde rit ! Adam boit un café, respire… puis il fait la bonne chose. 😄",
  } as TriText,
};

interface SceneDraft {
  step: EpisodeStep;
  character: string;
  emoji: string;
}

function finalizeScenes(
  state: ProgressState,
  args: {
    episodeId: string;
    source: EpisodeSource;
    sourceId: string;
    seasonId?: string;
    titleFr: string;
    level: LearnerLevel;
    cycle: number;
    drafts: SceneDraft[];
  },
): EpisodeFeedCard[] {
  const order = storyStreamOrder(state);
  const orderIndex = Math.max(0, order.indexOf(args.episodeId));
  const gradient = STORY_GRADIENTS[(orderIndex + args.cycle) % STORY_GRADIENTS.length];
  const glossDensity = glossDensityFor(state);
  return args.drafts.map(({ step, character, emoji }, index) => ({
    id: `episode:${args.episodeId}:c${args.cycle}:${index}:${step.type}`,
    kind: "episode" as const,
    itemId: `${args.episodeId}:${index}`,
    emoji,
    gradient,
    shareText: `📖 ${args.titleFr} (${index + 1}/${args.drafts.length})`,
    episodeId: args.episodeId,
    source: args.source,
    sourceId: args.sourceId,
    seasonId: args.seasonId,
    index,
    total: args.drafts.length,
    cycle: args.cycle,
    format: step.format,
    titleFr: args.titleFr,
    level: args.level,
    glossDensity,
    character,
    characterEmoji: characterEmoji(character, emoji),
    step,
  }));
}

/** Phrase scenes: 3 key phrases (rotating on loop) + occasional weak echo. */
function phraseDrafts(
  state: ProgressState,
  episodeId: string,
  keyPhrases: StoryPhrase[],
  cycle: number,
  now: number,
): SceneDraft[] {
  const drafts: SceneDraft[] = [];
  const offset = keyPhrases.length ? (cycle * 3) % keyPhrases.length : 0;
  const rotated = [...keyPhrases.slice(offset), ...keyPhrases.slice(0, offset)];
  const chosen = rotated.slice(0, 3);
  chosen.forEach((phrase, i) => {
    drafts.push({
      step: { type: "phrase", format: "phrase", phrase, part: i + 1, totalParts: chosen.length },
      character: "Adam",
      emoji: "🔑",
    });
  });
  // Echo: a weak/due phrase resurfaces inside every other story.
  const hash = [...episodeId].reduce((n, ch) => n + ch.charCodeAt(0), 0);
  if (hash % 2 === 0) {
    const weak = weakStoryPhrases(state, now)
      .find((w) => !chosen.some((p) => p.fr.toLowerCase() === w.front.toLowerCase()));
    if (weak) {
      drafts.push({
        step: {
          type: "phrase",
          format: "phrase",
          phrase: { fr: weak.front, darija: weak.backDarija ?? weak.back, english: weak.back },
          part: chosen.length + 1,
          totalParts: chosen.length + 1,
          echo: true,
        },
        character: "Lina",
        emoji: "🔁",
      });
    }
  }
  return drafts;
}

function cliffhangerDraft(
  state: ProgressState,
  episodeId: string,
  reviewCount: number,
  extension?: { line: string; question: string; answerHint: TriText },
): SceneDraft {
  const nextId = nextInStoryStream(state, episodeId).episodeId;
  const nextTitle = episodeTitle(nextId);
  return {
    step: {
      type: "cliffhanger",
      format: "cliffhanger",
      cliffhanger: {
        darija: `W daba… chno ghadi yw9e3? 😱 L'histoire jaya: « ${nextTitle} ». Swipe, hiya ghir moraha!`,
        english: `And now… what happens next? 😱 Next story: "${nextTitle}". Swipe — it's right after this!`,
        francais: `Et maintenant… que va-t-il se passer ? 😱 Prochaine histoire : « ${nextTitle} ». Swipe, elle est juste après !`,
      },
      nextEpisodeId: nextId,
      nextTitle,
      reviewCount,
      ...(extension ? { extension } : {}),
    },
    character: "Lina",
    emoji: "😱",
  };
}

function buildChapterScenes(
  state: ProgressState,
  season: Season,
  chapter: Chapter,
  cycle: number,
  now: number,
): EpisodeFeedCard[] {
  const episodeId = chapterEpisodeId(chapter.id);
  const level = currentLevel(state);
  const drafts: SceneDraft[] = [];
  const formatCounts: Record<string, number> = {};
  const push = (draft: SceneDraft) => {
    formatCounts[draft.step.format] = (formatCounts[draft.step.format] ?? 0) + 1;
    drafts.push(draft);
  };

  push({
    step: {
      type: "title",
      format: "title",
      hook: chapter.scene,
      seasonTitle: season.titleFr,
      chapterLabel: `${season.emoji} ${season.titleFr} · Chapitre ${chapter.n}/6 · ${chapterLevel(chapter)}`,
      characters: season.characters,
      optionGroups: optionGroups(state, episodeId),
      ...(level === "B1" || level === "B2" ? { extension: chapter.extension } : {}),
    },
    character: season.characters[1] ?? "Adam",
    emoji: chapter.emoji,
  });

  const narration = (paragraphIndex: number) => {
    const text = chapter.paragraphs[paragraphIndex];
    if (!text) return;
    for (const sentences of chunkSentences(splitSentences(text), level)) {
      const sceneText = sentences.join(" ");
      push({
        step: {
          type: "narration",
          format: narrationFormat(sceneText, formatCounts),
          sentences,
          text: sceneText,
          paragraphIndex,
          tenseNotes: tenseNotesIn(chapter, sceneText),
          glossary: chapter.vocab.map((v) => ({ word: v.fr, darija: v.darija, english: v.english })),
        },
        character: "Adam",
        emoji: "📖",
      });
    }
  };

  const dialogue = (lineIndex: number) => {
    const line = chapter.dialogue[lineIndex];
    if (!line) return;
    const formalChunks = chunkSentences(splitSentences(line.formal), level);
    const oralSentences = splitSentences(line.oral);
    const oralChunks = chunkSentences(oralSentences, level);
    formalChunks.forEach((sentences, i) => {
      const formal = sentences.join(" ");
      const oral = oralChunks.length === formalChunks.length
        ? oralChunks[i].join(" ")
        : i === 0 ? line.oral : oralizeQuote(formal);
      push({
        step: {
          type: "dialogue",
          format: dialogueFormat(`${chapter.titleFr} ${chapter.scene.francais}`, line.speaker, formal, cycle),
          speaker: line.speaker,
          formal,
          oral,
          darija: line.darija,
          english: line.english,
          register: line.register,
          tenseNotes: tenseNotesIn(chapter, `${formal} ${oral}`),
        },
        character: line.speaker,
        emoji: characterEmoji(line.speaker, season.emoji),
      });
    });
  };

  const decision = (decisionIndex: number) => {
    const authored = chapter.decisions[decisionIndex];
    if (!authored) return;
    const key = `${episodeId}:decision-${decisionIndex}`;
    const withFunny = decisionIndex === 0;
    const options = [
      ...authored.options.map((o) => ({ text: o.text, good: Boolean(o.good) })),
      ...(withFunny ? [{ text: FUNNY_OPTION.text, good: false, funny: true }] : []),
    ];
    push({
      step: {
        type: "decision",
        format: "decision",
        key,
        promptFr: authored.promptFr,
        prompt: authored.prompt,
        options,
      },
      character: "Adam",
      emoji: "🤔",
    });
    push({
      step: {
        type: "consequence",
        format: "consequence",
        key: `${episodeId}:consequence-${decisionIndex}`,
        decisionKey: key,
        promptFr: authored.promptFr,
        outcomes: [
          ...authored.options.map((o) => ({
            text: o.text,
            outcome: o.outcome,
            good: Boolean(o.good),
          })),
          ...(withFunny
            ? [{ text: FUNNY_OPTION.text, outcome: FUNNY_OPTION.outcome, good: false, funny: true }]
            : []),
        ],
      },
      character: "Lina",
      emoji: "🦊",
    });
  };

  // Interleaved so the surface keeps changing: read → talk → choose → read…
  narration(0);
  dialogue(0);
  dialogue(1);
  decision(0);
  narration(1);
  dialogue(2);
  narration(2);
  decision(1);
  dialogue(3);
  for (let i = 3; i < chapter.paragraphs.length; i++) narration(i);
  for (let i = 4; i < chapter.dialogue.length; i++) dialogue(i);
  for (let i = 2; i < chapter.decisions.length; i++) decision(i);

  for (const draft of phraseDrafts(state, episodeId, chapter.keyPhrases, cycle, now)) push(draft);
  push(cliffhangerDraft(
    state,
    episodeId,
    chapter.keyPhrases.length + chapter.vocab.length,
    level === "B1" || level === "B2" ? chapter.extension : undefined,
  ));

  return finalizeScenes(state, {
    episodeId,
    source: "chapter",
    sourceId: chapter.id,
    seasonId: season.id,
    titleFr: chapter.titleFr,
    level: chapterLevel(chapter),
    cycle,
    drafts,
  });
}

function formalizeQuote(text: string): string {
  return swapAll(text, [
    [/\bt'as\b/gi, "tu as"],
    [/\bt'es\b/gi, "tu es"],
    [/\bchuis\b/gi, "je suis"],
    [/\by'a\b/gi, "il y a"],
    [/\bben\b/gi, "eh bien"],
    [/\bdu coup\b/gi, "donc"],
  ]);
}
function oralizeQuote(text: string): string {
  return swapAll(text, [
    [/\btu as\b/gi, "t'as"],
    [/\btu es\b/gi, "t'es"],
    [/\bje suis\b/gi, "chuis"],
    [/\bil y a\b/gi, "y'a"],
    [/\beh bien\b/gi, "ben"],
  ]);
}

function buildStoryScenes(
  state: ProgressState,
  storyId: string,
  cycle: number,
  now: number,
): EpisodeFeedCard[] {
  const story = stories.find((s) => s.id === storyId) ?? stories[0];
  const episodeId = storyEpisodeId(story.id);
  const level = currentLevel(state);
  const drafts: SceneDraft[] = [];
  const formatCounts: Record<string, number> = {};
  const push = (draft: SceneDraft) => {
    formatCounts[draft.step.format] = (formatCounts[draft.step.format] ?? 0) + 1;
    drafts.push(draft);
  };
  const storyIndex = stories.findIndex((s) => s.id === story.id);

  push({
    step: {
      type: "title",
      format: "title",
      hook: {
        darija: story.titleDarija,
        english: story.titleEn,
        francais: "Une histoire fictive avec Adam à Paris, en français facile.",
      },
      seasonTitle: "Saison 1 — Adam à Paris (histoires fictives)",
      chapterLabel: `🦊 Saison 1 · Histoire ${storyIndex + 1}/12 · A1/A2`,
      characters: ["Adam", "Lina"],
      optionGroups: optionGroups(state, episodeId),
    },
    character: "Lina",
    emoji: story.emoji,
  });

  const register: TriText = {
    darija: "رسمي مع ناس الخدمة والإدارة؛ شفوي مع الصحاب والزملاء في الخدمة.",
    english: "Formal with work/admin people; spoken with friends and colleagues.",
    francais: "Formel au travail et à l'administration ; oral avec les amis et collègues.",
  };

  // Parse each paragraph in order: narration fragments and « quoted »
  // dialogue become alternating bite-size scenes.
  const lightChoice = () => {
  // One light choice: what does Adam say? (key phrases + a funny option;
  // swiping past it is fine — the consequence narrates the best line.)
  const [first, second] = story.keyPhrases;
  if (first && second) {
    const key = `${episodeId}:decision-0`;
    push({
      step: {
        type: "decision",
        format: "decision",
        key,
        promptFr: "Adam doit répondre. Qu'est-ce qu'il dit ?",
        prompt: {
          darija: "Adam khasso yjawb. Chno ghadi ygoul? Khtar — wla swipe, l'histoire ghadi tkammel.",
          english: "Adam has to answer. What does he say? Choose — or swipe, the story continues.",
          francais: "Adam doit répondre. Que dit-il ? Choisis — ou swipe, l'histoire continue.",
        },
        options: [
          { text: first.fr, good: true },
          { text: second.fr, good: false },
          { text: FUNNY_OPTION.text, good: false, funny: true },
        ],
      },
      character: "Adam",
      emoji: "🤔",
    });
    push({
      step: {
        type: "consequence",
        format: "consequence",
        key: `${episodeId}:consequence-0`,
        decisionKey: key,
        promptFr: "Adam doit répondre. Qu'est-ce qu'il dit ?",
        outcomes: [
          {
            text: first.fr,
            good: true,
            outcome: {
              darija: `« ${first.fr} » — ${first.darija} L'histoire katkamal!`,
              english: `"${first.fr}" — ${first.english} The story goes on!`,
              francais: `« ${first.fr} » — c'est la phrase de l'histoire. Elle continue !`,
            },
          },
          {
            text: second.fr,
            good: false,
            outcome: {
              darija: `« ${second.fr} » — ${second.darija} Phrase zwina hta hiya, w l'histoire katkamal.`,
              english: `"${second.fr}" — ${second.english} A good phrase too, and the story goes on.`,
              francais: `« ${second.fr} » — une bonne phrase aussi, et l'histoire continue.`,
            },
          },
          { text: FUNNY_OPTION.text, outcome: FUNNY_OPTION.outcome, good: false, funny: true },
        ],
      },
      character: "Lina",
      emoji: "🦊",
    });
  }

  };

  let quoteCount = 0;
  story.paragraphs.forEach((paragraph, paragraphIndex) => {
    const parts = paragraph.split(/(«[^»]+»)/g).filter((p) => p.trim());
    parts.forEach((part, partIndex) => {
      const quote = /^«\s*([^»]+?)\s*»$/.exec(part.trim());
      if (!quote) {
        for (const sentences of chunkSentences(splitSentences(part), level)) {
          const sceneText = sentences.join(" ");
          push({
            step: {
              type: "narration",
              format: narrationFormat(sceneText, formatCounts),
              sentences,
              text: sceneText,
              paragraphIndex,
              tenseNotes: [],
              glossary: story.glossary,
            },
            character: "Adam",
            emoji: "📖",
          });
        }
        return;
      }
      const around = `${parts[partIndex - 1] ?? ""} ${parts[partIndex + 1] ?? ""}`;
      const speaker = /\blina\b/i.test(around)
        ? "Lina"
        : /\badam\b/i.test(around)
          ? "Adam"
          : quoteCount % 2 === 0 ? "Lina" : "Adam";
      quoteCount += 1;
      const text = quote[1].trim();
      for (const sentences of chunkSentences(splitSentences(text), level)) {
        const chunk = sentences.join(" ");
        push({
          step: {
            type: "dialogue",
            format: dialogueFormat(`${story.titleFr} ${around}`, speaker, chunk, cycle),
            speaker,
            formal: formalizeQuote(chunk),
            oral: oralizeQuote(chunk),
            darija: story.titleDarija,
            english: story.titleEn,
            register,
            tenseNotes: [],
          },
          character: speaker,
          emoji: characterEmoji(speaker, story.emoji),
        });
      }
    });
    if (paragraphIndex === 1) lightChoice();
  });

  for (const draft of phraseDrafts(state, episodeId, story.keyPhrases, cycle, now)) push(draft);
  push(cliffhangerDraft(state, episodeId, story.keyPhrases.length + story.glossary.length));

  return finalizeScenes(state, {
    episodeId,
    source: "story",
    sourceId: story.id,
    titleFr: story.titleFr,
    level: "A1",
    cycle,
    drafts,
  });
}

export interface BuildStoryOptions {
  cycle?: number;
  now?: number;
}

/** Build one story as bite-size reading scenes (title → … → cliffhanger). */
export function buildEpisode(
  state: ProgressState,
  episodeId: string,
  options: BuildStoryOptions = {},
): EpisodeFeedCard[] {
  const cycle = Math.max(0, Math.floor(options.cycle ?? 0));
  const now = options.now ?? Date.now();
  const parsed = parseEpisodeId(episodeId);
  if (parsed?.source === "chapter") {
    const found = chapterById(parsed.id);
    if (found) return buildChapterScenes(state, found.season, found.chapter, cycle, now);
  }
  if (parsed?.source === "story") return buildStoryScenes(state, parsed.id, cycle, now);
  return buildEpisode(state, defaultEpisodeId(state), options);
}

export interface StoryStreamOptions extends BuildStoryOptions {
  startEpisodeId?: string;
  /** how many consecutive stories to materialise (append more as he reads) */
  storyCount?: number;
}

/**
 * Materialise the next `storyCount` stories of the infinite stream,
 * starting at `startEpisodeId` (default: resume / next unfinished).
 * Stories flow seamlessly: cliffhanger scene → next title scene.
 */
export function buildStoryStream(
  state: ProgressState,
  options: StoryStreamOptions = {},
): EpisodeFeedCard[] {
  const storyCount = Math.max(1, Math.floor(options.storyCount ?? 3));
  let episodeId = options.startEpisodeId && episodeExists(options.startEpisodeId)
    ? options.startEpisodeId
    : defaultEpisodeId(state);
  let cycle = Math.max(0, Math.floor(options.cycle ?? state.scrollEpisode?.cycle ?? 0));
  const cards: EpisodeFeedCard[] = [];
  for (let i = 0; i < storyCount; i++) {
    cards.push(...buildEpisode(state, episodeId, { cycle, now: options.now }));
    const next = nextInStoryStream(state, episodeId);
    episodeId = next.episodeId;
    if (next.wrapped) cycle += 1;
  }
  return cards;
}

/** Decision scene keys in a story (optional choices — never gates). */
export function episodeDecisionKeys(cards: EpisodeFeedCard[]): string[] {
  return cards
    .filter((c) => c.step.type === "decision")
    .map((c) => (c.step as { key: string }).key);
}

/**
 * Reading score for a finished story: finishing the reading is the win;
 * choices only nudge the stars. No choice at all still earns a good score.
 */
export function storyReadingScore(
  decisions: Record<string, number>,
  cards: EpisodeFeedCard[],
): { answered: number; correct: number; pct: number; stars: number } {
  const decisionCards = cards.filter((c) => c.step.type === "decision");
  let answered = 0;
  let correct = 0;
  for (const card of decisionCards) {
    if (card.step.type !== "decision") continue;
    const pick = decisions[card.step.key];
    if (pick === undefined) continue;
    answered += 1;
    if (card.step.options[pick]?.good) correct += 1;
  }
  const pct = answered === 0
    ? 85
    : Math.round(70 + (correct / answered) * 30);
  return { answered, correct, pct, stars: starsForScore(pct) };
}

/** Save a phrase scene into the unified SRS (idempotent by phrase text). */
export function enrollStoryPhrase(
  state: ProgressState,
  phrase: StoryPhrase,
  source: string,
  now: number = Date.now(),
): ProgressState {
  const slug = phrase.fr.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "").slice(0, 80);
  return enroll(state, [{
    id: `phrase:story-reading:${slug}`,
    kind: "phrase",
    front: phrase.fr,
    back: phrase.english, backDarija: phrase.darija,
    source: `📖 ${source}`,
  }], now);
}

export function storyPhraseSaved(state: ProgressState, phrase: StoryPhrase): boolean {
  const front = phrase.fr.toLowerCase();
  return Object.values(state.srs ?? {}).some(
    (e) => e.kind === "phrase" && e.front.toLowerCase() === front,
  );
}

/**
 * Finish a story: sync Seasons/story progress (best/stars, sessions once),
 * enrol review phrases + vocab into the unified SRS, count the finished
 * story in today's reading progress, and stamp the resume pointer. The
 * stream itself never stops — the next story is already queued after the
 * cliffhanger scene. Replays never double-count sessions.
 */
export function completeEpisode(
  state: ProgressState,
  episodeId: string,
  pct: number,
  now: number = Date.now(),
): { state: ProgressState; firstCompletion: boolean; reviewCount: number } {
  const parsed = parseEpisodeId(episodeId);
  const cleanPct = Math.min(100, Math.max(0, Math.round(pct)));
  let next = state;
  let firstCompletion = false;
  let reviewCount = 0;
  let title = episodeTitle(episodeId);

  if (parsed?.source === "chapter") {
    const found = chapterById(parsed.id);
    if (found) {
      const { chapter } = found;
      title = chapter.titleFr;
      const prev = state.seasonChapters?.[chapter.id];
      firstCompletion = !prev?.done;
      const items = [
        ...chapter.keyPhrases.map((kp, i) => ({
          id: `phrase:${chapter.id}:kp${i}`,
          kind: "phrase" as const,
          front: kp.fr,
          back: kp.english, backDarija: kp.darija,
          source: chapter.titleFr,
        })),
        ...chapter.vocab.map((v) => ({
          id: `phrase:${chapter.id}:${v.fr.toLowerCase()}`,
          kind: "phrase" as const,
          front: v.fr,
          back: v.english, backDarija: v.darija, backFr: v.defFr,
          source: chapter.titleFr,
        })),
      ];
      reviewCount = items.length;
      next = enroll(next, items, now);
      next = {
        ...next,
        seasonChapters: {
          ...(next.seasonChapters ?? {}),
          [chapter.id]: {
            best: Math.max(prev?.best ?? 0, cleanPct),
            done: true,
            stars: Math.max(prev?.stars ?? 0, starsForScore(cleanPct)),
          },
        },
        sessionsDone: next.sessionsDone + (firstCompletion ? 1 : 0),
      };
    }
  } else if (parsed?.source === "story") {
    const story = stories.find((s) => s.id === parsed.id);
    if (story) {
      title = story.titleFr;
      const prev = state.stories?.[story.id];
      firstCompletion = !prev?.done;
      const items = [
        ...story.keyPhrases.map((kp, i) => ({
          id: `phrase:story:${story.id}:kp${i}`,
          kind: "phrase" as const,
          front: kp.fr,
          back: kp.english, backDarija: kp.darija,
          source: story.titleFr,
        })),
        ...story.glossary.map((g) => ({
          id: `phrase:story:${story.id}:${g.word.toLowerCase()}`,
          kind: "phrase" as const,
          front: g.word,
          back: g.english, backDarija: g.darija,
          source: story.titleFr,
        })),
      ];
      reviewCount = items.length;
      next = enroll(next, items, now);
      next = {
        ...next,
        stories: {
          ...(next.stories ?? {}),
          [story.id]: { best: Math.max(prev?.best ?? 0, cleanPct), done: true },
        },
        sessionsDone: next.sessionsDone + (firstCompletion ? 1 : 0),
      };
    }
  }

  const today = dayKey(new Date(now));
  next = withStoryFinished(next, today);
  next = {
    ...next,
    scrollEpisode: next.scrollEpisode?.episodeId === episodeId
      ? { ...next.scrollEpisode, completedAt: next.scrollEpisode.completedAt ?? now, updatedAt: now }
      : next.scrollEpisode,
    lastActivity: { view: "scroll", id: episodeId, title: `📖 ${title}`, at: now, done: true },
    learnedLog: firstCompletion
      ? [...(next.learnedLog ?? []), { day: today, label: title, at: now }].slice(-200)
      : next.learnedLog,
  };
  return { state: next, firstCompletion, reviewCount };
}
