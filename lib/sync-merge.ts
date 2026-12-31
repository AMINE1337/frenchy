import {
  mergeProgress,
  type DictionaryEntry,
  type ProgressState,
  type SrsEntry,
  type WordProgress,
} from "./storage";
import { mergeAnimeCityStates } from "./anime-city";

/**
 * Never-lose merge of two progress states (this device + cloud / other
 * device). Rules: XP & counters take the max, completions union, SRS keeps
 * the better box and the later due date, dictionary/favorites union, streak
 * keeps the most recent day, soul unions. Device preferences (help language,
 * notification settings…) stay from `local`. Pure + testable.
 */

const num = (v: unknown): number => (typeof v === "number" && Number.isFinite(v) ? v : 0);
const maxNum = (a: unknown, b: unknown) => Math.max(num(a), num(b));

function unionStrings(a: string[] = [], b: string[] = [], cap = 600): string[] {
  return [...new Set([...(a ?? []), ...(b ?? [])].filter((x) => typeof x === "string"))].slice(0, cap);
}

function mergeWord(a?: WordProgress, b?: WordProgress): WordProgress {
  if (!a) return b as WordProgress;
  if (!b) return a;
  const later = (b.lastSeen ?? 0) > (a.lastSeen ?? 0) ? b : a;
  return {
    box: Math.max(num(a.box), num(b.box), 1),
    seen: maxNum(a.seen, b.seen),
    correct: maxNum(a.correct, b.correct),
    wrong: maxNum(a.wrong, b.wrong),
    lastSeen: maxNum(a.lastSeen, b.lastSeen),
    dueAt: Math.max(num(a.dueAt), num(b.dueAt)) || later.dueAt,
  };
}

function mergeWordRecord(
  a: Record<string, WordProgress> = {},
  b: Record<string, WordProgress> = {},
): Record<string, WordProgress> {
  const out: Record<string, WordProgress> = { ...a };
  for (const [k, v] of Object.entries(b ?? {})) out[k] = mergeWord(out[k], v);
  return out;
}

function mergeBestRecord<T extends object>(a: Record<string, T> = {}, b: Record<string, T> = {}): Record<string, T> {
  const out: Record<string, T> = { ...(a ?? {}) };
  for (const [k, v] of Object.entries(b ?? {})) {
    const prev = out[k] as Record<string, unknown> | undefined;
    if (!prev) { out[k] = v; continue; }
    const merged: Record<string, unknown> = { ...(v as Record<string, unknown>), ...prev };
    const vv = v as Record<string, unknown>;
    for (const key of new Set([...Object.keys(prev), ...Object.keys(vv)])) {
      const x = prev[key]; const y = vv[key];
      if (typeof x === "number" || typeof y === "number") merged[key] = maxNum(x, y);
      else if (typeof x === "boolean" || typeof y === "boolean") merged[key] = x === true || y === true;
      else if (Array.isArray(x) || Array.isArray(y)) merged[key] = unionStrings(x as string[], y as string[]);
    }
    out[k] = merged as T;
  }
  return out;
}

function mergeSrs(a: Record<string, SrsEntry> = {}, b: Record<string, SrsEntry> = {}): Record<string, SrsEntry> {
  const out: Record<string, SrsEntry> = { ...(a ?? {}) };
  for (const [k, v] of Object.entries(b ?? {})) {
    const prev = out[k];
    if (!prev) { out[k] = v; continue; }
    const laterReviewed = num(v.lastReviewedAt) > num(prev.lastReviewedAt) ? v : prev;
    out[k] = {
      ...prev,
      box: Math.max(num(prev.box), num(v.box)),
      dueAt: Math.max(num(prev.dueAt), num(v.dueAt)),
      lapses: maxNum(prev.lapses, v.lapses),
      reviews: maxNum(prev.reviews, v.reviews),
      enrolledAt: Math.min(num(prev.enrolledAt) || num(v.enrolledAt), num(v.enrolledAt) || num(prev.enrolledAt)),
      lastReviewedAt: maxNum(prev.lastReviewedAt, v.lastReviewedAt) || undefined,
      lastGrade: laterReviewed.lastGrade,
    };
  }
  return out;
}

