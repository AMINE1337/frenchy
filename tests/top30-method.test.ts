import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { conjugate, top30Verbs, verbById } from "../data/verb-master";
import {
  TOP30_ANCHORS,
  TOP30_DAILY_BONUS_COINS,
  TOP30_DARIJA_MEANINGS,
  TOP30_FARM_FRIENDS,
  TOP30_FESTIVAL_TARGET_SECONDS,
  TOP30_GROUPS,
  TOP30_PRONOUNS,
  TOP30_SHOP_ITEMS,
  TOP30_STEP_KINDS,
  TOP30_STORIES,
  TOP30_TENSES,
  TOP30_USE_IT,
  advanceCurrent,
  beginTop30Farm,
  buyTop30ShopItem,
  claimTop30DailyBonus,
  currentTop30Step,
  emptyEvidence,
  emptyTop30MethodState,
  evidenceCount,
  evidenceFor,
  gradeCurrent,
  isTop30Day2ReviewUnlocked,
  isTop30FinalUnlocked,
  isTop30GroupUnlocked,
  isTop30VerbMastered,
  nonJePronounCount,
  parseTop30MethodState,
  recommendedTop30Action,
  revealCurrent,
  revealSeason,
  startGroupSession,
  startReviewSession,
  startWiltingSession,
  tapBuildRow,
  top30AllPronounForms,
  top30DarijaMeaning,
  top30FarmFriend,
  top30LocalDayKey,
  top30MethodCounts,
  top30PatternParts,
  top30PresentLadder,
  top30Pronoun,
  top30PronounForm,
  top30StorySentence,
  top30Timeline,
  top30WiltingVerbIds,
  spendTop30Hint,
  type Top30MethodState,
} from "../lib/top30-method";

const EXPECTED_MEANINGS = [
  "يكون", "يكون عندو / يملك", "يمشي", "يدير / يصاوب", "يقدر",
  "يبغي", "خاصّو", "يجي", "ياخد", "يحط",
  "يقول", "يشوف", "يعرف معلومة", "يعرف شخص ولا بلاصة", "يهضر",
  "ياكل", "يخدم", "يسكن", "يعجبو / يبغي", "يتفرّج",
  "يسمع بانتباه", "يشري", "يخلّص", "يقلّب على", "يلقى",
  "يسوّل / يطلب", "يعطي", "يغادر", "يخرج", "يوصل",
];

function beginGroup(groupIndex = 0, state = emptyTop30MethodState()): Top30MethodState {
  return beginTop30Farm(startGroupSession(state, groupIndex, 42), 42);
}

function completeCurrent(state: Top30MethodState, known = true, now = 1_700_000_000_000): Top30MethodState {
  let next = state;
  const step = currentTop30Step(next);
  if (!step) return next;
  if (step.kind === "anchor") return advanceCurrent(next, now);
  if (step.kind === "buildLadder") {
    for (const pronoun of TOP30_PRONOUNS) next = tapBuildRow(next, pronoun.id);
    return advanceCurrent(next, now);
  }
  if (step.kind === "timeJourney") {
    for (let i = 0; i < 6; i += 1) next = revealSeason(next);
  } else {
    next = revealCurrent(next);
  }
  next = gradeCurrent(next, known, now);
  return advanceCurrent(next, now);
}

function completeSession(state: Top30MethodState): Top30MethodState {
  let next = state.session?.phase === "intro" ? beginTop30Farm(state, 42) : state;
  let guard = 0;
  while (next.session?.phase !== "done" && guard < 300) {
    next = completeCurrent(next, true);
    guard += 1;
  }
  return next;
}

function toFirstGradedStep(): Top30MethodState {
  let state = beginGroup(0);
  state = completeCurrent(state); // plant / anchor
  state = completeCurrent(state); // build pronoun beds
  return state; // hide-and-say
}

