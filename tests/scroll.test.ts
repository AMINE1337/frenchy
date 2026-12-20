import { describe, expect, it } from "vitest";
import {
  clampFeedIndex,
  generateFeed,
  goalProgress,
  isDoubleTap,
  pickActiveIndex,
  planFilterChange,
  reshuffleExcludeIds,
  shouldCountSeen,
  summaryDue,
  swipeHintVisible,
  SEEN_SETTLE_MS,
} from "../lib/feed";
import { emptyProgress } from "../lib/storage";

function seededRng(seed = 42): () => number {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

const NOW = new Date("2026-12-20T10:00:00").getTime();

describe("active index from intersection entries", () => {
  it("picks the most-visible card at or above the threshold", () => {
    expect(pickActiveIndex([{ index: 3, ratio: 0.65 }, { index: 4, ratio: 0.35 }], 3)).toBe(3);
    expect(pickActiveIndex([{ index: 3, ratio: 0.61 }, { index: 4, ratio: 0.95 }], 3)).toBe(4);
  });

  it("keeps the current card mid-swipe when nothing qualifies", () => {
    expect(pickActiveIndex([{ index: 3, ratio: 0.5 }, { index: 4, ratio: 0.5 }], 3)).toBe(3);
    expect(pickActiveIndex([], 7)).toBe(7);
  });

  it("breaks ties toward the current card and ignores junk indexes", () => {
    expect(pickActiveIndex([{ index: 2, ratio: 0.6 }, { index: 4, ratio: 0.6 }], 3)).toBe(2);
    expect(pickActiveIndex([{ index: Number.NaN, ratio: 1 }, { index: -1, ratio: 1 }], 5)).toBe(5);
  });
});

describe("seen counting rule", () => {
  it("does not count a card flown past during a fast swipe", () => {
    expect(shouldCountSeen({ alreadySeen: false, settledMs: 120, interacted: false })).toBe(false);
    expect(shouldCountSeen({ alreadySeen: false, settledMs: SEEN_SETTLE_MS - 1, interacted: false })).toBe(false);
  });

  it("counts a settled card, and an interacted card immediately", () => {
    expect(shouldCountSeen({ alreadySeen: false, settledMs: SEEN_SETTLE_MS, interacted: false })).toBe(true);
    expect(shouldCountSeen({ alreadySeen: false, settledMs: 0, interacted: true })).toBe(true);
  });

  it("never counts the same card twice", () => {
    expect(shouldCountSeen({ alreadySeen: true, settledMs: 5000, interacted: true })).toBe(false);
  });
});

describe("summary trigger", () => {
  it("fires once per 20 seen cards, never repeats a dismissed milestone", () => {
    expect(summaryDue(19, 0)).toBeNull();
    expect(summaryDue(20, 0)).toBe(20);
    expect(summaryDue(23, 20)).toBeNull();
    expect(summaryDue(40, 20)).toBe(40);
    expect(summaryDue(41, 40)).toBeNull();
  });

  it("catches up to the latest milestone if several passed unshown", () => {
    expect(summaryDue(65, 20)).toBe(60);
  });
});

describe("filter reset plan", () => {
  it("same filter is a no-op", () => {
    expect(planFilterChange("all", "all")).toBeNull();
    expect(planFilterChange("verbs", "verbs")).toBeNull();
  });

  it("a new filter restarts at the top and keeps the session", () => {
    expect(planFilterChange("all", "oral")).toEqual({
      filter: "oral",
      activeIndex: 0,
      scrollTop: 0,
      keepSession: true,
    });
  });
});

describe("reshuffle exclusion", () => {
  const cards = Array.from({ length: 60 }, (_, i) => ({ id: `verb:v${i}` }));

  it("excludes the recent window ending at the active card plus the queue", () => {
    const excluded = reshuffleExcludeIds(cards, 40, 30);
    expect(excluded).toContain("verb:v40");
    expect(excluded).toContain("verb:v11");
    expect(excluded).not.toContain("verb:v10");
    // Cards still queued after the active one are excluded too.
    expect(excluded).toContain("verb:v59");
  });

  it("handles the start of the feed and empty feeds", () => {
    expect(reshuffleExcludeIds(cards.slice(0, 5), 0)).toContain("verb:v0");
    expect(reshuffleExcludeIds([], 0)).toEqual([]);
  });

  it("appended batches never repeat excluded cards, quizzes included", () => {
    const first = generateFeed(emptyProgress, "all", { count: 20, rng: seededRng(9), now: NOW });
    const excludeIds = reshuffleExcludeIds(first, 15);
    for (let seed = 1; seed <= 12; seed++) {
      const next = generateFeed(emptyProgress, "all", {
        count: 20,
        rng: seededRng(seed),
        now: NOW,
        excludeIds,
      });
      for (const card of next) {
        expect(excludeIds, `seed ${seed} repeated ${card.id}`).not.toContain(card.id);
      }
    }
  });

  it("a new batch never opens with the kind the previous batch ended on", () => {
    for (let seed = 1; seed <= 20; seed++) {
      const cards = generateFeed(emptyProgress, "all", {
        count: 20,
        rng: seededRng(seed * 3),
        now: NOW,
        avoidFirstKind: "verb",
      });
      expect(cards[0].kind, `seed ${seed}`).not.toBe("verb");
      for (let i = 1; i < cards.length; i++) {
        expect(cards[i].kind, `seed ${seed} adjacent at ${i}`).not.toBe(cards[i - 1].kind);
      }
    }
  });
});

describe("tap + navigation helpers", () => {
  it("double-tap needs closeness in time and place", () => {
    const first = { t: 1000, x: 100, y: 200 };
    expect(isDoubleTap(first, { t: 1250, x: 110, y: 210 })).toBe(true);
    expect(isDoubleTap(first, { t: 1600, x: 100, y: 200 })).toBe(false);
    expect(isDoubleTap(first, { t: 1200, x: 300, y: 200 })).toBe(false);
    expect(isDoubleTap(null, first)).toBe(false);
  });

  it("clamps keyboard/next targets into the feed", () => {
    expect(clampFeedIndex(-3, 20)).toBe(0);
    expect(clampFeedIndex(99, 20)).toBe(19);
    expect(clampFeedIndex(5, 0)).toBe(0);
  });

  it("goal progress and swipe hint stay in bounds", () => {
    expect(goalProgress(0, 20)).toBe(0);
    expect(goalProgress(10, 20)).toBe(0.5);
    expect(goalProgress(30, 20)).toBe(1);
    expect(swipeHintVisible(0, 0)).toBe(true);
    expect(swipeHintVisible(2, 2)).toBe(true);
    expect(swipeHintVisible(3, 0)).toBe(false);
    expect(swipeHintVisible(0, 3)).toBe(false);
  });
});
