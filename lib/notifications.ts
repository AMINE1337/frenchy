import { adjectives } from "../data/adjectives";
import { chunks } from "../data/oral";
import { oralEntries } from "../data/oral";
import { trickyWords } from "../data/reading";
import { seasons } from "../data/seasons";
import { nextChapter } from "./seasons-logic";
import { conjugate, masterVerbs, top30DaySet, withSubject } from "../data/verb-master";
import { pick } from "./i18n";
import {
  dayKey,
  dueItemCount,
  mergeNotificationSettings,
  NOTIFICATION_TOPICS,
  xpEarnedToday,
  type NotificationSettings,
  type NotificationTopic,
  type ProgressState,
} from "./storage";
import type { HelpLang } from "./types";

/**
 * Memorization notifications — honest delivery tiers, NO server push.
 *
 * There is no backend and no push subscription storage, so notifications
 * can only come from this device:
 *  (a) app open / background tab: page timers fire at the chosen times;
 *  (b) installed PWA on Chrome/Android: the service worker can show
 *      notifications and Periodic Background Sync may wake it (browser
 *      decides the real interval — often 12h+, never exact);
 *  (c) iOS: only an installed PWA (Add to Home Screen, iOS 16.4+) can
 *      show notifications, and there is no periodic sync — reminders fire
 *      when the app is opened / while it stays alive.
 * The settings UI says this plainly per platform. No fake promises.
 */

export type DeepLinkTarget =
  | "home" | "scroll" | "verbs" | "adjectives" | "dialogues" | "oral"
  | "reading" | "decoder" | "grammar" | "categories" | "progress"
  | "lab" | "stories" | "phrasebook" | "games" | "entretien" | "dictionary";

const DEEP_LINK_TARGETS: DeepLinkTarget[] = [
  "home", "scroll", "verbs", "adjectives", "dialogues", "oral",
  "reading", "decoder", "grammar", "categories", "progress",
  "lab", "stories", "phrasebook", "games", "entretien", "dictionary",
];

export type DeepLinkMode = "story" | "ana" | "hands-free" | "listening" | "shadowing" | "manutentionnaire-full" | "cantinier-full" | "manutentionnaire-tour-full" | "story-interview-day" | "story-audio";

export interface ParsedDeepLink {
  target: DeepLinkTarget;
  /** Scroll sub-mode (story/ana) or street sub-mode for ?go=oral:
   *  listening, shadowing, or one exact full-interview script. */
  mode?: DeepLinkMode;
}