describe("Happy Farm data", () => {
  it("has six farm zones of five in Top 30 order, split Day 1 and Day 2", () => {
    expect(TOP30_GROUPS).toHaveLength(6);
    expect(TOP30_GROUPS.map((group) => group.verbs.length)).toEqual([5, 5, 5, 5, 5, 5]);
    expect(TOP30_GROUPS.map((group) => group.day)).toEqual([1, 1, 1, 2, 2, 2]);
    expect(TOP30_GROUPS.flatMap((group) => group.verbs.map((verb) => verb.id)))
      .toEqual(top30Verbs.map((verb) => verb.id));
    expect(TOP30_GROUPS.map((group) => group.zoneDarija)).toEqual([
      "حقل البداية",
      "بستان الفواكه",
      "الدفيئة الخضراء",
      "حظيرة الحليب",
      "سوق القرية",
      "مزرعة المهرجان",
    ]);
    expect(TOP30_GROUPS[0].verbs.map((verb) => verb.infinitive))
      .toEqual(["être", "avoir", "aller", "faire", "pouvoir"]);
    expect(TOP30_GROUPS[0].challengeKind).toBe("scarecrow");
    for (const group of TOP30_GROUPS) {
      expect(group.zoneDarija).toMatch(/[؀-ۿ]/);
      expect(group.zoneDarija).not.toMatch(/[A-Za-z]/);
      expect(group.challengeDarija).toMatch(/[؀-ۿ]/);
      expect(group.challengeDarija).not.toMatch(/[A-Za-z]/);
      expect(group.sky).toMatch(/^#[0-9A-F]{6}$/i);
      expect(group.ground).toMatch(/^#[0-9A-F]{6}$/i);
    }
  });

  it("uses exact Arabic-script Darija meanings and distinct farm friends/crops", () => {
    expect(top30Verbs.map((verb) => top30DarijaMeaning(verb))).toEqual(EXPECTED_MEANINGS);
    expect(Object.keys(TOP30_DARIJA_MEANINGS)).toHaveLength(30);
    expect(Object.keys(TOP30_FARM_FRIENDS)).toHaveLength(30);
    expect(TOP30_GROUPS[0].verbs.map((verb) => top30FarmFriend(verb.id).feature))
      .toEqual(["cow", "chicken", "sheep", "pig", "duck"]);
    expect(new Set(Object.values(TOP30_FARM_FRIENDS).map((friend) => friend.feature)).size).toBe(30);
    expect(new Set(Object.values(TOP30_FARM_FRIENDS).map((friend) => friend.nameEnglish)).size).toBe(30);
    for (const verb of top30Verbs) {
      const friend = top30FarmFriend(verb.id);
      expect(["animal", "crop"]).toContain(friend.kind);
      expect(friend.nameDarija).toMatch(/[؀-ۿ]/);
      expect(friend.produceDarija).toMatch(/[؀-ۿ]/);
      expect(friend.color).toMatch(/^#[0-9A-F]{6}$/i);
      expect(TOP30_ANCHORS[verb.id].length).toBeGreaterThan(12);
      expect(TOP30_USE_IT[verb.id].answerFr.length).toBeGreaterThan(12);
    }
  });

  it("covers every pronoun category and all four tenses for every verb", () => {
    expect(TOP30_PRONOUNS.map((pronoun) => pronoun.id))
      .toEqual(["je", "tu", "ilElleOn", "nous", "vous", "ilsElles"]);
    expect(TOP30_TENSES).toEqual(["imparfait", "passeCompose", "present", "futurSimple"]);
    for (const verb of top30Verbs) {
      expect(top30PresentLadder(verb)).toHaveLength(6);
      const all = top30AllPronounForms(verb);
      for (const tense of TOP30_TENSES) {
        expect(all[tense]).toHaveLength(6);
        expect(all[tense].map((row) => row.pronoun.id)).toEqual(TOP30_PRONOUNS.map((p) => p.id));
      }
      for (const pronoun of TOP30_PRONOUNS) {
        expect(top30Timeline(verb, pronoun.id).map((row) => row.marker))
          .toEqual(["Avant, chaque jour", "Hier", "Aujourd'hui", "Demain"]);
      }
    }
    expect(top30PronounForm(verbById.etre, "nous")).toBe("nous sommes");
    expect(top30PronounForm(verbById.avoir, "je")).toBe("j'ai");
    expect(top30PronounForm(verbById.aller, "ilsElles", "futurSimple")).toBe("ils / elles iront");
  });

  it("harvest-festival stories use all five verbs with varied non-je pronouns", () => {
    expect(TOP30_STORIES).toHaveLength(6);
    TOP30_STORIES.forEach((story, groupIndex) => {
      expect(story.segments.map((segment) => segment.verbId))
        .toEqual(TOP30_GROUPS[groupIndex].verbs.map((verb) => verb.id));
      expect(new Set(story.segments.map((segment) => segment.pronoun)).size).toBe(5);
      for (const segment of story.segments) {
        expect(segment.pronoun).not.toBe("je");
        const verb = verbById[segment.verbId];
        expect(conjugate(verb, "present")[top30Pronoun(segment.pronoun).personIndex]).toBe(segment.answer);
        expect(top30StorySentence(segment)).toContain(segment.answer);
      }
    });
  });

  it("pattern parts expose a stem/ending cue for gentle correction", () => {
    const parler = top30PatternParts(verbById.parler, "nous", "present");
    expect(parler.stem).toBe("parl");
    expect(parler.ending).toBe("ons");
    expect(parler.cueDarija).toMatch(/[؀-ۿ]/);
    const future = top30PatternParts(verbById.etre, "vous", "futurSimple");
    expect(future.stem + future.ending).toBe("serez");
    const past = top30PatternParts(verbById.aller, "je", "passeCompose");
    expect(past.ending).toBe("allé");
  });
});

describe("Happy Farm speaking flow", () => {
  it("starts with a farm intro, then one verb micro-loop at a time", () => {
    const intro = startGroupSession(emptyTop30MethodState(), 0, 42);
    expect(intro.session?.phase).toBe("intro");
    expect(currentTop30Step(intro)).toBeNull();
    const state = beginTop30Farm(intro, 42);
    const kinds = state.session!.steps.slice(0, 7).map((step) => step.kind);
    expect(kinds).toEqual(["anchor", "buildLadder", "hideLadder", "meaning", "flip", "timeJourney", "useIt"]);
    expect(state.session!.steps.slice(0, 7).every((step) => step.verbId === "etre")).toBe(true);
  });

  it("interleaves previous-verb recall and ends with a harvest festival", () => {
    const state = beginGroup(0);
    const steps = state.session!.steps;
    const secondVerbStart = steps.findIndex((step) => step.verbId === "avoir" && step.kind === "anchor");
    expect(steps[secondVerbStart + 7]).toMatchObject({
      kind: "meaning", verbId: "etre", meaningDirection: "meaningToVerb", interleave: true,
    });
    const festivalSteps = steps.filter((step) => step.festival);
    expect(festivalSteps.map((step) => step.kind)).toEqual([
      "story", "story", "story", "story", "story", "festivalMeaning", "timeJourney",
    ]);
    expect(new Set(steps.map((step) => step.kind))).toEqual(new Set(TOP30_STEP_KINDS));
    expect(new Set(steps.map((step) => step.pronoun).filter(Boolean)).size).toBeGreaterThanOrEqual(5);
  });

  it("build ladder only accepts pronouns in ladder order", () => {
    let state = beginGroup(0);
    state = completeCurrent(state);
    expect(currentTop30Step(state)?.kind).toBe("buildLadder");
    expect(tapBuildRow(state, "nous").session?.buildReveal).toBe(0);
    state = tapBuildRow(state, "je");
    expect(state.session?.buildReveal).toBe(1);
    expect(advanceCurrent(state).session?.index).toBe(state.session?.index);
    for (const pronoun of TOP30_PRONOUNS.slice(1)) state = tapBuildRow(state, pronoun.id);
    expect(state.session?.buildReveal).toBe(6);
    expect(currentTop30Step(advanceCurrent(state))?.kind).toBe("hideLadder");
  });

  it("planting/building gives no XP, coins, growth, evidence, or mastery", () => {
    let state = beginGroup(0);
    state = completeCurrent(state);
    state = completeCurrent(state);
    expect(state.totalXp).toBe(0);
    expect(state.coins).toBe(0);
    expect(state.session?.growth.etre).toBe(0);
    expect(evidenceFor(state, "etre")).toEqual(emptyEvidence());
    expect(isTop30VerbMastered(state, "etre")).toBe(false);
  });

  it("hide-before-reveal: grading is impossible before spoken reveal", () => {
    const state = toFirstGradedStep();
    expect(currentTop30Step(state)?.kind).toBe("hideLadder");
    expect(gradeCurrent(state, true)).toBe(state);
    const revealed = revealCurrent(state);
    expect(revealed.session?.revealed).toBe(true);
    const graded = gradeCurrent(revealed, true, 123);
    expect(graded.session?.feedback).toMatchObject({ known: true, growth: 25, coinsEarned: 5 });
    expect(graded.session?.growth.etre).toBe(25);
    expect(graded.coins).toBe(5);
    expect(graded.totalXp).toBeGreaterThan(0);
    expect(nonJePronounCount(evidenceFor(graded, "etre"))).toBe(5);
  });

  it("season cards reveal one by one and only then can be graded", () => {
    let state = beginGroup(0);
    for (let i = 0; i < 5; i += 1) state = completeCurrent(state);
    expect(currentTop30Step(state)?.kind).toBe("timeJourney");
    expect(revealCurrent(state).session?.revealed).toBe(false);
    state = revealSeason(state);
    expect(state.session?.seasonReveal).toBe(1);
    expect(gradeCurrent(state, true)).toBe(state);
    state = revealSeason(revealSeason(revealSeason(state)));
    expect(state.session?.revealed).toBe(true);
    const graded = gradeCurrent(state, true, 123);
    expect(Object.keys(evidenceFor(graded, "etre").tenses)).toHaveLength(4);
  });

  it("wrong answers reset the sunny streak, use a forgiving water drop, and return after 1/3/7", () => {
    let state = toFirstGradedStep();
    state = gradeCurrent(revealCurrent(state), false, 100);
    expect(state.session?.sunnyStreak).toBe(0);
    expect(state.session?.waterDrops).toBe(2);
    expect(state.session?.feedback?.returnIn).toBe(1);
    const firstRetryIndex = state.session!.steps.findIndex((step) => step.returnVisit);
    expect(firstRetryIndex).toBe(state.session!.index + 2);

    state = advanceCurrent(state);
    state = completeCurrent(state, true);
    expect(currentTop30Step(state)).toMatchObject({ kind: "hideLadder", returnVisit: true, attempts: 1 });
    state = gradeCurrent(revealCurrent(state), false, 101);
    expect(state.session?.feedback?.returnIn).toBe(3);
    expect(state.session!.steps.findIndex((step, index) => index > state.session!.index && step.returnVisit))
      .toBe(state.session!.index + 4);

    state = advanceCurrent(state);
    for (let i = 0; i < 3; i += 1) state = completeCurrent(state, true);
    expect(currentTop30Step(state)).toMatchObject({ kind: "hideLadder", returnVisit: true, attempts: 2 });
    state = gradeCurrent(revealCurrent(state), false, 102);
    expect(state.session?.feedback?.returnIn).toBe(7);
    expect(state.session!.steps.findIndex((step, index) => index > state.session!.index && step.returnVisit))
      .toBe(state.session!.index + 8);
    expect(state.session?.waterDrops).toBeGreaterThanOrEqual(1);

    // Retries never run out: a fourth miss returns again after seven missions.
    state = advanceCurrent(state);
    for (let i = 0; i < 7; i += 1) state = completeCurrent(state, true);
    expect(currentTop30Step(state)).toMatchObject({ kind: "hideLadder", returnVisit: true, attempts: 3 });
    state = gradeCurrent(revealCurrent(state), false, 103);
    expect(state.session?.feedback?.returnIn).toBe(7);
  });

  it("known hidden recalls grow, harvest produce, earn coins and unlock the next farm", () => {
    const state = completeSession(beginGroup(0));
    expect(state.session?.phase).toBe("done");
    expect(state.completedGroups).toEqual([0]);
    expect(state.session?.starsEarned).toBe(3);
    expect(state.groupStars["0"]).toBe(3);
    expect(state.totalXp).toBeGreaterThan(300);
    expect(state.coins).toBeGreaterThan(100);
    expect(state.bestSunnyStreak).toBeGreaterThan(10);
    expect(state.harvestedVerbIds).toEqual(expect.arrayContaining(["etre", "avoir", "aller", "faire", "pouvoir"]));
    expect(isTop30GroupUnlocked(state, 1)).toBe(true);
    for (const verb of TOP30_GROUPS[0].verbs) {
      expect(state.session?.growth[verb.id]).toBe(100);
      expect(isTop30VerbMastered(state, verb.id)).toBe(true);
      expect(evidenceCount(evidenceFor(state, verb.id))).toBe(4);
    }
    expect(top30MethodCounts(state)).toMatchObject({ mastered: 5, harvested: 5, stars: 3 });
  });

  it("festival timer is gentle and awards a completion coin bonus inside the target", () => {
    let state = beginGroup(0);
    let guard = 0;
    while (state.session?.phase !== "festival" && guard < 100) {
      state = completeCurrent(state, true, 10_000);
      guard += 1;
    }
    expect(state.session?.phase).toBe("festival");
    expect(state.session?.festivalStartedAt).toBe(10_000);
    const coinsBeforeFestival = state.coins;
    guard = 0;
    while (state.session?.phase !== "done" && guard < 100) {
      state = completeCurrent(state, true, 10_000 + (TOP30_FESTIVAL_TARGET_SECONDS - 10) * 1000);
      guard += 1;
    }
    expect(state.session?.festivalSeconds).toBe(TOP30_FESTIVAL_TARGET_SECONDS - 10);
    expect(state.coins).toBeGreaterThan(coinsBeforeFestival);
    expect(state.session?.coinsEarned).toBeGreaterThan(0);
  });

  it("mastery still requires meaning, non-je pronouns, tenses, and use-it", () => {
    const base = emptyTop30MethodState();
    const partial: Top30MethodState = {
      ...base,
      evidence: {
        etre: {
          ...emptyEvidence(),
          meaningToVerb: true,
          verbToMeaning: true,
          pronouns: { je: true, tu: true },
          tenses: { present: true },
          production: true,
          useIt: false,
        },
      },
    };
    expect(isTop30VerbMastered(partial, "etre")).toBe(false);
    const full: Top30MethodState = {
      ...partial,
      evidence: {
        etre: {
          ...partial.evidence.etre,
          pronouns: { tu: true, ilElleOn: true, nous: true, vous: true },
          tenses: { present: true, futurSimple: true },
          useIt: true,
        },
      },
    };
    expect(isTop30VerbMastered(full, "etre")).toBe(true);
  });
});

describe("farm retention: daily bonus, shop, hints, wilting", () => {
  it("daily harvest bonus is paid once per local day and builds the streak", () => {
    const day1 = new Date(2026, 0, 1, 12).getTime();
    const day1Later = new Date(2026, 0, 1, 23).getTime();
    const day2 = new Date(2026, 0, 2, 8).getTime();
    let state = claimTop30DailyBonus(emptyTop30MethodState(), day1);
    expect(state.coins).toBe(TOP30_DAILY_BONUS_COINS);
    expect(state.streakDays).toBe(1);
    expect(state.lastDailyBonusDay).toBe(top30LocalDayKey(day1));
    state = claimTop30DailyBonus(state, day1Later);
    expect(state.coins).toBe(TOP30_DAILY_BONUS_COINS);
    state = claimTop30DailyBonus(state, day2);
    expect(state.coins).toBe(TOP30_DAILY_BONUS_COINS * 2);
    expect(state.streakDays).toBe(2);
  });

  it("streak freeze protects exactly one missed day", () => {
    const day1 = new Date(2026, 0, 1, 12).getTime();
    const day3 = new Date(2026, 0, 3, 12).getTime();
    const protectedState = claimTop30DailyBonus({
      ...emptyTop30MethodState(),
      streakDays: 5,
      lastPlayedDay: top30LocalDayKey(day1),
      lastDailyBonusDay: top30LocalDayKey(day1),
      streakFreeze: 1,
    }, day3);
    expect(protectedState.streakDays).toBe(6);
    expect(protectedState.streakFreeze).toBe(0);

    const unprotected = claimTop30DailyBonus({
      ...emptyTop30MethodState(),
      streakDays: 5,
      lastPlayedDay: top30LocalDayKey(day1),
      lastDailyBonusDay: top30LocalDayKey(day1),
    }, day3);
    expect(unprotected.streakDays).toBe(1);
  });

  it("shop spends coins on visible decorations and helpful items without false mastery", () => {
    let state: Top30MethodState = { ...emptyTop30MethodState(), coins: 500 };
    for (const id of ["flowers", "fence", "windmill", "barnUpgrade"] as const) {
      const before = state.coins;
      state = buyTop30ShopItem(state, id);
      expect(state.decorations).toContain(id);
      expect(state.coins).toBeLessThan(before);
    }
    const ownedCoins = state.coins;
    state = buyTop30ShopItem(state, "flowers");
    expect(state.coins).toBe(ownedCoins);
    state = buyTop30ShopItem(state, "hintToken");
    state = buyTop30ShopItem(state, "streakFreeze");
    expect(state.hintTokens).toBe(1);
    expect(state.streakFreeze).toBe(1);
    expect(top30MethodCounts(state).mastered).toBe(0);
    expect(state.harvestedVerbIds).toEqual([]);

    const poor = buyTop30ShopItem({ ...emptyTop30MethodState(), coins: 1 }, "windmill");
    expect(poor.coins).toBe(1);
    expect(poor.decorations).toEqual([]);
    expect(TOP30_SHOP_ITEMS.map((item) => item.id)).toEqual([
      "flowers", "fence", "hintToken", "streakFreeze", "windmill", "barnUpgrade",
    ]);
  });

  it("hint tokens reveal one pattern cue before the answer and cannot be reused", () => {
    const state = { ...toFirstGradedStep(), hintTokens: 1 };
    const hinted = spendTop30Hint(state);
    expect(hinted.hintTokens).toBe(0);
    expect(hinted.session?.hintRevealed).toBe(true);
    expect(hinted.session?.revealed).toBe(false);
    expect(spendTop30Hint(hinted)).toBe(hinted);
    const noTokens = toFirstGradedStep();
    expect(spendTop30Hint(noTokens)).toBe(noTokens);
  });

  it("wilting crops are based on lastReviewed/next recall and get a short watering round", () => {
    const now = new Date(2026, 0, 10, 12).getTime();
    const state: Top30MethodState = {
      ...emptyTop30MethodState(),
      harvestedVerbIds: ["etre", "avoir"],
      evidence: {
        etre: {
          ...emptyEvidence(),
          lastAt: now - 4 * 86400000,
          nextRecallAt: now - 86400000,
        },
        avoir: {
          ...emptyEvidence(),
          lastAt: now - 86400000,
          nextRecallAt: now + 86400000,
        },
      },
    };
    expect(top30WiltingVerbIds(state, now)).toEqual(["etre"]);
    const session = startWiltingSession(state, now);
    expect(session.session?.kind).toBe("wilting");
    expect(session.session?.steps).toHaveLength(1);
    expect(session.session?.steps[0].verbId).toBe("etre");
    const done = completeSession(session);
    expect(done.session?.phase).toBe("done");
    expect(evidenceFor(done, "etre").lastAt).toBe(1_700_000_000_000);
  });
});

describe("farm unlocks and reviews", () => {
  it("locks future farms and gates Day 2 behind the watering review", () => {
    const empty = emptyTop30MethodState();
    expect(isTop30GroupUnlocked(empty, 0)).toBe(true);
    expect(isTop30GroupUnlocked(empty, 1)).toBe(false);
    expect(startGroupSession(empty, 1).session).toBeNull();
    expect(isTop30Day2ReviewUnlocked(empty)).toBe(false);
    expect(recommendedTop30Action(empty)).toEqual({ kind: "group", groupIndex: 0 });

    let state = empty;
    for (const groupIndex of [0, 1, 2]) {
      state = completeSession(startGroupSession(state, groupIndex, 42));
    }
    expect(isTop30Day2ReviewUnlocked(state)).toBe(true);
    expect(isTop30GroupUnlocked(state, 3)).toBe(false);
    expect(recommendedTop30Action(state)).toEqual({ kind: "day2Review" });

    state = completeSession(startReviewSession(state, "day2Review", 42));
    expect(state.day2ReviewDone).toBe(true);
    expect(isTop30GroupUnlocked(state, 3)).toBe(true);
    expect(recommendedTop30Action(state)).toEqual({ kind: "group", groupIndex: 3 });

    for (const groupIndex of [3, 4, 5]) {
      state = completeSession(startGroupSession(state, groupIndex, 42));
    }
    expect(isTop30FinalUnlocked(state)).toBe(true);
    expect(recommendedTop30Action(state)).toEqual({ kind: "final" });
    state = completeSession(startReviewSession(state, "final", 42));
    expect(state.finalDone).toBe(true);
    expect(top30MethodCounts(state).mastered).toBe(30);
    expect(top30MethodCounts(state).harvested).toBe(30);
    expect(top30MethodCounts(state).stars).toBe(18);
  });

  it("review/final missions cover drill types, pronouns, tenses, and festival steps", () => {
    const unlocked: Top30MethodState = {
      ...emptyTop30MethodState(),
      completedGroups: [0, 1, 2, 3, 4, 5],
      day2ReviewDone: true,
    };
    const review = startReviewSession(unlocked, "day2Review", 7);
    expect(review.session?.steps).toHaveLength(20);
    expect(review.session?.steps.filter((step) => step.festival)).toHaveLength(5);
    const final = startReviewSession(unlocked, "final", 7);
    expect(final.session?.steps).toHaveLength(35);
    const kinds = new Set(final.session!.steps.map((step) => step.kind));
    for (const kind of ["meaning", "flip", "timeJourney", "useIt", "error", "hideLadder", "festivalMeaning"]) {
      expect(kinds.has(kind as never)).toBe(true);
    }
    const pronouns = new Set(final.session!.steps.flatMap((step) => [step.pronoun, step.sourcePronoun]).filter(Boolean));
    for (const pronoun of TOP30_PRONOUNS) expect(pronouns.has(pronoun.id)).toBe(true);
  });
});

describe("resume and migration", () => {
  it("exact resume preserves step, build/season progress, feedback, growth, coins and shop state", () => {
    let state = beginGroup(0);
    state = completeCurrent(state);
    state = tapBuildRow(state, "je");
    const resumedBuild = parseTop30MethodState(JSON.parse(JSON.stringify(state)));
    expect(resumedBuild.session?.index).toBe(state.session?.index);
    expect(resumedBuild.session?.buildReveal).toBe(1);

    state = {
      ...toFirstGradedStep(),
      coins: 77,
      decorations: ["flowers", "windmill"],
      hintTokens: 2,
      streakFreeze: 1,
      lastDailyBonusDay: "2026-01-01",
      dailyBonusCoins: TOP30_DAILY_BONUS_COINS,
    };
    state = spendTop30Hint(state);
    state = gradeCurrent(revealCurrent(state), false, 123);
    const resumed = parseTop30MethodState(JSON.parse(JSON.stringify(state)));
    expect(resumed.version).toBe(4);
    expect(resumed.session?.feedback).toEqual(state.session?.feedback);
    expect(resumed.session?.steps).toEqual(state.session?.steps);
    expect(resumed.session?.waterDrops).toBe(2);
    expect(resumed.session?.hintRevealed).toBe(true);
    expect(resumed.coins).toBe(77);
    expect(resumed.decorations).toEqual(["flowers", "windmill"]);
    expect(resumed.hintTokens).toBe(1);
    expect(resumed.streakFreeze).toBe(1);
    expect(resumed.lastDailyBonusDay).toBe("2026-01-01");
    expect(resumed.totalXp).toBe(state.totalXp);
  });

  it("migrates v3 progress/session to Happy Farm without losing XP, stars or completion", () => {
    const migrated = parseTop30MethodState({
      version: 3,
      completedGroups: [0],
      day2ReviewDone: false,
      totalXp: 321,
      bestCombo: 9,
      streakDays: 4,
      lastPlayedDay: "2026-01-01",
      groupStars: { "0": 3 },
      capturedVerbIds: ["etre", "avoir"],
      evidence: {
        etre: {
          meaningToVerb: true,
          verbToMeaning: true,
          pronouns: { je: true, tu: true },
          tenses: { present: true },
          production: true,
          useIt: false,
          correct: 4,
          wrong: 1,
          lastAt: 100,
          nextRecallAt: 200,
          recallStage: 1,
        },
      },
      session: {
        kind: "group",
        groupIndex: 0,
        phase: "boss",
        index: 1,
        revealed: true,
        buildReveal: 0,
        gateReveal: 2,
        combo: 6,
        bestCombo: 8,
        xpEarned: 120,
        hearts: 2,
        monsterHealth: { etre: 25, avoir: 0 },
        bossHealth: 60,
        bossMaxHealth: 140,
        verbResults: { etre: { known: 3, hard: 1 } },
        starsEarned: 0,
        srsReported: false,
        seed: 42,
        startedAt: 1000,
        feedback: {
          known: true,
          xpEarned: 32,
          damage: 20,
          comboAfter: 6,
          heartsAfter: 2,
          heartsRefilled: false,
          miniBossIn: null,
          captured: false,
          critical: true,
        },
        steps: [
          {
            id: "old-1", kind: "story", verbId: "etre", verbIndex: 0,
            pronoun: "ilElleOn", tense: "present", promptFr: "Il …", answerFr: "Il est fatigué.",
            attempts: 0, interleave: false, boss: true, miniBoss: false,
          },
          {
            id: "old-2", kind: "bossMeaning", verbId: "pouvoir", verbIndex: 4,
            meaningDirection: "meaningToVerb", promptFr: "يقدر", answerFr: "pouvoir",
            attempts: 1, interleave: true, boss: true, miniBoss: true,
          },
        ],
      },
    });
    expect(migrated.version).toBe(4);
    expect(migrated.totalXp).toBe(321);
    expect(migrated.bestSunnyStreak).toBe(9);
    expect(migrated.streakDays).toBe(4);
    expect(migrated.completedGroups).toEqual([0]);
    expect(migrated.groupStars["0"]).toBe(3);
    expect(migrated.harvestedVerbIds).toEqual(["etre", "avoir"]);
    expect(migrated.coins).toBe(0);
    expect(migrated.session?.phase).toBe("festival");
    expect(migrated.session?.index).toBe(1);
    expect(migrated.session?.revealed).toBe(true);
    expect(migrated.session?.seasonReveal).toBe(2);
    expect(migrated.session?.sunnyStreak).toBe(6);
    expect(migrated.session?.waterDrops).toBe(2);
    expect(migrated.session?.growth).toEqual({ etre: 75, avoir: 100 });
    expect(migrated.session?.festivalGrowth).toBe(80);
    expect(migrated.session?.festivalMaxGrowth).toBe(140);
    expect(migrated.session?.steps[1]).toMatchObject({ kind: "festivalMeaning", festival: true, returnVisit: true });
    expect(migrated.session?.feedback).toMatchObject({
      known: true, growth: 20, sunnyAfter: 6, waterAfter: 2, sunnyBonus: true,
    });
    // Partial old evidence is not upgraded into false mastery.
    expect(isTop30VerbMastered(migrated, "etre")).toBe(false);
  });

  it("migrates v2 evidence/completion, resets rejected session, no false mastery", () => {
    const migrated = parseTop30MethodState({
      version: 2,
      completedGroups: [0, 99, 0],
      day2ReviewDone: false,
      session: { phase: "drills", queue: [{ kind: "meaningToVerb" }] },
      evidence: {
        etre: {
          meaningToVerb: true,
          verbToMeaning: true,
          pronouns: { je: true, tu: true, nous: true, vous: true, ilsElles: true },
          tenses: { present: true, futurSimple: true },
          production: true,
          correct: 9,
          wrong: 1,
        },
      },
    });
    expect(migrated.version).toBe(4);
    expect(migrated.completedGroups).toEqual([0]);
    expect(migrated.session).toBeNull();
    expect(evidenceFor(migrated, "etre").meaningToVerb).toBe(true);
    expect(nonJePronounCount(evidenceFor(migrated, "etre"))).toBe(4);
    expect(evidenceFor(migrated, "etre").useIt).toBe(false);
    expect(isTop30VerbMastered(migrated, "etre")).toBe(false);
  });

  it("migrates v1 je-only proof without inventing non-je evidence", () => {
    const migrated = parseTop30MethodState({
      version: 1,
      evidence: { etre: { meaningToVerb: true, verbToMeaning: true, tenseProof: true } },
    });
    expect(migrated.version).toBe(4);
    expect(evidenceFor(migrated, "etre").pronouns.je).toBe(true);
    expect(nonJePronounCount(evidenceFor(migrated, "etre"))).toBe(0);
    expect(isTop30VerbMastered(migrated, "etre")).toBe(false);
  });

  it("junk state is safe", () => {
    for (const raw of [null, undefined, 42, "nope", [], { version: 99 }, { version: 4, session: { steps: "x" } }]) {
      const parsed = parseTop30MethodState(raw);
      expect(parsed.version).toBe(4);
      expect(parsed.session).toBeNull();
      expect(parsed.coins).toBe(0);
      expect(parsed.decorations).toEqual([]);
    }
  });
});

describe("Happy Farm UI source guarantees", () => {
  const method = readFileSync("components/Top30Method.tsx", "utf8");
  const verbMaster = readFileSync("components/VerbMaster.tsx", "utf8");
  const cv = readFileSync("components/Top30Cv.tsx", "utf8");
  const sound = readFileSync("lib/top30-sound.ts", "utf8");
  const css = readFileSync("app/globals.css", "utf8");
  const farmUi = `${method}\n${verbMaster}\n${cv}`;

  it("hub has exact title/subtitle, stats, CTA, preserved pills, shop and wilting entry", () => {
    expect(verbMaster).toContain("لعبة مزرعة الأفعال السعيدة");
    expect(verbMaster).toContain("ستة عوالم، خمسة محاصيل وحيوانات في كل مزرعة. قل الصيغة الصحيحة بصوت عالٍ لتسقي وتطعم وتحصد!");
    expect(verbMaster).toContain("🧺 Récolte");
    expect(verbMaster).toContain("/30");
    expect(verbMaster).toContain("XP {methodCounts?.totalXp");
    expect(verbMaster).toContain("★ {methodCounts?.stars ?? 0}/18");
    expect(verbMaster).toContain("عملات");
    expect(verbMaster).toContain("أيام");
    expect(verbMaster).toContain("كمل المغامرة / Entrer dans la Ferme");
    expect(verbMaster).toContain('label: "Top 30 — 4 temps"');
    expect(verbMaster).toContain("كل الأفعال (${total})");
    expect(verbMaster).toContain("Top30FarmMap");
    expect(verbMaster).toContain("Top30FarmShop");
    expect(verbMaster).toContain("محاصيل عطشانة");
    expect(verbMaster).toContain("claimTop30DailyBonus");
    const start = verbMaster.indexOf('tab === "top30"');
    const end = verbMaster.indexOf('\n      ) : (\n        <>\n      <Panel>', start);
    const hub = verbMaster.slice(start, end);
    expect(hub.match(/variant="primary"/g)).toHaveLength(1);
    expect(hub).toContain('variant="secondary"');
    expect(hub).toContain("نهضر على السيرة الذاتية ديالي");
    expect(hub).toContain("مرجع هادئ");
    expect(hub).not.toContain("<table");
  });

  it("session is a bright farm game with growth, rewards, festival timer and Nounou", () => {
    for (const marker of [
      "Top30FarmMap", "Top30FarmAvatar", "Top30FarmScene", "Top30FarmShop",
      "GrowthBar", "SoulFox", "top30-plot-current", "top30-flip-card",
      "top30-season-card", "top30-reward-float", "top30-water-drop",
      "data-decoration", "festivalClock", "TOP30_FESTIVAL_TARGET_SECONDS",
      "عرفتها", "باقي صعيبة", "قلت الجواب بصوت عالي",
      "onPointerDown", "onPointerUp", "VoiceRecorder",
      "بين التلميحات", "استعمل بطاقة تلميح",
    ]) {
      expect(method, marker).toContain(marker);
    }
    expect(method).not.toContain("correctChoice");
    expect(method).not.toContain("storyChoices");
    expect(method).not.toContain("<table");
    expect(method).not.toContain("Top30TrioTable");
    expect(method).not.toContain("<input");
    expect(method).not.toContain("<textarea");
    expect(method).toContain("bottom-[calc(var(--bottom-nav-h)+env(safe-area-inset-bottom))]");
  });

  it("no monster/battle copy remains in the Top 30 UI", () => {
    expect(farmUi).not.toMatch(/\b(monster|battle|boss|combo|hearts|captured|damage|critical|portal|spell)\b/i);
    expect(farmUi).not.toContain("وحش");
    expect(farmUi).not.toContain("معركة");
    expect(css).not.toContain("top30-monster");
  });

  it("CV verb tag is farm friend + meaning + ladder rows + timeline, no table wall", () => {
    expect(cv).toContain("Top30FarmAvatar");
    expect(cv).toContain("top30FarmFriend");
    expect(cv).toContain("Top30PresentLadder");
    expect(cv).toContain("Top30PronounTimeline");
    expect(cv).not.toContain("Top30PronounSelector");
    expect(cv).not.toContain("<table");
    expect(cv).not.toContain("<input");
  });

  it("audio is generated farm SFX plus exact real recordings only; no TTS or speech recognition", () => {
    expect(sound).toContain("AudioContext");
    expect(sound).toContain("createOscillator");
    for (const kind of ['"water"', '"feed"', '"coin"', '"sunny"', '"nudge"', '"harvest"', '"festival"', '"bird"', '"shop"']) {
      expect(sound).toContain(kind);
    }
    expect(sound).toContain("TOP30_SOUND_MUTE_KEY");
    expect(method).toContain("loadTop30SoundMuted");
    expect(method).toContain("saveTop30SoundMuted");
    expect(method).toContain("aria-pressed={muted}");
    expect(method).toContain("recordingFor(text)");
    expect(method).toContain("proxyUrlFor(recording)");
    expect(method).toContain("ما كاينش تسجيل بصوت إنسان حقيقي لهاد الجملة بالضبط بعد");
    for (const source of [method, verbMaster, cv, sound]) {
      expect(source).not.toContain("speechSynthesis");
      expect(source).not.toContain("SpeechSynthesisUtterance");
      expect(source).not.toContain("SpeechRecognition");
      expect(source).not.toContain("webkitSpeechRecognition");
    }
  });

  it("farm animations respect reduced motion and use transform/opacity", () => {
    expect(css).toContain("@media (prefers-reduced-motion: reduce)");
    for (const marker of [
      ".top30-farm-scene", ".top30-wood", ".top30-plot-mastered",
      ".top30-plot-wilting", ".top30-friend-happy", ".top30-friend-nudge",
      ".top30-reward-float", ".top30-water-drop", ".top30-windmill-blades",
      ".top30-flip-card", ".top30-plot-current",
    ]) {
      expect(css, marker).toContain(marker);
    }
  });
});
