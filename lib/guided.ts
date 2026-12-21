import type { ProgressState, SrsEntry, SrsKind } from "./storage";
import { dayKey, withMistake } from "./storage";
import { speakingScripts, type ScriptLine, type SpeakingScript } from "../data/speaking-scripts";
import { checkRecall, fillSlots, normalizeFr, shuffleDeterministic } from "./speaking";
import { allWords, wordById } from "../data/content";
import { masterVerbs } from "../data/verb-master";
import { adjectives } from "../data/adjectives";
import { oralEntries } from "../data/oral";
import { seasons, allChapters } from "../data/seasons";
import { grammarLessons } from "../data/grammar";
import { currentLevel, difficultyFor, grammarLevel, levelMastery, sortByLevel, wordLevel, chapterLevel, chapterChallengeLevel, type LearnerLevel } from "./level";

export const DAY_MS = 86_400_000;
export const SRS_LADDER_DAYS = [1, 3, 7, 14, 30];
export const DAILY_REVIEW_CAP = 20;
export type Grade = "again" | "hard" | "good" | "easy";

export function gradeEntry(e: SrsEntry, grade: Grade, now = Date.now()): SrsEntry {
  const box = Math.max(0, Math.min(4, e.box || 0));
  let dueAt: number; let nextBox = box; let lapses = e.lapses || 0;
  if (grade === "again") {
    dueAt = now + 10 * 60_000; nextBox = 0; lapses += 1;
  } else if (grade === "hard") {
    dueAt = now + Math.max(0.5, SRS_LADDER_DAYS[box] / 2) * DAY_MS;
  } else if (grade === "good") {
    dueAt = now + SRS_LADDER_DAYS[box] * DAY_MS;
    nextBox = Math.min(4, box + 1);
  } else {
    dueAt = now + SRS_LADDER_DAYS[Math.min(4, box + 1)] * 1.5 * DAY_MS;
    nextBox = Math.min(4, box + 1);
  }
  return { ...e, box: nextBox, dueAt, lapses, reviews: (e.reviews || 0) + 1, lastReviewedAt: now, lastGrade: grade };
}

export interface EnrollItem { id: string; kind: SrsKind; front: string; back: string; example?: string; source?: string }

export function enroll(state: ProgressState, items: EnrollItem[], now = Date.now()): ProgressState {
  const srs = { ...state.srs };
  const addedIds: string[] = [];
  for (const it of items) {
    if (!it.front?.trim() || srs[it.id]) continue;
    srs[it.id] = { ...it, box: 0, dueAt: now + DAY_MS, lapses: 0, reviews: 0, enrolledAt: now };
    addedIds.push(it.id);
  }
  if (!addedIds.length) return state;
  // Same-day recall: remember what was first learned today.
  const today = dayKey(new Date(now));
  const prev = state.todayLearned?.day === today ? state.todayLearned : { day: today, ids: [], recalledIds: [] };
  return {
    ...state, srs,
    todayLearned: { day: today, ids: [...new Set([...prev.ids, ...addedIds])].slice(0, 200), recalledIds: prev.recalledIds },
  };
}

/** Migrate existing per-section progress into the unified queue (no loss). */
export function migratedSrs(state: ProgressState, now = Date.now()): Record<string, SrsEntry> {
  const srs: Record<string, SrsEntry> = { ...state.srs };
  const add = (it: EnrollItem, box: number, dueAt?: number) => {
    if (srs[it.id]) return;
    srs[it.id] = { ...it, box: Math.max(0, Math.min(4, (box || 1) - 1)), dueAt: dueAt ?? now, lapses: 0, reviews: 0, enrolledAt: now };
  };
  for (const [id, p] of Object.entries(state.words)) {
    const w = wordById.get(id);
    if (w && p.seen > 0) add({ id: `word:${id}`, kind: "word", front: w.fr, back: w.english, example: w.exampleFr }, p.box, p.dueAt);
  }
  for (const [id, p] of Object.entries(state.verbProgress)) {
    const v = masterVerbs.find((x) => x.id === id);
    if (v && p.seen > 0) add({ id: `verb:${id}`, kind: "verb", front: v.infinitive, back: v.english }, p.box, p.dueAt);
  }
  for (const [id, p] of Object.entries(state.adjectiveProgress)) {
    const a = adjectives.find((x) => x.id === id);
    if (a && p.seen > 0) add({ id: `adj:${id}`, kind: "adjective", front: `${a.masc} / ${a.fem}`, back: a.english, example: a.example }, p.box, p.dueAt);
  }
  for (const [key, p] of Object.entries(state.seasonVocab)) {
    if (p.seen > 0) {
      const [chapterId, fr] = key.split(/:(.+)/);
      const ch = allChapters.find((c) => c.id === chapterId);
      const voc = ch?.vocab.find((v) => v.fr.toLowerCase() === (fr || "").toLowerCase());
      if (voc) add({ id: `phrase:${key}`, kind: "phrase", front: voc.fr, back: voc.english, source: ch?.titleFr }, p.box, p.dueAt);
    }
  }
  return srs;
}