/** Parse `?go=scroll&mode=story` (or a full URL / hash) with its mode. */
export function parseDeepLinkWithMode(input: string): ParsedDeepLink | null {
  if (!input) return null;
  let go: string | null = null;
  let mode: string | null = null;
  try {
    const url = new URL(input, "https://frenchy.local");
    go = url.searchParams.get("go");
    mode = url.searchParams.get("mode");
    if (!go && url.hash.startsWith("#go=")) {
      const hashParams = new URLSearchParams(url.hash.slice(1));
      go = hashParams.get("go");
      mode = mode ?? hashParams.get("mode");
    }
  } catch {
    const match = input.match(/[?&#]go=([a-z-]+)/i);
    go = match ? match[1] : null;
    const modeMatch = input.match(/[?&#]mode=([a-z-]+)/i);
    mode = modeMatch ? modeMatch[1] : null;
  }
  if (!go) return null;
  const normalized = go.toLowerCase() as DeepLinkTarget;
  if (!DEEP_LINK_TARGETS.includes(normalized)) return null;
  const normalizedMode = mode?.toLowerCase();
  return {
    target: normalized,
    ...(normalized === "scroll" && (normalizedMode === "story" || normalizedMode === "ana")
      ? { mode: normalizedMode }
      : normalized === "oral" && normalizedMode &&
          ["hands-free", "listening", "shadowing", "manutentionnaire-full", "cantinier-full", "manutentionnaire-tour-full", "story-interview-day", "story-audio"].includes(normalizedMode)
        ? { mode: normalizedMode as DeepLinkMode }
        : {}),
  };
}

/** Parse `?go=verbs` (or a full URL / hash) into a deep-link target. */
export function parseDeepLink(input: string): DeepLinkTarget | null {
  return parseDeepLinkWithMode(input)?.target ?? null;
}

export function buildDeepLink(target: DeepLinkTarget, mode?: DeepLinkMode): string {
  if (target === "home") return "/";
  return mode && (target === "scroll" || target === "oral") ? `/?go=${target}&mode=${mode}` : `/?go=${target}`;
}

/* ---------------- schedule math ---------------- */

export function timeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

/** Is `date` inside quiet hours? Handles ranges crossing midnight (22:00→08:00). */
export function isQuietTime(date: Date, settings: NotificationSettings): boolean {
  const start = timeToMinutes(settings.quietStart);
  const end = timeToMinutes(settings.quietEnd);
  if (start === end) return false;
  const minutes = date.getHours() * 60 + date.getMinutes();
  return start < end ? minutes >= start && minutes < end : minutes >= start || minutes < end;
}

function atTime(day: Date, time: string): Date {
  const [h, m] = time.split(":").map(Number);
  const d = new Date(day);
  d.setHours(h || 0, m || 0, 0, 0);
  return d;
}

/** Shift a candidate out of quiet hours to the quiet-end time. */
function shiftOutOfQuiet(candidate: Date, settings: NotificationSettings): Date {
  if (!isQuietTime(candidate, settings)) return candidate;
  const end = atTime(candidate, settings.quietEnd);
  if (end <= candidate) end.setDate(end.getDate() + 1);
  return end;
}

/**
 * Upcoming notification times (local), respecting perDay cap and quiet
 * hours. A time inside quiet hours moves to quiet-end; duplicates created
 * by shifting collapse, so a day never exceeds perDay.
 */
export function nextNotificationTimes(
  settings: NotificationSettings,
  from: Date = new Date(),
  count = 6,
): Date[] {
  if (!settings.enabled) return [];
  const times = [...new Set(settings.times.slice(0, settings.perDay))].sort(
    (a, b) => timeToMinutes(a) - timeToMinutes(b),
  );
  if (times.length === 0) return [];
  const results: Date[] = [];
  const seen = new Set<number>();
  for (let dayOffset = 0; results.length < count && dayOffset < 14; dayOffset++) {
    const day = new Date(from);
    day.setDate(day.getDate() + dayOffset);
    let addedToday = 0;
    for (const time of times) {
      if (addedToday >= settings.perDay || results.length >= count) break;
      const candidate = shiftOutOfQuiet(atTime(day, time), settings);
      if (candidate <= from) continue;
      // A quiet-shift can land on the next calendar day; keep it, but do
      // not let it double-count against that next day's own slots here —
      // dedupe by exact timestamp is enough for the cap in practice.
      if (seen.has(candidate.getTime())) continue;
      seen.add(candidate.getTime());
      results.push(candidate);
      addedToday++;
    }
  }
  return results.sort((a, b) => a.getTime() - b.getTime()).slice(0, count);
}

export function nextNotificationAt(settings: NotificationSettings, from: Date = new Date()): Date | null {
  return nextNotificationTimes(settings, from, 1)[0] ?? null;
}

/** How many notifications were already sent on a day (from dedupe keys). */
export function sentCountOnDay(settings: NotificationSettings, day: string): number {
  return settings.sentKeys.filter((k) => k.startsWith(`${day}|`)).length;
}

/* ---------------- content generator ---------------- */

export interface NotificationItem {
  /** Dedupe key: `${topic}:${itemId}` — same item never repeats same day. */
  key: string;
  topic: NotificationTopic | "streak";
  title: string;
  body: string;
  url: string;
  answer: string;
}

type Rng = () => number;

function pickWeighted<T>(items: { value: T; weight: number }[], rng: Rng): T | null {
  if (items.length === 0) return null;
  const total = items.reduce((sum, i) => sum + Math.max(0.01, i.weight), 0);
  let roll = rng() * total;
  for (const item of items) {
    roll -= Math.max(0.01, item.weight);
    if (roll <= 0) return item.value;
  }
  return items[items.length - 1].value;
}

function itemWeight(progress: { box: number; seen: number; dueAt?: number } | undefined, now: number): number {
  if (!progress || progress.seen === 0) return 2;
  let weight = 1;
  if (typeof progress.dueAt === "number" && progress.dueAt <= now) weight += 6;
  if (progress.box <= 1) weight += 4;
  else if (progress.box === 2) weight += 2;
  else if (progress.box >= 4) weight *= 0.3;
  return weight;
}

function verbItem(state: ProgressState, lang: HelpLang, rng: Rng, now: number): NotificationItem {
  // Today's Top-30 day verbs get priority, then due/weak verbs.
  let pool = masterVerbs.map((verb) => ({
    value: verb,
    weight: itemWeight(state.verbProgress?.[verb.id], now),
  }));
  if (state.top30PlanStart) {
    const start = new Date(`${state.top30PlanStart}T12:00:00`).getTime();
    const dayIndex = Math.max(0, Math.floor((now - start) / 86400000));
    const todayIds = new Set(top30DaySet(dayIndex).map((v) => v.id));
    pool = pool.map((p) => ({ ...p, weight: p.weight + (todayIds.has(p.value.id) ? 5 : 0) }));
  }
  const verb = pickWeighted(pool, rng) ?? masterVerbs[0];
  const tense = (["imparfait", "passeCompose", "present", "futurSimple"] as const)[Math.floor(rng() * 4)];
  const marker = tense === "imparfait" ? "Avant, chaque jour" : tense === "passeCompose" ? "Hier" : tense === "present" ? "Aujourd'hui" : "Demain";
  const answer = withSubject(0, conjugate(verb, tense)[0]);
  const meaning = pick(lang, verb.darija, verb.english, verb.francais);
  return {
    key: `verbes:${verb.id}:${tense}`,
    topic: "verbes",
    title: `🏃 ${marker}, je ___ ${verb.complement} (${verb.infinitive})`.replace(/\s+/g, " ").trim(),
    body: pick(
      lang,
      `${verb.infinitive} = ${meaning}. 9iss bach tchouf ljawb w t3allem 4 temps!`,
      `${verb.infinitive} = ${meaning}. Tap to see the answer and learn all 4 tenses!`,
      `${verb.infinitive} = ${meaning}. Touche pour voir la réponse et les 4 temps !`,
    ),
    url: buildDeepLink("verbs"),
    answer,
  };
}

function adjectiveItem(state: ProgressState, lang: HelpLang, rng: Rng, now: number): NotificationItem {
  const adj =
    pickWeighted(
      adjectives.map((a) => ({ value: a, weight: itemWeight(state.adjectiveProgress?.[a.id], now) })),
      rng,
    ) ?? adjectives[0];
  const gender = adj.nounExample.gender;
  const answer = gender === "f" ? adj.fem : adj.masc;
  const article = gender === "f" ? "une" : "un";
  const phrase =
    adj.placement === "avant"
      ? `${article} ___ ${adj.nounExample.noun}`
      : `${article} ${adj.nounExample.noun} ___`;
  const meaning = pick(lang, adj.darija, adj.english, adj.francais);
  return {
    key: `adjectifs:${adj.id}`,
    topic: "adjectifs",
    title: `🎨 ${phrase} (${adj.masc})`,
    body: pick(
      lang,
      `${adj.masc} = ${meaning}. Masc wla fem? 9iss bach t3ref!`,
      `${adj.masc} = ${meaning}. Masculine or feminine? Tap to check!`,
      `${adj.masc} = ${meaning}. Masculin ou féminin ? Touche pour vérifier !`,
    ),
    url: buildDeepLink("adjectives"),
    answer,
  };
}

function conversationItem(state: ProgressState, lang: HelpLang, rng: Rng): NotificationItem {
  const chunk =
    pickWeighted(
      chunks.map((c) => ({
        value: c,
        weight: 1 + (state.favoritePhrases.includes(c.fr) ? 2 : 0),
      })),
      rng,
    ) ?? chunks[0];
  const meaning = pick(lang, chunk.darija, chunk.english, chunk.francais);
  return {
    key: `conversations:${chunk.fr}`,
    topic: "conversations",
    title: pick(
      lang,
      `💬 Kifach tgol: « ${meaning} » ?`,
      `💬 How do you say: "${meaning}"?`,
      `💬 Comment on dit : « ${chunk.francais} » ?`,
    ),
    body: pick(
      lang,
      `${chunk.whenDarija} 9iss bach tchouf lphrase w tdwiha!`,
      `${chunk.whenEn} Tap to see the phrase and say it!`,
      `Touche pour voir la phrase et la dire à voix haute !`,
    ),
    url: buildDeepLink("dialogues"),
    answer: chunk.fr,
  };
}

function oralItem(state: ProgressState, lang: HelpLang, rng: Rng): NotificationItem {
  const entry =
    pickWeighted(
      oralEntries.map((e) => ({
        value: e,
        weight: 1 + ((state.favoriteOral ?? []).includes(e.id) ? 2 : 0),
      })),
      rng,
    ) ?? oralEntries[0];
  return {
    key: `oral:${entry.id}`,
    topic: "oral",
    title: `🗣️ « ${entry.oral} » — chnou kat3ni?`,
    body: pick(
      lang,
      `F lktaba: « ${entry.written} ». 9iss bach tchouf lma3na w example!`,
      `Written form: "${entry.written}". Tap for the meaning and an example!`,
      `À l'écrit : « ${entry.written} ». Touche pour le sens et un exemple !`,
    ),
    url: buildDeepLink("oral"),
    answer: pick(lang, entry.darija, entry.english, entry.francais),
  };
}

function readingItem(state: ProgressState, lang: HelpLang, rng: Rng, now: number): NotificationItem {
  const word =
    pickWeighted(
      trickyWords.map((w) => ({
        value: w,
        weight: itemWeight(state.readingProgress?.[w.id], now),
      })),
      rng,
    ) ?? trickyWords[0];
  const meaning = pick(lang, word.meaning.darija, word.meaning.english, word.meaning.francais);
  return {
    key: `lecture:${word.id}`,
    topic: "lecture",
    title: pick(
      lang,
      `📖 Kifach kat9ra « ${word.word} » ?`,
      `📖 How do you read "${word.word}"?`,
      `📖 Comment on lit « ${word.word} » ?`,
    ),
    body: pick(
      lang,
      `${word.word} = ${meaning}. Les groupes: ${word.chunks.join("·")} — 9iss bach tchouf décodage!`,
      `${word.word} = ${meaning}. Groups: ${word.chunks.join("·")} — tap for the decoding!`,
      `${word.word} = ${meaning}. Groupes : ${word.chunks.join("·")} — touche pour le décodage !`,
    ),
    url: buildDeepLink("reading"),
    answer: `${word.word} ${word.ipa}`,
  };
}


function storyItem(state: ProgressState, lang: HelpLang, rng: Rng): NotificationItem {
  const next = nextChapter(seasons, state);
  const chapter = next?.chapter ?? seasons[0].chapters[0];
  const season = next?.season ?? seasons[0];
  const phrase = chapter.keyPhrases[Math.floor(rng() * chapter.keyPhrases.length)] ?? chapter.keyPhrases[0];
  return {
    key: `histoires:${chapter.id}:${phrase.fr}`,
    topic: "histoires",
    title: pick(
      lang,
      `${season.emoji} Chapitre jay: ${chapter.titleFr}`,
      `${season.emoji} Next chapter: ${chapter.titleFr}`,
      `${season.emoji} Prochain chapitre : ${chapter.titleFr}`,
    ),
    body: pick(
      lang,
      `Phrase dyal lyoum: « ${phrase.fr} » = ${phrase.darija}. 9iss bach tkammel l'histoire!`,
      `Phrase of the day: "${phrase.fr}" = ${phrase.english}. Tap to continue the story!`,
      `Phrase du jour : « ${phrase.fr} ». Touche pour continuer l'histoire !`,
    ),
    url: buildDeepLink("stories"),
    answer: phrase.oral ?? phrase.fr,
  };
}

/**
 * Generate one memorization notification from enabled topics.
 * Due/weak SRS items and today's Top-30 verbs are prioritized; items
 * already sent today (settings.sentKeys) or in `excludeKeys` are skipped.
 */
export function generateNotificationItem(
  state: ProgressState,
  lang: HelpLang = state.helpLang,
  rng: Rng = Math.random,
  now: number = Date.now(),
  excludeKeys: Set<string> = new Set(),
): NotificationItem | null {
  const settings = mergeNotificationSettings(state.notificationSettings);
  const today = dayKey(new Date(now));
  const sentToday = new Set(
    settings.sentKeys
      .filter((k) => k.startsWith(`${today}|`))
      .map((k) => k.slice(today.length + 1)),
  );
  const enabled = NOTIFICATION_TOPICS.filter((t) => settings.topics[t]);
  if (enabled.length === 0) return null;

  // Topic weights: topics with due items surface more.
  const topicWeights: Record<NotificationTopic, number> = {
    conversations: 2,
    verbes: 2 + dueItemCount(state.verbProgress, now),
    adjectifs: 2 + dueItemCount(state.adjectiveProgress, now),
    oral: 1.5,
    lecture: 1.5 + dueItemCount(state.readingProgress, now),
    histoires: 2,
  };

  for (let attempt = 0; attempt < 12; attempt++) {
    const topic =
      pickWeighted(enabled.map((t) => ({ value: t, weight: topicWeights[t] })), rng) ?? enabled[0];
    const item =
      topic === "verbes"
        ? verbItem(state, lang, rng, now)
        : topic === "adjectifs"
          ? adjectiveItem(state, lang, rng, now)
          : topic === "conversations"
            ? conversationItem(state, lang, rng)
            : topic === "oral"
              ? oralItem(state, lang, rng)
              : topic === "histoires"
                ? storyItem(state, lang, rng)
                : readingItem(state, lang, rng, now);
    if (!sentToday.has(item.key) && !excludeKeys.has(item.key)) return item;
  }
  return null;
}

/** Evening streak-risk reminder when today's XP goal is not done yet. */
export function streakReminderItem(
  state: ProgressState,
  lang: HelpLang = state.helpLang,
  now: Date = new Date(),
): NotificationItem | null {
  const today = dayKey(now);
  const goal = state.dailyGoalXp ?? 30;
  if (xpEarnedToday(state, today) >= goal) return null;
  if (now.getHours() < 17) return null;
  return {
    key: `streak:${today}`,
    topic: "streak",
    title: pick(
      lang,
      `🔥 Streak dyalek f khatar! Ba9i ${goal - xpEarnedToday(state, today)} XP`,
      `🔥 Your streak is at risk! ${goal - xpEarnedToday(state, today)} XP to go`,
      `🔥 Ta série est en danger ! Encore ${goal - xpEarnedToday(state, today)} XP`,
    ),
    body: pick(
      lang,
      "5 minutes dyal Scroll w ghadi tkammel hadaf lyoum 📱",
      "5 minutes of Scroll and today's goal is done 📱",
      "5 minutes de Scroll et l'objectif du jour est fini 📱",
    ),
    url: buildDeepLink("scroll"),
    answer: "",
  };
}

/* ---------------- platform + browser delivery (guarded) ---------------- */

export type NotificationPlatform = "ios-pwa" | "ios-safari" | "android" | "desktop" | "unsupported";

export function detectPlatform(
  userAgent: string,
  standalone: boolean,
  hasNotification: boolean,
): NotificationPlatform {
  if (!hasNotification) return "unsupported";
  const ua = userAgent.toLowerCase();
  const isIos = /iphone|ipad|ipod/.test(ua) || (ua.includes("macintosh") && standalone);
  if (isIos) return standalone ? "ios-pwa" : "ios-safari";
  if (ua.includes("android")) return "android";
  return "desktop";
}

export function currentPlatform(): NotificationPlatform {
  if (typeof window === "undefined") return "unsupported";
  const standalone =
    window.matchMedia?.("(display-mode: standalone)").matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true;
  return detectPlatform(window.navigator.userAgent, standalone, "Notification" in window);
}

export type PermissionState = "granted" | "denied" | "default" | "unsupported";

export function notificationPermission(): PermissionState {
  if (typeof window === "undefined" || !("Notification" in window)) return "unsupported";
  return Notification.permission;
}

export async function requestNotificationPermission(): Promise<PermissionState> {
  if (typeof window === "undefined" || !("Notification" in window)) return "unsupported";
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
}

/**
 * Show a notification now. Prefers the service worker registration (works
 * for installed PWAs, click opens the deep link), falls back to the
 * Notification constructor while the page is alive.
 */
export async function showLocalNotification(item: NotificationItem): Promise<boolean> {
  if (typeof window === "undefined" || !("Notification" in window)) return false;
  if (Notification.permission !== "granted") return false;
  const options: NotificationOptions & { data?: unknown } = {
    body: item.body,
    icon: "/icon-192.png",
    badge: "/icon-192.png",
    tag: `frenchy-${item.key}`,
    data: { url: item.url },
  };
  try {
    if ("serviceWorker" in navigator) {
      const reg = await navigator.serviceWorker.ready;
      await reg.showNotification(item.title, options);
      return true;
    }
  } catch {
    /* fall through to constructor */
  }
  try {
    const notification = new Notification(item.title, options);
    notification.onclick = () => {
      window.focus();
      window.location.href = item.url;
      notification.close();
    };
    return true;
  } catch {
    return false;
  }
}

export type PeriodicSyncStatus = "registered" | "unsupported" | "denied" | "error";

/**
 * Register Periodic Background Sync (Chrome/Android installed PWA only).
 * The browser decides the real wake-up interval (often 12h+); this is a
 * best-effort tier, never an exact alarm.
 */
export async function registerPeriodicSync(): Promise<PeriodicSyncStatus> {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return "unsupported";
  try {
    const reg = (await navigator.serviceWorker.ready) as ServiceWorkerRegistration & {
      periodicSync?: { register: (tag: string, options: { minInterval: number }) => Promise<void> };
    };
    if (!reg.periodicSync) return "unsupported";
    const status = await navigator.permissions
      .query({ name: "periodic-background-sync" as PermissionName })
      .catch(() => null);
    if (status && status.state === "denied") return "denied";
    await reg.periodicSync.register("frenchy-reminders", { minInterval: 12 * 60 * 60 * 1000 });
    return "registered";
  } catch {
    return "error";
  }
}

/**
 * Hand the service worker a queue of upcoming items + settings so a
 * periodic-sync wake-up (app closed) can still show a real memorization
 * notification. Stored by the SW in Cache Storage; no server involved.
 */
export async function syncNotificationQueueToServiceWorker(
  settings: NotificationSettings,
  items: NotificationItem[],
): Promise<void> {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
  try {
    const reg = await navigator.serviceWorker.ready;
    const target = reg.active ?? navigator.serviceWorker.controller;
    target?.postMessage({
      type: "FRENCHY_NOTIFICATION_QUEUE",
      settings,
      items: items.map((i) => ({ key: i.key, topic: i.topic, title: i.title, body: i.body, url: i.url })),
    });
  } catch {
    /* best effort only */
  }
}