function mergeDictionary(
  a: Record<string, DictionaryEntry> = {},
  b: Record<string, DictionaryEntry> = {},
): Record<string, DictionaryEntry> {
  const out: Record<string, DictionaryEntry> = { ...(a ?? {}) };
  for (const [k, v] of Object.entries(b ?? {})) {
    const prev = out[k];
    if (!prev) { out[k] = v; continue; }
    // a real gloss beats a candidate; otherwise the earlier save wins
    if (prev.candidate && !v.candidate) out[k] = v;
  }
  return out;
}

function unionById<T extends { id?: string; at?: number }>(a: T[] = [], b: T[] = [], cap = 300): T[] {
  const seen = new Map<string, T>();
  for (const item of [...(b ?? []), ...(a ?? [])]) {
    if (!item || typeof item !== "object") continue;
    const key = item.id ?? `${item.at ?? 0}:${JSON.stringify(item).slice(0, 80)}`;
    if (!seen.has(key)) seen.set(key, item);
  }
  return [...seen.values()].sort((x, y) => num(x.at) - num(y.at)).slice(-cap);
}

export function mergeProgressStates(localRaw: unknown, cloudRaw: unknown): ProgressState {
  const local = mergeProgress(localRaw);
  if (!cloudRaw || typeof cloudRaw !== "object") return local;
  const cloud = mergeProgress(cloudRaw);
  // Admin reset / set-level: the state with the higher adminEpoch was
  // deliberately rewritten by the admin, so it wins wholesale (otherwise
  // the never-lose merge below would resurrect reset progress). Device
  // help language stays local.
  if ((cloud.adminEpoch ?? 0) !== (local.adminEpoch ?? 0)) {
    const winner = (cloud.adminEpoch ?? 0) > (local.adminEpoch ?? 0) ? cloud : local;
    return mergeProgress({ ...winner, helpLang: local.helpLang });
  }
  const out: ProgressState = { ...cloud, ...local };

  // counters: never go backwards
  for (const k of [
    "xp", "totalAnswered", "totalCorrect", "sessionsDone", "unlockedUpTo",
    "scrollTotal", "storyScenesTotal", "storyStoriesTotal", "gamesPlayed",
    "bossWins", "sprintBest", "focusSessions",
  ] as const) out[k] = maxNum(local[k], cloud[k]);

  // streak: most recent day wins, count never shrinks on the same day
  if ((cloud.streakLastDay ?? "") > (local.streakLastDay ?? "")) {
    out.streakLastDay = cloud.streakLastDay;
    out.streakCount = cloud.streakCount;
  } else if (cloud.streakLastDay && cloud.streakLastDay === local.streakLastDay) {
    out.streakCount = maxNum(local.streakCount, cloud.streakCount);
  }
  out.dailyDoneDay = [local.dailyDoneDay, cloud.dailyDoneDay].filter(Boolean).sort().pop() ?? null;
  out.dailyGameDay = [local.dailyGameDay, cloud.dailyGameDay].filter(Boolean).sort().pop() ?? null;

  // XP history per day; today's XP follows the later xpDay
  out.xpHistory = { ...cloud.xpHistory };
  for (const [day, xp] of Object.entries(local.xpHistory)) out.xpHistory[day] = maxNum(out.xpHistory[day], xp);
  if ((cloud.xpDay ?? "") > (local.xpDay ?? "")) { out.xpDay = cloud.xpDay; out.xpToday = cloud.xpToday; }
  else if (cloud.xpDay && cloud.xpDay === local.xpDay) out.xpToday = maxNum(local.xpToday, cloud.xpToday);

  // word-level SRS records
  out.words = mergeWordRecord(local.words, cloud.words);
  out.verbProgress = mergeWordRecord(local.verbProgress, cloud.verbProgress);
  out.adjectiveProgress = mergeWordRecord(local.adjectiveProgress, cloud.adjectiveProgress);
  out.readingProgress = mergeWordRecord(local.readingProgress, cloud.readingProgress);
  out.seasonVocab = mergeWordRecord(local.seasonVocab, cloud.seasonVocab);
  out.srs = mergeSrs(local.srs, cloud.srs);
  out.myDictionary = mergeDictionary(local.myDictionary, cloud.myDictionary);
  out.animeCity = mergeAnimeCityStates(local.animeCity, cloud.animeCity);

  // completion records (best/done/stars…)
  out.units = mergeBestRecord(local.units, cloud.units);
  out.dialogues = mergeBestRecord(local.dialogues, cloud.dialogues);
  out.grammar = mergeBestRecord(local.grammar, cloud.grammar);
  out.stories = mergeBestRecord(local.stories, cloud.stories);
  out.activities = mergeBestRecord(local.activities, cloud.activities);
  out.readingUnits = mergeBestRecord(local.readingUnits, cloud.readingUnits);
  out.readingTexts = mergeBestRecord(local.readingTexts, cloud.readingTexts);
  out.seasonChapters = mergeBestRecord(local.seasonChapters, cloud.seasonChapters);
  out.unitProgress = mergeBestRecord(local.unitProgress, cloud.unitProgress);
  out.speakingProgress = mergeBestRecord(local.speakingProgress, cloud.speakingProgress);
  out.categoryLessons = mergeBestRecord(local.categoryLessons, cloud.categoryLessons);
  out.entretienProgress = mergeBestRecord(local.entretienProgress, cloud.entretienProgress);
  out.streetProgress = mergeBestRecord(local.streetProgress, cloud.streetProgress);
  out.streetStoriesProgress = mergeBestRecord(local.streetStoriesProgress, cloud.streetStoriesProgress);
  out.streetSeen = unionStrings(local.streetSeen, cloud.streetSeen, 2000);
  out.streetMissionDone = { ...cloud.streetMissionDone, ...local.streetMissionDone };
  out.streetSimProgress = mergeBestRecord(local.streetSimProgress ?? {}, cloud.streetSimProgress ?? {});
  out.streetSeasonProgress = mergeBestRecord(local.streetSeasonProgress ?? {}, cloud.streetSeasonProgress ?? {});
  out.streetSkillProgress = mergeBestRecord(local.streetSkillProgress ?? {}, cloud.streetSkillProgress ?? {});
  out.streetMissionReports = { ...(cloud.streetMissionReports ?? {}), ...(local.streetMissionReports ?? {}) };
  out.streetChoices = { ...(cloud.streetChoices ?? {}), ...(local.streetChoices ?? {}) };
  out.streetPhraseStage = { ...(cloud.streetPhraseStage ?? {}) };
  for (const [k, v] of Object.entries(local.streetPhraseStage ?? {})) out.streetPhraseStage[k] = maxNum(out.streetPhraseStage[k], v);
  out.streetSessionDone = { ...(cloud.streetSessionDone ?? {}) };
  for (const [k, v] of Object.entries(local.streetSessionDone ?? {})) {
    const c = out.streetSessionDone[k];
    out.streetSessionDone[k] = !c || v.score > c.score ? v : c;
  }
  out.streetBookProgress = { ...(cloud.streetBookProgress ?? {}) };
  for (const [k, v] of Object.entries(local.streetBookProgress ?? {})) {
    const c = out.streetBookProgress[k];
    out.streetBookProgress[k] = c
      ? { paragraph: Math.max(c.paragraph, v.paragraph), done: c.done || v.done, best: Math.max(c.best, v.best) }
      : v;
  }
  out.streetBookBookmark = local.streetBookBookmark ?? cloud.streetBookBookmark ?? null;

  // best scores: gameBest higher wins, matchBest lower (seconds) wins
  out.gameBest = { ...cloud.gameBest };
  for (const [k, v] of Object.entries(local.gameBest)) out.gameBest[k] = maxNum(out.gameBest[k], v);
  out.matchBest = { ...cloud.matchBest };
  for (const [k, v] of Object.entries(local.matchBest)) {
    out.matchBest[k] = out.matchBest[k] === undefined ? v : Math.min(out.matchBest[k], v);
  }

  // skill stats
  out.skillStats = { ...cloud.skillStats };
  for (const skill of Object.keys(local.skillStats) as (keyof ProgressState["skillStats"])[]) {
    out.skillStats[skill] = {
      answered: maxNum(local.skillStats[skill]?.answered, cloud.skillStats[skill]?.answered),
      correct: maxNum(local.skillStats[skill]?.correct, cloud.skillStats[skill]?.correct),
    };
  }

  // unions
  out.favorites = unionStrings(local.favorites, cloud.favorites);
  out.favoritePhrases = unionStrings(local.favoritePhrases, cloud.favoritePhrases);
  out.favoriteOral = unionStrings(local.favoriteOral, cloud.favoriteOral);
  out.favoriteReading = unionStrings(local.favoriteReading, cloud.favoriteReading);
  out.scrollLiked = unionStrings(local.scrollLiked, cloud.scrollLiked, 300);
  out.scrollSaved = unionStrings(local.scrollSaved, cloud.scrollSaved, 300);
  out.decoderHistory = unionStrings(local.decoderHistory, cloud.decoderHistory, 30);
  out.mistakes = unionById(local.mistakes, cloud.mistakes);
  out.diary = unionById(local.diary, cloud.diary);
  out.notificationLog = unionById(local.notificationLog, cloud.notificationLog, 30);
  out.learnedLog = unionById(
    local.learnedLog.map((e) => ({ ...e, id: `${e.day}:${e.at}:${e.label}` })),
    cloud.learnedLog.map((e) => ({ ...e, id: `${e.day}:${e.at}:${e.label}` })),
    200,
  ).map(({ day, label, at }) => ({ day, label, at }));
  out.missionsDone = { ...cloud.missionsDone, ...local.missionsDone };
  out.top30DaysDone = { ...cloud.top30DaysDone, ...local.top30DaysDone };
  out.top30PlanStart = [local.top30PlanStart, cloud.top30PlanStart].filter(Boolean).sort()[0] ?? null;
  out.mnemonics = { ...cloud.mnemonics, ...local.mnemonics };
  out.myScriptLines = { ...cloud.myScriptLines, ...local.myScriptLines };

  // soul union
  out.soul = {
    missionDone: { ...cloud.soul.missionDone, ...local.soul.missionDone },
    coffeeDays: unionStrings(local.soul.coffeeDays, cloud.soul.coffeeDays, 120).sort(),
    seenDistricts: unionStrings(local.soul.seenDistricts, cloud.soul.seenDistricts, 32),
    choices: { ...cloud.soul.choices },
    lastSeenDay: [local.soul.lastSeenDay, cloud.soul.lastSeenDay].filter(Boolean).sort().pop() ?? null,
  };
  for (const [k, v] of Object.entries(local.soul.choices)) {
    if (!out.soul.choices[k] || num(v.at) >= num(out.soul.choices[k].at)) out.soul.choices[k] = v;
  }

  // profile: later setAt wins; script/entretien fields fill blanks, local wins ties
  out.profile = num(cloud.profile?.setAt) > num(local.profile?.setAt) ? cloud.profile : (local.profile ?? cloud.profile);
  out.scriptProfile = { ...cloud.scriptProfile };
  for (const k of Object.keys(local.scriptProfile) as (keyof ProgressState["scriptProfile"])[]) {
    if (local.scriptProfile[k]) out.scriptProfile[k] = local.scriptProfile[k];
  }
  out.entretienProfile = {
    visaStatus: local.entretienProfile.visaStatus || cloud.entretienProfile.visaStatus,
    disponibilites: local.entretienProfile.disponibilites || cloud.entretienProfile.disponibilites,
  };

  // resume pointers: most recent activity wins
  out.lastActivity = num(cloud.lastActivity?.at) > num(local.lastActivity?.at) ? cloud.lastActivity : local.lastActivity;
  out.scrollEpisode = num(cloud.scrollEpisode?.updatedAt) > num(local.scrollEpisode?.updatedAt)
    ? cloud.scrollEpisode : local.scrollEpisode;
  if (out.scrollEpisode && local.scrollEpisode && cloud.scrollEpisode) {
    out.scrollEpisode = {
      ...out.scrollEpisode,
      decisions: { ...cloud.scrollEpisode.decisions, ...local.scrollEpisode.decisions },
      answered: maxNum(local.scrollEpisode.answered, cloud.scrollEpisode.answered),
      correct: maxNum(local.scrollEpisode.correct, cloud.scrollEpisode.correct),
    };
  }
  out.guidedSession = (cloud.guidedSession?.day ?? "") > (local.guidedSession?.day ?? "")
    ? cloud.guidedSession : (local.guidedSession ?? cloud.guidedSession);
  out.entretienResume = local.entretienResume ?? cloud.entretienResume;

  // same-day counters
  const laterDay = (a: string | null, b: string | null) => (b ?? "") > (a ?? "");
  if (laterDay(local.scrollDay, cloud.scrollDay)) {
    out.scrollDay = cloud.scrollDay; out.scrollSeenToday = cloud.scrollSeenToday; out.scrollCorrectToday = cloud.scrollCorrectToday;
  } else if (cloud.scrollDay && cloud.scrollDay === local.scrollDay) {
    out.scrollSeenToday = maxNum(local.scrollSeenToday, cloud.scrollSeenToday);
    out.scrollCorrectToday = maxNum(local.scrollCorrectToday, cloud.scrollCorrectToday);
  }
  if (laterDay(local.storyReadDay, cloud.storyReadDay)) {
    out.storyReadDay = cloud.storyReadDay; out.storyScenesToday = cloud.storyScenesToday; out.storyStoriesToday = cloud.storyStoriesToday;
  } else if (cloud.storyReadDay && cloud.storyReadDay === local.storyReadDay) {
    out.storyScenesToday = maxNum(local.storyScenesToday, cloud.storyScenesToday);
    out.storyStoriesToday = maxNum(local.storyStoriesToday, cloud.storyStoriesToday);
  }
  if ((cloud.todayLearned.day ?? "") > (local.todayLearned.day ?? "")) out.todayLearned = cloud.todayLearned;
  else if (cloud.todayLearned.day && cloud.todayLearned.day === local.todayLearned.day) {
    out.todayLearned = {
      day: local.todayLearned.day,
      ids: unionStrings(local.todayLearned.ids, cloud.todayLearned.ids, 200),
      recalledIds: unionStrings(local.todayLearned.recalledIds, cloud.todayLearned.recalledIds, 200),
    };
  }

  // flags: once true, stays true
  out.onboarded = local.onboarded || cloud.onboarded;
  out.accountPromptSeen = local.accountPromptSeen || cloud.accountPromptSeen;
  // identity: local custom name wins, else cloud; account name/e-mail fill blanks
  out.customName = local.customName?.trim() ? local.customName : (cloud.customName ?? "");
  out.accountName = local.accountName?.trim() ? local.accountName : (cloud.accountName ?? "");
  out.accountEmail = local.accountEmail?.trim() ? local.accountEmail : (cloud.accountEmail ?? "");
  out.adminEpoch = Math.max(local.adminEpoch ?? 0, cloud.adminEpoch ?? 0);
  out.placementDone = local.placementDone || cloud.placementDone;
  out.installDismissed = local.installDismissed || cloud.installDismissed;
  out.calibration = num(cloud.calibration?.at) > num(local.calibration?.at) ? cloud.calibration : (local.calibration ?? cloud.calibration);
  out.studyPlan = local.studyPlan ?? cloud.studyPlan;

  return mergeProgress(out);
}

/** Stable fingerprint to avoid sync loops (same state = same string). */
export function progressFingerprint(state: ProgressState): string {
  return JSON.stringify(state);
}
