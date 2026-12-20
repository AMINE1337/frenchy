/**
 * 🎬 Scroll Story Mode + 🗣️ Ana kandwi cards — pure generation/grading.
 *
 * Episodes are GENERATED from the existing content, never re-authored:
 * - 36 season chapters (narration paragraphs, dialogue lines, decisions,
 *   roleplay, comprehension question, key phrases);
 * - 12 original stories (paragraphs, quoted dialogue, comprehension
 *   questions reused as decisions, key phrases reused as the Ana answer).
 * Ana cards come from the 15 speaking scripts (NPC prompt -> my answer).
 * No audio anywhere: Amine reads aloud himself.
 */
import { seasons, chapterById } from "../data/seasons";
import { stories } from "../data/stories";
import { speakingScripts, type ScriptLine, type SpeakingScript } from "../data/speaking-scripts";
import type { Chapter, Season, TenseNote, TriText } from "../data/seasons-types";
import { chapterLevel, currentLevel, levelIndex, type LearnerLevel } from "./level";
import { nextChapter, orderSeasons } from "./seasons-logic";
import { fillSlots } from "./speaking";
import { enroll, gradeEntry } from "./guided";
import {
  dayKey,
  starsForScore,
  withMistake,
  withSkillResult,
  type ProgressState,
  type ScrollEpisodeProgress,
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

/* ---------------- Story Mode episodes ---------------- */

export type EpisodeSource = "chapter" | "story";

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

export type EpisodeStep =
  | {
      type: "title";
      hook: TriText;
      seasonTitle: string;
      chapterLabel: string;
      characters: string[];
      optionGroups: EpisodeOptionGroup[];
      extension?: { line: string; question: string; answerHint: TriText };
    }
  | {
      type: "narration";
      text: string;
      chunks: string[];
      paragraphIndex: number;
      tenseNotes: TenseNote[];
      glossary: { word: string; darija: string; english: string }[];
    }
  | {
      type: "dialogue";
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
      key: string;
      promptFr: string;
      prompt: TriText;
      options: { text: string; good: boolean }[];
    }
  | {
      type: "consequence";
      key: string;
      decisionKey: string;
      promptFr: string;
      outcomes: { text: string; outcome: TriText; good: boolean }[];
    }
  | {
      type: "ana";
      key: string;
      npc: string;
      npcLine: string;
      prompt: TriText;
      modelFormal: string;
      modelOral: string;
      correction: TriText;
      options: string[];
      answer: string;
      keywordGroups: string[][];
      tenseMarkers: string[];
      polite: "vous" | "tu" | "either";
    }
  | {
      type: "question";
      key: string;
      q: string;
      options: string[];
      answer: number;
      whyDarija: string;
      whyEn: string;
    }
  | {
      type: "keyPhrases";
      phrases: { fr: string; oral?: string; darija: string; english: string }[];
      part: number;
      totalParts: number;
    }
  | {
      type: "end";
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
  index: number;
  total: number;
  titleFr: string;
  level: LearnerLevel;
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

const CHARACTER_EMOJI: [RegExp, string][] = [
  [/khaoula/i, "🧕"],
  [/amine/i, "🧑"],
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

function sentenceChunks(text: string): string[] {
  const parts = text.match(/[^.!?…]+[.!?…]+[»"]?|\S[^.!?…]*$/g) ?? [text];
  return parts.map((p) => p.trim()).filter(Boolean);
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

/** Next episode in the connected order (season -> next season -> Saison 1). */
export function nextEpisodeId(episodeId: string): string {
  const parsed = parseEpisodeId(episodeId);
  if (!parsed) return chapterEpisodeId(seasons[0].chapters[0].id);
  if (parsed.source === "story") {
    const idx = stories.findIndex((s) => s.id === parsed.id);
    return idx >= 0 && idx + 1 < stories.length
      ? storyEpisodeId(stories[idx + 1].id)
      : chapterEpisodeId(seasons[0].chapters[0].id);
  }
  const found = chapterById(parsed.id);
  if (!found) return chapterEpisodeId(seasons[0].chapters[0].id);
  const chapterIdx = found.season.chapters.findIndex((c) => c.id === parsed.id);
  if (chapterIdx + 1 < found.season.chapters.length) {
    return chapterEpisodeId(found.season.chapters[chapterIdx + 1].id);
  }
  const seasonIdx = seasons.findIndex((s) => s.id === found.season.id);
  if (seasonIdx + 1 < seasons.length) {
    return chapterEpisodeId(seasons[seasonIdx + 1].chapters[0].id);
  }
  return storyEpisodeId(stories[0].id);
}

export function episodeTitle(episodeId: string): string {
  const parsed = parseEpisodeId(episodeId);
  if (!parsed) return "Histoire";
  if (parsed.source === "chapter") return chapterById(parsed.id)?.chapter.titleFr ?? "Chapitre";
  return stories.find((s) => s.id === parsed.id)?.titleFr ?? "Histoire";
}

/**
 * Default episode: resume the saved one at its exact card, otherwise the
 * next unfinished chapter on the learner's path, otherwise Saison 1.
 */
export function defaultEpisodeId(state: ProgressState): string {
  const saved = state.scrollEpisode;
  if (saved && episodeExists(saved.episodeId) && !saved.completedAt) return saved.episodeId;
  const next = nextChapter(seasons, state);
  const candidate = next
    ? chapterEpisodeId(next.chapter.id)
    : (() => {
        const story = stories.find((s) => !state.stories?.[s.id]?.done);
        return story ? storyEpisodeId(story.id) : chapterEpisodeId(seasons[0].chapters[0].id);
      })();
  // A just-completed episode never reopens at its end card, even if the
  // chapter sync was interrupted before Seasons progress landed.
  if (saved?.completedAt && candidate === saved.episodeId) return nextEpisodeId(candidate);
  return candidate;
}

function tenseNotesIn(chapter: Chapter, text: string): TenseNote[] {
  const lower = text.toLowerCase();
  return chapter.tenses.filter((t) => lower.includes(t.form.toLowerCase()));
}

function buildChapterEpisode(state: ProgressState, season: Season, chapter: Chapter): EpisodeFeedCard[] {
  const episodeId = chapterEpisodeId(chapter.id);
  const level = currentLevel(state);
  const rng = seededRng(episodeId);
  const steps: { step: EpisodeStep; character: string; emoji: string }[] = [];
  const push = (step: EpisodeStep, character = "Amine", emoji = chapter.emoji) =>
    steps.push({ step, character, emoji });

  push({
    type: "title",
    hook: chapter.scene,
    seasonTitle: season.titleFr,
    chapterLabel: `${season.emoji} ${season.titleFr} · Chapitre ${chapter.n}/6 · ${chapterLevel(chapter)}${level === "B1" || level === "B2" ? ` · 🚀 ${level}` : ""}`,
    characters: season.characters,
    optionGroups: optionGroups(state, episodeId),
    ...(level === "B1" || level === "B2" ? { extension: chapter.extension } : {}),
  }, season.characters[1] ?? "Amine", chapter.emoji);

  const narration = (paragraphIndex: number) => {
    const text = chapter.paragraphs[paragraphIndex];
    if (!text) return;
    push({
      type: "narration",
      text,
      chunks: sentenceChunks(text),
      paragraphIndex,
      tenseNotes: tenseNotesIn(chapter, text),
      glossary: chapter.vocab.map((v) => ({ word: v.fr, darija: v.darija, english: v.english })),
    }, "Amine", "📖");
  };
  const dialogue = (lineIndex: number) => {
    const line = chapter.dialogue[lineIndex];
    if (!line) return;
    push({
      type: "dialogue",
      speaker: line.speaker,
      formal: line.formal,
      oral: line.oral,
      darija: line.darija,
      english: line.english,
      register: line.register,
      tenseNotes: tenseNotesIn(chapter, `${line.formal} ${line.oral}`),
    }, line.speaker, characterEmoji(line.speaker, season.emoji));
  };

  narration(0);
  dialogue(0);
  dialogue(1);
  narration(1);
  dialogue(2);
  dialogue(3);
  narration(2);
  chapter.decisions.slice(0, 2).forEach((decision, i) => {
    const key = `decision-${i}`;
    push({
      type: "decision",
      key,
      promptFr: decision.promptFr,
      prompt: decision.prompt,
      options: decision.options.map((o) => ({ text: o.text, good: Boolean(o.good) })),
    }, "Amine", "🤔");
    push({
      type: "consequence",
      key: `consequence-${i}`,
      decisionKey: key,
      promptFr: decision.promptFr,
      outcomes: decision.options.map((o) => ({
        text: o.text,
        outcome: o.outcome,
        good: Boolean(o.good),
      })),
    }, "Khaoula", "🦊");
  });
  if (chapter.paragraphs[3]) narration(3);

  const rp = chapter.roleplay;
  const anaDistractors = [
    wrongRegisterVersion(rp.modelFormal, rp.modelOral),
    wrongTenseVersion(rp.modelFormal, "mixte"),
  ].filter((d, i, arr) => d !== rp.modelFormal && arr.indexOf(d) === i);
  push({
    type: "ana",
    key: "ana",
    npc: rp.npc,
    npcLine: rp.npcLine,
    prompt: rp.prompt,
    modelFormal: rp.modelFormal,
    modelOral: rp.modelOral,
    correction: rp.correction,
    options: shuffleWith([rp.modelFormal, ...anaDistractors.slice(0, 2)], rng),
    answer: rp.modelFormal,
    keywordGroups: rp.keywordGroups,
    tenseMarkers: rp.tenseMarkers,
    polite: rp.polite,
  }, rp.npc, characterEmoji(rp.npc, "🗣️"));

  const question = chapter.questions[Math.min(levelIndex(level), chapter.questions.length - 1)];
  push({
    type: "question",
    key: "question",
    q: question.q,
    options: question.options,
    answer: question.answer,
    whyDarija: question.whyDarija,
    whyEn: question.whyEn,
  }, "Khaoula", "🎯");

  const half = Math.ceil(chapter.keyPhrases.length / 2);
  [chapter.keyPhrases.slice(0, half), chapter.keyPhrases.slice(half)].forEach((phrases, i) => {
    if (!phrases.length) return;
    push({ type: "keyPhrases", phrases, part: i + 1, totalParts: 2 }, "Amine", "🔑");
  });

  const nextId = nextEpisodeId(episodeId);
  const nextTitle = episodeTitle(nextId);
  push({
    type: "end",
    cliffhanger: {
      darija: `L'histoire ma salatch… L'épisode jay: « ${nextTitle} ». Ach ghadi yw9e3 l Amine?`,
      english: `The story isn't over… Next episode: "${nextTitle}". What happens to Amine?`,
      francais: `L'histoire continue… Prochain épisode : « ${nextTitle} ». Que va-t-il arriver à Amine ?`,
    },
    nextEpisodeId: nextId,
    nextTitle,
    reviewCount: chapter.keyPhrases.length + chapter.vocab.length,
    ...(level === "B1" || level === "B2" ? { extension: chapter.extension } : {}),
  }, "Khaoula", "🎬");

  return steps.map(({ step, character, emoji }, index) => ({
    id: `episode:${episodeId}:${index}:${step.type}`,
    kind: "episode" as const,
    itemId: `${episodeId}:${index}`,
    emoji,
    gradient: EPISODE_GRADIENT,
    shareText: `🎬 ${chapter.titleFr} — ${season.titleFr} (${index + 1}/${steps.length})`,
    episodeId,
    source: "chapter" as const,
    sourceId: chapter.id,
    seasonId: season.id,
    index,
    total: steps.length,
    titleFr: chapter.titleFr,
    level: chapterLevel(chapter),
    character,
    characterEmoji: characterEmoji(character, emoji),
    step,
  }));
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

function buildStoryEpisode(state: ProgressState, storyId: string): EpisodeFeedCard[] {
  const story = stories.find((s) => s.id === storyId) ?? stories[0];
  const episodeId = storyEpisodeId(story.id);
  const level = currentLevel(state);
  const rng = seededRng(episodeId);
  const steps: { step: EpisodeStep; character: string; emoji: string }[] = [];
  const push = (step: EpisodeStep, character = "Amine", emoji = story.emoji) =>
    steps.push({ step, character, emoji });
  const storyIndex = stories.findIndex((s) => s.id === story.id);

  push({
    type: "title",
    hook: {
      darija: story.titleDarija,
      english: story.titleEn,
      francais: "Une histoire de la vraie vie d'Amine à Paris, en français facile.",
    },
    seasonTitle: "Saison 1 — La vie d'Amine à Paris",
    chapterLabel: `🦊 Saison 1 · Histoire ${storyIndex + 1}/12 · A1/A2`,
    characters: ["Amine", "Khaoula"],
    optionGroups: optionGroups(state, episodeId),
  }, "Khaoula", story.emoji);

  const narration = (paragraphIndex: number) => {
    const text = story.paragraphs[paragraphIndex];
    if (!text) return;
    push({
      type: "narration",
      text,
      chunks: sentenceChunks(text),
      paragraphIndex,
      tenseNotes: [],
      glossary: story.glossary,
    }, "Amine", "📖");
  };
  const quotes = (story.paragraphs.join(" ").match(/«\s*([^»]+?)\s*»/g) ?? [])
    .map((q) => q.replace(/^«\s*|\s*»$/g, "").trim())
    .filter(Boolean);
  const dialogue = (quoteIndex: number) => {
    const quote = quotes[Math.min(quoteIndex, quotes.length - 1)];
    if (!quote) return;
    const speaker = /khaoula/i.test(story.paragraphs.join(" ")) && quoteIndex % 2 === 0 ? "Khaoula" : "Amine";
    push({
      type: "dialogue",
      speaker,
      formal: formalizeQuote(quote),
      oral: oralizeQuote(quote),
      darija: story.titleDarija,
      english: story.titleEn,
      register: {
        darija: "Formel m3a nass dyal khedma w l'administration; oral m3a shab w collègues.",
        english: "Formal with work/admin people; spoken with friends and colleagues.",
        francais: "Formel au travail et à l'administration ; oral avec les amis et collègues.",
      },
      tenseNotes: [],
    }, speaker, characterEmoji(speaker, story.emoji));
  };

  narration(0);
  dialogue(0);
  narration(1);
  dialogue(1);
  narration(2);
  // Comprehension questions become the decisions (consequence = why).
  story.questions.slice(0, 2).forEach((question, i) => {
    const key = `decision-${i}`;
    const prompt: TriText = {
      darija: question.whyDarija,
      english: question.whyEn,
      francais: "Choisis la bonne réponse d'après l'histoire.",
    };
    push({
      type: "decision",
      key,
      promptFr: question.q,
      prompt,
      options: question.options.map((text, oi) => ({ text, good: oi === question.answer })),
    }, "Amine", "🤔");
    push({
      type: "consequence",
      key: `consequence-${i}`,
      decisionKey: key,
      promptFr: question.q,
      outcomes: question.options.map((text, oi) => ({
        text,
        good: oi === question.answer,
        outcome: {
          darija: oi === question.answer ? question.whyDarija : `La, machu hadi. ${question.whyDarija}`,
          english: oi === question.answer ? question.whyEn : `Not this one. ${question.whyEn}`,
          francais: oi === question.answer
            ? "Oui, c'est la bonne réponse dans l'histoire."
            : "Non, ce n'est pas la réponse de l'histoire.",
        },
      })),
    }, "Khaoula", "🦊");
  });
  narration(3);

  const keyPhrase = story.keyPhrases[0];
  const otherPhrases = story.keyPhrases.slice(1, 3).map((p) => p.fr);
  push({
    type: "ana",
    key: "ana",
    npc: "Khaoula",
    npcLine: `Amine, kifach ghadi tgolha b français ? « ${keyPhrase.darija} »`,
    prompt: {
      darija: `Jawb nta b français: ${keyPhrase.darija}`,
      english: `You answer in French: ${keyPhrase.english}`,
      francais: "À toi de répondre en français, avec la phrase de l'histoire.",
    },
    modelFormal: keyPhrase.fr,
    modelOral: oralizeQuote(keyPhrase.fr),
    correction: {
      darija: keyPhrase.darija,
      english: keyPhrase.english,
      francais: "C'est la phrase clé de cette histoire. Répète-la à voix haute.",
    },
    options: shuffleWith([keyPhrase.fr, ...otherPhrases], rng),
    answer: keyPhrase.fr,
    keywordGroups: keyPhrase.fr
      .toLowerCase()
      .replace(/[^\p{L}\p{N}' ]/gu, " ")
      .split(/\s+/)
      .filter((w) => w.length > 3)
      .slice(0, 4)
      .map((w) => [w]),
    tenseMarkers: [],
    polite: "either",
  }, "Khaoula", characterEmoji("Khaoula"));

  const question = story.questions[level === "B1" || level === "B2" ? 3 : 2] ?? story.questions[2];
  push({
    type: "question",
    key: "question",
    q: question.q,
    options: question.options,
    answer: question.answer,
    whyDarija: question.whyDarija,
    whyEn: question.whyEn,
  }, "Khaoula", "🎯");

  const half = Math.ceil(story.keyPhrases.length / 2);
  [story.keyPhrases.slice(0, half), story.keyPhrases.slice(half)].forEach((phrases, i) => {
    if (!phrases.length) return;
    push({ type: "keyPhrases", phrases, part: i + 1, totalParts: 2 }, "Amine", "🔑");
  });

  const nextId = nextEpisodeId(episodeId);
  const nextTitle = episodeTitle(nextId);
  push({
    type: "end",
    cliffhanger: {
      darija: `L'histoire ma salatch… L'épisode jay: « ${nextTitle} ».`,
      english: `The story isn't over… Next episode: "${nextTitle}".`,
      francais: `L'histoire continue… Prochain épisode : « ${nextTitle} ».`,
    },
    nextEpisodeId: nextId,
    nextTitle,
    reviewCount: story.keyPhrases.length + story.glossary.length,
  }, "Khaoula", "🎬");

  return steps.map(({ step, character, emoji }, index) => ({
    id: `episode:${episodeId}:${index}:${step.type}`,
    kind: "episode" as const,
    itemId: `${episodeId}:${index}`,
    emoji,
    gradient: EPISODE_GRADIENT,
    shareText: `🎬 ${story.titleFr} — Saison 1 (${index + 1}/${steps.length})`,
    episodeId,
    source: "story" as const,
    sourceId: story.id,
    index,
    total: steps.length,
    titleFr: story.titleFr,
    level: "A1" as LearnerLevel,
    character,
    characterEmoji: characterEmoji(character, emoji),
    step,
  }));
}

/** Build one full sequential episode (12–18 cards) from existing data. */
export function buildEpisode(state: ProgressState, episodeId: string): EpisodeFeedCard[] {
  const parsed = parseEpisodeId(episodeId);
  if (parsed?.source === "chapter") {
    const found = chapterById(parsed.id);
    if (found) return buildChapterEpisode(state, found.season, found.chapter);
  }
  if (parsed?.source === "story") return buildStoryEpisode(state, parsed.id);
  const fallback = nextChapter(seasons, state);
  return fallback
    ? buildChapterEpisode(state, fallback.season, fallback.chapter)
    : buildStoryEpisode(state, stories[0].id);
}

/** Gated cards that require interaction (or explicit skip) before swiping on. */
export function episodeGateKeys(cards: EpisodeFeedCard[]): string[] {
  return cards
    .filter((c) => c.step.type === "decision" || c.step.type === "ana" || c.step.type === "question")
    .map((c) => (c.step as { key: string }).key);
}

export function episodeScore(
  progress: ScrollEpisodeProgress | null | undefined,
  gateCount: number,
): { answered: number; correct: number; pct: number; stars: number } {
  const answered = progress?.answered ?? 0;
  const correct = progress?.correct ?? 0;
  const pct = gateCount > 0 ? Math.round((correct / gateCount) * 100) : 100;
  return { answered, correct, pct, stars: starsForScore(pct) };
}

/**
 * Finish an episode: sync Seasons/story progress (best/stars, sessions
 * counted once), enrol review phrases + vocab into the unified SRS, and
 * stamp the resume pointer completed. Replays never double-count.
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
          back: kp.english,
          source: chapter.titleFr,
        })),
        ...chapter.vocab.map((v) => ({
          id: `phrase:${chapter.id}:${v.fr.toLowerCase()}`,
          kind: "phrase" as const,
          front: v.fr,
          back: v.english,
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
          back: kp.english,
          source: story.titleFr,
        })),
        ...story.glossary.map((g) => ({
          id: `phrase:story:${story.id}:${g.word.toLowerCase()}`,
          kind: "phrase" as const,
          front: g.word,
          back: g.english,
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
  next = {
    ...next,
    scrollEpisode: next.scrollEpisode?.episodeId === episodeId
      ? { ...next.scrollEpisode, completedAt: next.scrollEpisode.completedAt ?? now, updatedAt: now }
      : next.scrollEpisode,
    lastActivity: { view: "scroll", id: episodeId, title: `🎬 ${title}`, at: now, done: true },
    learnedLog: firstCompletion
      ? [...(next.learnedLog ?? []), { day: today, label: title, at: now }].slice(-200)
      : next.learnedLog,
  };
  return { state: next, firstCompletion, reviewCount };
}