export function dueEntries(state: ProgressState, now = Date.now(), cap?: number): SrsEntry[] {
  cap = cap ?? difficultyFor(currentLevel(state)).reviewCap;
  return Object.values(migratedSrs(state, now))
    .filter((e) => e.dueAt <= now)
    .sort((a, b) => (b.lapses - a.lapses) || (a.dueAt - b.dueAt))
    .slice(0, cap);
}
export function dueCount(state: ProgressState, now = Date.now()): number {
  return Object.values(migratedSrs(state, now)).filter((e) => e.dueAt <= now).length;
}
export function forecast(state: ProgressState, now = Date.now()): number[] {
  const all = Object.values(migratedSrs(state, now));
  return Array.from({ length: 7 }, (_, d) => {
    const start = now + d * DAY_MS;
    return all.filter((e) => (d === 0 ? e.dueAt < start + DAY_MS : e.dueAt >= start && e.dueAt < start + DAY_MS)).length;
  });
}
export function forgotten(state: ProgressState): SrsEntry[] {
  return Object.values(migratedSrs(state)).filter((e) => e.lapses >= 2).sort((a, b) => b.lapses - a.lapses);
}

/* ---------- review question generation (varied test types) ---------- */
export type ReviewType = "fr-en" | "en-fr" | "cloze" | "tense" | "formal-oral" | "accord" | "read" | "roleplay";
export interface ReviewQuestion {
  entryId: string; type: ReviewType; prompt: string; hint?: string;
  answer: string; choices: string[]; source?: string;
}
const TYPES_BY_KIND: Record<SrsKind, ReviewType[]> = {
  word: ["fr-en", "en-fr", "cloze", "read"],
  verb: ["fr-en", "tense", "cloze", "roleplay"],
  adjective: ["fr-en", "accord", "en-fr", "cloze"],
  oral: ["formal-oral", "en-fr", "roleplay", "fr-en"],
  phrase: ["cloze", "roleplay", "en-fr", "fr-en"],
};
function shuffle<T>(arr: T[], rng: () => number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const CONTEXTS = [
  "📞 Le recruteur t'appelle : « Bonjour, je vous appelle pour le poste. »",
  "🏦 À la banque, l'employé te demande ce qui s'est passé.",
  "🧑‍🤝‍🧑 Lina te demande : « Alors, raconte ! »",
  "👔 Ton manager te demande un résumé de la journée.",
];
export function contextVariant(e: SrsEntry, seed = 0): string {
  return CONTEXTS[Math.abs(seed + e.front.length) % CONTEXTS.length];
}

export function reviewQuestion(e: SrsEntry, pool: SrsEntry[], rng: () => number = Math.random, level: LearnerLevel = "A1"): ReviewQuestion {
  const style = difficultyFor(level).reviewStyle;
  const all = TYPES_BY_KIND[e.kind];
  const types = style === "recognition" ? all.filter((t) => t === "fr-en" || t === "read" || t === "accord")
    : style === "mixed" ? all
    : all.filter((t) => t !== "fr-en" && t !== "read"); // B1/B2: production first
  const usable = types.length ? types : all;
  const type = usable[(e.reviews || 0) % usable.length];
  const others = shuffle(pool.filter((p) => p.id !== e.id), rng);
  const mkChoices = (answer: string, pick: (p: SrsEntry) => string) =>
    shuffle([answer, ...others.slice(0, 3).map(pick)], rng);
  const base = { entryId: e.id, type, source: e.source };
  switch (type) {
    case "en-fr":
      return { ...base, prompt: `🇬🇧 ${e.back}`, hint: "Kifach katgolha b français?", answer: e.front, choices: mkChoices(e.front, (p) => p.front) };
    case "cloze": {
      const sentence = e.example && e.example.toLowerCase().includes(e.front.split(" / ")[0].toLowerCase())
        ? e.example.replace(new RegExp(e.front.split(" / ")[0].replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"), "___")
        : `${contextVariant(e, e.reviews)} Complète : « ___ » (${e.back})`;
      return { ...base, prompt: sentence, answer: e.front, choices: mkChoices(e.front, (p) => p.front) };
    }
    case "tense": {
      // PC (finished) vs imparfait (background/habit) contrast, rotating by history
      const contrast = (e.reviews || 0) % 2 === 0;
      return contrast
        ? { ...base, prompt: `🟣 Avant, chaque jour, je ___ (${e.front}) — imparfait = habitude/background, machi action salat`, hint: e.back, answer: e.front, choices: mkChoices(e.front, (p) => p.front) }
        : { ...base, prompt: `🟠 Hier, une fois, je ___ (${e.front}) — passé composé = action salat`, hint: e.back, answer: e.front, choices: mkChoices(e.front, (p) => p.front) };
    }
    case "formal-oral": {
      const oral = oralEntries.find((o) => o.id === e.id.replace("oral:", ""));
      return { ...base, prompt: `🗣️ Formel : « ${oral?.written ?? e.front} » — kifach katgal b l'oral?`, answer: oral?.oral ?? e.back, choices: mkChoices(oral?.oral ?? e.back, (p) => p.back) };
    }
    case "accord":
      return { ...base, prompt: `🎨 Une maison ___ (${e.front.split(" / ")[0]})`, hint: e.back, answer: e.front.split(" / ")[1] ?? e.front, choices: mkChoices(e.front.split(" / ")[1] ?? e.front, (p) => p.front.split(" / ")[1] ?? p.front) };
    case "read":
      return { ...base, prompt: `📖 9ra b soutek, puis choisis le sens : « ${e.front} »`, hint: "Lecture à voix haute — pas d'audio, c'est toi la voix.", answer: e.back, choices: mkChoices(e.back, (p) => p.back) };
    case "roleplay":
      return { ...base, prompt: `${contextVariant(e, e.reviews + 1)} Réponds en utilisant : « ${e.front} »`, hint: e.back, answer: e.front, choices: mkChoices(e.front, (p) => p.front) };
    default:
      return { ...base, prompt: `🇫🇷 ${e.front}`, hint: e.example, answer: e.back, choices: mkChoices(e.back, (p) => p.back) };
  }
}

/* ---------- continue / recommendation ---------- */
export interface Recommendation { view: string; id?: string; title: string; reasonDarija: string; reasonEn: string; reasonFr: string }
export function recommendNext(state: ProgressState): Recommendation {
  const path = state.profile?.path;
  const ordered = path
    ? [...seasons.filter((s) => s.path === path), ...seasons.filter((s) => s.path !== path)]
    : seasons;
  const lvl = currentLevel(state);
  // Continue = next activity OF YOUR LEVEL: exact-level grammar alternates
  // with exact-level (or B-challenge) chapters, so switching level changes it.
  const gl = grammarLessons.find((l) => grammarLevel(l) === lvl && !state.grammar[l.id]?.done);
  const doneChapters = Object.values(state.seasonChapters).filter((c) => c.done).length;
  if (gl && doneChapters % 2 === 1) {
    return { view: "lesson", id: gl.id, title: `📐 ${gl.titleFr}`,
      reasonDarija: `Grammaire niveau ${lvl} dyalek`, reasonEn: `Grammar for your ${lvl} level`, reasonFr: `Grammaire de ton niveau ${lvl}` };
  }
  for (const season of ordered) {
    const ch = season.chapters.find((c) => !state.seasonChapters[c.id]?.done &&
      (chapterLevel(c) === lvl || chapterChallengeLevel(c) === lvl));
    if (ch) {
      const chosen = path && season.path === path;
      return {
        view: "chapter", id: ch.id, title: `${season.emoji} ${ch.titleFr}`,
        reasonDarija: chosen ? "Hit khtarti had tri9" : "Chapitre jay f l'histoire",
        reasonEn: chosen ? "Because you chose this path" : "Next chapter in the story",
        reasonFr: chosen ? "Parce que tu as choisi ce parcours" : "Prochain chapitre de l'histoire",
      };
    }
  }
  const weak = (Object.entries(state.skillStats) as [string, { answered: number; correct: number }][])
    .filter(([, v]) => v.answered >= 5)
    .sort((a, b) => a[1].correct / a[1].answered - b[1].correct / b[1].answered)[0];
  const lesson = sortByLevel(grammarLessons, grammarLevel, lvl).find((l) => !state.grammar[l.id]?.done) ?? grammarLessons[0];
  return {
    view: "lesson", id: lesson.id, title: `📐 ${lesson.titleFr}`,
    reasonDarija: weak ? `Hit ${weak[0]} hiya no9tat do3fek` : "Leçon jaya",
    reasonEn: weak ? `Because ${weak[0]} is your weak spot` : "Next lesson",
    reasonFr: weak ? `Parce que ${weak[0]} est ton point faible` : "Prochaine leçon",
  };
}

export function masteredCounts(state: ProgressState) {
  const chapters = Object.values(state.seasonChapters).filter((c) => c.done).length;
  const lessons = Object.values(state.grammar).filter((c) => c.done).length;
  const stories = Object.values(state.stories).filter((c) => c.done).length;
  const words = Object.values(state.words).filter((w) => w.box >= 4).length;
  return { chapters, lessons, stories, words, total: chapters + lessons + stories };
}
/** Real per-level mastery from tagged content (lib/level). */
export function levelProgress(state: ProgressState): { level: string; pct: number }[] {
  return levelMastery(state).map(({ level, pct }) => ({ level, pct }));
}
export function seedPool(state: ProgressState): SrsEntry[] {
  const pool = Object.values(migratedSrs(state));
  if (pool.length >= 4) return pool;
  // brand-new learner: starter items so review/speaking always work
  const lvl = currentLevel(state);
  const exact = allWords.filter((w) => wordLevel(w) === lvl);
  return (exact.length >= 4 ? exact : sortByLevel(allWords, wordLevel, lvl)).slice(0, 12).map((w) => ({
    id: `word:${w.id}`, kind: "word" as const, front: w.fr, back: w.english, example: w.exampleFr,
    box: 0, dueAt: Date.now(), lapses: 0, reviews: 0, enrolledAt: Date.now(),
  }));
}

/* ---------- daily speaking block (Ana scripts, with teeth) ---------- */
export interface SpeakingItem {
  id: string; // phrase:script:<script>:<line>
  script: SpeakingScript;
  line: ScriptLine;
  formal: string;
  oral: string;
}
const PATH_SITUATIONS: Record<string, string[]> = {
  emploi: ["appel", "entretien"], restaurant: ["entretien", "travail"],
  hotel: ["entretien", "travail"], retail: ["entretien", "travail"],
  logistique: ["entretien", "travail"], etudiant: ["entretien", "vie"],
  quotidien: ["vie", "appel"],
};
function daySeed(day: string): number {
  let h = 7;
  for (const ch of day) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h;
}
/** ~8-10 lines/day, weighted by level distance, path/métier, weakness, SRS due/lapses. Deterministic per day. */
export function speakingDailySet(state: ProgressState, day: string, count?: number): SpeakingItem[] {
  const lvl = currentLevel(state);
  const n = count ?? difficultyFor(lvl).speakingExpressions;
  const profile = state.scriptProfile ?? { prenom: "", metier: "", ville: "", experience: "", telephone: "" };
  const slots = {
    prenom: profile.prenom || state.customName?.trim() || state.accountName?.trim().split(" ")[0] || undefined, metier: profile.metier || undefined,
    ville: profile.ville || undefined, experience: profile.experience || undefined,
    telephone: profile.telephone || undefined,
  };
  const situations = PATH_SITUATIONS[state.profile?.path ?? "emploi"] ?? ["appel", "entretien"];
  const now = Date.now();
  const scored = speakingScripts.flatMap((script) => {
    const prog = state.speakingProgress?.[script.id];
    const weak = prog ? (prog.done ? -6 : Math.max(0, 60 - prog.best) / 3) : 4;
    const dailyAcc = prog?.dailyAnswered ? (prog.dailyCorrect ?? 0) / prog.dailyAnswered : 1;
    const scriptScore =
      -Math.abs(["A1", "A2", "B1", "B2"].indexOf(script.level) - ["A1", "A2", "B1", "B2"].indexOf(lvl)) * 5 +
      (situations.includes(script.situation) ? 6 : 0) +
      (script.metier && profile.metier && normalizeFr(script.metier) === normalizeFr(profile.metier) ? 8 : 0) +
      (script.path && state.profile?.path && script.path === state.profile.path ? 8 : 0) +
      weak + (dailyAcc < 0.6 ? 8 : 0);
    return script.lines.map((line, i) => {
      const id = `phrase:script:${script.id}:${line.id}`;
      const srs = state.srs?.[id];
      const srsScore = srs ? (srs.dueAt <= now ? 7 : 0) + Math.min(6, srs.lapses * 2) : 2;
      const mistakeScore = (state.mistakes ?? []).some((m) => m.correct === fillSlots(line.fr, slots)) ? 5 : 0;
      return { script, line, i, score: scriptScore + srsScore + mistakeScore };
    });
  });
  // deterministic daily shuffle breaks ties differently each day
  const shuffled = shuffleDeterministic(scored, daySeed(day));
  const picked: SpeakingItem[] = [];
  const perScript = new Map<string, number>();
  for (const c of [...shuffled].sort((a, b) => b.score - a.score)) {
    if (picked.length >= n) break;
    if ((perScript.get(c.script.id) ?? 0) >= 4) continue; // variety across scripts
    perScript.set(c.script.id, (perScript.get(c.script.id) ?? 0) + 1);
    picked.push({
      id: `phrase:script:${c.script.id}:${c.line.id}`, script: c.script, line: c.line,
      formal: state.myScriptLines?.[`${c.script.id}:${c.line.id}`]?.trim() || fillSlots(c.line.fr, slots),
      oral: fillSlots(c.line.oral, slots),
    });
  }
  return picked;
}

export interface SpeakingAnalysis {
  ok: boolean; score: number; missing: string[];
  errors: ("missing-keywords" | "tense" | "register" | "empty")[];
  notes: string[];
}
const TENSE_MARKERS: Record<string, RegExp> = {
  passeCompose: /\b(ai|as|a|avons|avez|ont|suis|es|est|sommes|etes|sont)\b.*\b\w+(e|i|u|ert|is)\b/,
  futurSimple: /\b(irai|iras|ira|irons|irez|iront|serai|seras|sera|aurai|auras|aura|ferai|feras|fera|voudrai|pourrai|devrai|viendrai|\w+(rai|ras|ra|rons|rez|ront)|vais|vas|va|allons|allez|vont)\b/,
  imparfait: /\b(avais|avait|avions|aviez|avaient|etais|etait|etions|etiez|etaient|\w+(ais|ait|ions|iez|aient))\b/,
  conditionnel: /\b(voudrais|voudrait|pourrais|pourrait|serais|serait|aurais|aurait|\w+(rais|rait|rions|riez|raient))\b/,
};
/** Error patterns beyond keyword score: missing keywords, tense, register. */
export function analyzeSpeaking(item: SpeakingItem, typed: string): SpeakingAnalysis {
  const recall = checkRecall(item.line, typed);
  const norm = ` ${normalizeFr(typed)} `;
  const errors: SpeakingAnalysis["errors"] = [];
  const notes = [...recall.notes];
  if (!typed.trim()) errors.push("empty");
  if (recall.missing.length) errors.push("missing-keywords");
  const marker = TENSE_MARKERS[item.line.tense];
  if (typed.trim() && marker && !marker.test(normalizeFr(typed))) {
    errors.push("tense");
    notes.push(`Temps: had ljoumla b ${item.line.tense} — chouf modèle. / Tense: this line uses ${item.line.tense}.`);
  }
  const formalExpected = /\b(vous|votre|vos)\b/i.test(item.formal) || /\b(vous|votre)\b/i.test(item.line.npc ?? "");
  if (formalExpected && /\b(tu|te|ton|ta|tes|chuis|chais|t'as|t'es)\b/.test(norm)) {
    errors.push("register");
    notes.push("Registre: hna khassek VOUS (formel), machi tu. / Register: use VOUS here, not tu.");
  }
  return { ok: recall.ok && !errors.includes("register"), score: recall.score, missing: recall.missing, errors, notes };
}

/** Grade one daily speaking line: SRS + mistake notebook + script mastery. */
export function gradeSpeakingLine(
  state: ProgressState, item: SpeakingItem, analysis: SpeakingAnalysis, typed: string, now = Date.now(),
): ProgressState {
  let next = enroll(state, [{
    id: item.id, kind: "phrase", front: item.formal, back: item.line.en,
    source: `🗣️ ${item.script.titleFr}`,
  }], now);
  const entry = next.srs[item.id] ?? migratedSrs(next, now)[item.id];
  if (entry) {
    next = { ...next, srs: { ...next.srs, [item.id]: gradeEntry(entry, analysis.ok ? "good" : "again", now) } };
  }
  const prev = next.speakingProgress?.[item.script.id] ?? { best: 0, done: false, modes: [] };
  const dailyAnswered = (prev.dailyAnswered ?? 0) + 1;
  const dailyCorrect = (prev.dailyCorrect ?? 0) + (analysis.ok ? 1 : 0);
  const pct = Math.round((dailyCorrect / dailyAnswered) * 100);
  next = {
    ...next,
    speakingProgress: {
      ...next.speakingProgress,
      [item.script.id]: {
        ...prev, dailyAnswered, dailyCorrect,
        best: Math.max(prev.best, dailyAnswered >= 5 ? pct : prev.best),
        done: prev.done || (dailyAnswered >= 5 && pct >= 80),
      },
    },
  };
  if (!analysis.ok) {
    next = withMistake(next, {
      prompt: item.line.npc ?? item.script.titleFr, yourAnswer: typed || "—",
      correct: item.formal, skill: "conversation",
    }, now);
  }
  return next;
}

/* ---------- same-day recall (meet today -> recall today) ---------- */
/** Items first learned today, not yet recalled, capped for a ~3-min round. */
export function sameDayRecallQueue(state: ProgressState, day: string, cap = 8): SrsEntry[] {
  const tl = state.todayLearned;
  if (!tl || tl.day !== day) return [];
  const done = new Set(tl.recalledIds);
  const all = migratedSrs(state);
  return tl.ids.filter((id) => !done.has(id)).map((id) => all[id]).filter(Boolean).slice(0, cap);
}
/** Recall result adjusts first interval: good -> tomorrow+, fail -> again soon. */
export function gradeSameDayRecall(
  state: ProgressState, entry: SrsEntry, correct: boolean, day: string, now = Date.now(),
): ProgressState {
  const graded = correct
    ? { ...entry, box: Math.max(entry.box, 1), dueAt: now + DAY_MS, reviews: (entry.reviews || 0) + 1, lastReviewedAt: now, lastGrade: "good" as const }
    : gradeEntry(entry, "again", now);
  const tl = state.todayLearned?.day === day ? state.todayLearned : { day, ids: [], recalledIds: [] };
  return {
    ...state,
    srs: { ...state.srs, [entry.id]: graded },
    todayLearned: { ...tl, recalledIds: [...new Set([...tl.recalledIds, entry.id])] },
  };
}
