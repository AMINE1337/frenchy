import { describe, expect, it } from "vitest";
import { generateFeed, itemWeight } from "../lib/feed";
import {
  buildDeepLink,
  detectPlatform,
  generateNotificationItem,
  isQuietTime,
  nextNotificationTimes,
  parseDeepLink,
  sentCountOnDay,
  streakReminderItem,
} from "../lib/notifications";
import {
  dayKey,
  defaultNotificationSettings,
  emptyProgress,
  mergeNotificationSettings,
  mergeProgress,
  withNotificationSent,
  withScrollSeen,
  type NotificationSettings,
  type ProgressState,
} from "../lib/storage";

/** Deterministic rng for stable tests. */
function seededRng(seed = 42): () => number {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

const NOW = new Date("2026-12-20T10:00:00").getTime();

function stateWith(patch: Partial<ProgressState>): ProgressState {
  return { ...emptyProgress, ...patch };
}

describe("scroll feed generator", () => {
  it("interleaves kinds in Kolchi mode: no two same kind in a row, quiz every 5", () => {
    const cards = generateFeed(emptyProgress, "all", { count: 40, rng: seededRng(7), now: NOW });
    expect(cards).toHaveLength(40);
    for (let i = 1; i < cards.length; i++) {
      expect(cards[i].kind, `adjacent at ${i}`).not.toBe(cards[i - 1].kind);
    }
    const quizIndexes = cards.map((c, i) => (c.kind === "quiz" ? i : -1)).filter((i) => i >= 0);
    expect(quizIndexes).toEqual([4, 9, 14, 19, 24, 29, 34, 39]);
    const kinds = new Set(cards.map((c) => c.kind));
    for (const kind of ["verb", "adjective", "conversation", "oral", "word", "reading", "story", "quiz"]) {
      expect(kinds.has(kind as never), kind).toBe(true);
    }
  });

  it("filter purity: a specific filter only yields that kind, no repeats in batch", () => {
    const cases = [
      ["verbs", "verb"],
      ["adjectives", "adjective"],
      ["conversations", "conversation"],
      ["oral", "oral"],
      ["reading", "reading"],
      ["words", "word"],
    ] as const;
    for (const [filter, kind] of cases) {
      const cards = generateFeed(emptyProgress, filter, { count: 20, rng: seededRng(11), now: NOW });
      expect(cards.every((c) => c.kind === kind), filter).toBe(true);
      expect(new Set(cards.map((c) => c.id)).size, filter).toBe(20);
    }
  });

  it("choice cards always include the answer among options", () => {
    const cards = generateFeed(emptyProgress, "all", { count: 60, rng: seededRng(3), now: NOW });
    for (const card of cards) {
      if (card.kind === "adjective" || card.kind === "conversation" || card.kind === "quiz") {
        expect(card.options, card.id).toContain(card.answer);
        expect(new Set(card.options).size, card.id).toBe(card.options.length);
        expect(card.options.length).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it("reshuffle excludes recently seen cards", () => {
    const first = generateFeed(emptyProgress, "verbs", { count: 20, rng: seededRng(5), now: NOW });
    const second = generateFeed(emptyProgress, "verbs", {
      count: 20,
      rng: seededRng(6),
      now: NOW,
      excludeIds: first.map((c) => c.id),
    });
    const firstIds = new Set(first.map((c) => c.id));
    expect(second.some((c) => firstIds.has(c.id))).toBe(false);
  });

  it("weak/due items are weighted above mastered, favorites resurface", () => {
    const dueWeak = { box: 1, seen: 3, correct: 0, wrong: 3, lastSeen: NOW - 1000, dueAt: NOW - 1000 };
    const mastered = { box: 5, seen: 9, correct: 9, wrong: 0, lastSeen: NOW - 1000, dueAt: NOW + 999999 };
    expect(itemWeight(dueWeak, false, NOW)).toBeGreaterThan(itemWeight(mastered, false, NOW) * 5);
    expect(itemWeight(undefined, true, NOW)).toBeGreaterThan(itemWeight(undefined, false, NOW));

    // A due weak verb shows up far more often than chance across many batches.
    const state = stateWith({
      verbProgress: { etre: dueWeak },
    });
    let hits = 0;
    const batches = 60;
    for (let i = 0; i < batches; i++) {
      const cards = generateFeed(state, "verbs", { count: 10, rng: seededRng(100 + i), now: NOW });
      if (cards.some((c) => c.itemId === "etre")) hits++;
    }
    expect(hits).toBeGreaterThan(batches * 0.5);
  });

  it("scroll seen counters reset on a new day", () => {
    let s = withScrollSeen(emptyProgress, "2026-12-20", true);
    s = withScrollSeen(s, "2026-12-20");
    expect(s.scrollSeenToday).toBe(2);
    expect(s.scrollCorrectToday).toBe(1);
    expect(s.scrollTotal).toBe(2);
    s = withScrollSeen(s, "2026-12-21");
    expect(s.scrollSeenToday).toBe(1);
    expect(s.scrollCorrectToday).toBe(0);
    expect(s.scrollTotal).toBe(3);
  });
});

describe("notification content generator", () => {
  const enabledState = (patch: Partial<ProgressState> = {}) =>
    stateWith({
      notificationSettings: { ...defaultNotificationSettings, enabled: true },
      ...patch,
    });

  it("generates items only from enabled topics, with deep links", () => {
    const state = enabledState({
      notificationSettings: {
        ...defaultNotificationSettings,
        enabled: true,
        topics: { conversations: false, verbes: true, adjectifs: false, oral: false, lecture: false, histoires: false },
      },
    });
    for (let i = 0; i < 10; i++) {
      const item = generateNotificationItem(state, "darija", seededRng(i + 1), NOW);
      expect(item?.topic).toBe("verbes");
      expect(item?.url).toBe("/?go=verbs");
      expect(item?.title).toContain("___");
      expect(item?.answer.length).toBeGreaterThan(0);
    }
  });

  it("returns null when every topic is off", () => {
    const state = enabledState({
      notificationSettings: {
        ...defaultNotificationSettings,
        enabled: true,
        topics: { conversations: false, verbes: false, adjectifs: false, oral: false, lecture: false, histoires: false },
      },
    });
    expect(generateNotificationItem(state, "darija", seededRng(1), NOW)).toBeNull();
  });

  it("dedupes: same item never repeats the same day", () => {
    let state = enabledState();
    const seen = new Set<string>();
    for (let i = 0; i < 8; i++) {
      const item = generateNotificationItem(state, "darija", seededRng(50 + i), NOW);
      expect(item).not.toBeNull();
      expect(seen.has(item!.key)).toBe(false);
      seen.add(item!.key);
      state = withNotificationSent(
        state,
        { day: dayKey(new Date(NOW)), topic: item!.topic, title: item!.title, body: item!.body, url: item!.url, at: NOW + i },
        item!.key,
      );
    }
    expect(sentCountOnDay(state.notificationSettings, dayKey(new Date(NOW)))).toBe(8);
    expect(state.notificationLog).toHaveLength(8);
  });

  it("streak reminder only in the evening when the goal is not done", () => {
    const morning = new Date("2026-12-20T09:00:00");
    const evening = new Date("2026-12-20T19:00:00");
    expect(streakReminderItem(emptyProgress, "darija", morning)).toBeNull();
    const item = streakReminderItem(emptyProgress, "darija", evening);
    expect(item?.topic).toBe("streak");
    expect(item?.url).toBe("/?go=scroll");
    const done = stateWith({ dailyGoalXp: 30, xpDay: "2026-12-20", xpToday: 40 });
    expect(streakReminderItem(done, "darija", evening)).toBeNull();
  });
});

describe("notification schedule", () => {
  const settings = (patch: Partial<NotificationSettings> = {}): NotificationSettings => ({
    ...defaultNotificationSettings,
    enabled: true,
    perDay: 2,
    times: ["09:00", "19:00", "13:00"],
    quietStart: "22:00",
    quietEnd: "08:00",
    ...patch,
  });

  it("next times respect perDay cap and skip past slots", () => {
    const from = new Date("2026-12-20T10:00:00");
    const times = nextNotificationTimes(settings(), from, 4);
    expect(times.map((d) => `${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`)).toEqual([
      "20 19:00",
      "21 9:00",
      "21 19:00",
      "22 9:00",
    ]);
  });

  it("quiet hours: detection across midnight + shifting out of quiet", () => {
    const cfg = settings({ perDay: 1, times: ["23:30", "09:00", "13:00"] });
    expect(isQuietTime(new Date("2026-12-20T23:30:00"), cfg)).toBe(true);
    expect(isQuietTime(new Date("2026-12-20T03:00:00"), cfg)).toBe(true);
    expect(isQuietTime(new Date("2026-12-20T12:00:00"), cfg)).toBe(false);
    const next = nextNotificationTimes(cfg, new Date("2026-12-20T20:00:00"), 1)[0];
    // 23:30 is inside quiet hours -> moved to 08:00 next morning.
    expect(next.getDate()).toBe(21);
    expect(next.getHours()).toBe(8);
    expect(isQuietTime(next, cfg)).toBe(false);
  });

  it("disabled settings schedule nothing", () => {
    expect(nextNotificationTimes(settings({ enabled: false }), new Date())).toEqual([]);
  });
});

describe("deep links + platform", () => {
  it("parses ?go= targets and rejects junk", () => {
    expect(parseDeepLink("?go=verbs")).toBe("verbs");
    expect(parseDeepLink("/?go=scroll")).toBe("scroll");
    expect(parseDeepLink("https://frenchy.vercel.app/?go=adjectives")).toBe("adjectives");
    expect(parseDeepLink("#go=dialogues")).toBe("dialogues");
    expect(parseDeepLink("?go=hack")).toBeNull();
    expect(parseDeepLink("")).toBeNull();
    expect(buildDeepLink("verbs")).toBe("/?go=verbs");
    expect(buildDeepLink("home")).toBe("/");
  });

  it("platform detection is honest about iOS", () => {
    const iphone = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15";
    expect(detectPlatform(iphone, false, true)).toBe("ios-safari");
    expect(detectPlatform(iphone, true, true)).toBe("ios-pwa");
    expect(detectPlatform("Mozilla/5.0 (Linux; Android 14) Chrome/120", false, true)).toBe("android");
    expect(detectPlatform("Mozilla/5.0 (Macintosh) Chrome/120", false, true)).toBe("desktop");
    expect(detectPlatform(iphone, true, false)).toBe("unsupported");
  });
});

describe("settings merge / old saves", () => {
  it("old save without scroll/notification fields merges to defaults", () => {
    const merged = mergeProgress({ xp: 120, helpLang: "english", words: {} });
    expect(merged.scrollTotal).toBe(0);
    expect(merged.scrollLiked).toEqual([]);
    expect(merged.notificationSettings.enabled).toBe(false);
    expect(merged.notificationSettings.perDay).toBe(2);
    expect(merged.notificationLog).toEqual([]);
  });

  it("junk notification settings are repaired, valid ones kept", () => {
    const repaired = mergeNotificationSettings({
      enabled: "yes",
      perDay: 9,
      times: ["25:99", "07:30"],
      quietStart: "nope",
      topics: { verbes: false, hack: true },
      sentKeys: ["2026-12-20|verbes:etre:present", 42],
    });
    expect(repaired.enabled).toBe(false);
    expect(repaired.perDay).toBe(2);
    expect(repaired.times[0]).toBe("07:30");
    expect(repaired.quietStart).toBe("22:00");
    expect(repaired.topics.verbes).toBe(false);
    expect(repaired.topics.oral).toBe(true);
    expect(repaired.sentKeys).toEqual(["2026-12-20|verbes:etre:present"]);

    const kept = mergeNotificationSettings({
      ...defaultNotificationSettings,
      enabled: true,
      perDay: 3,
      times: ["08:00", "13:00", "20:00"],
    });
    expect(kept.enabled).toBe(true);
    expect(kept.perDay).toBe(3);
    expect(kept.times).toEqual(["08:00", "13:00", "20:00"]);
  });
});
