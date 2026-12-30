import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { conjugate, top30Verbs, verbById, withSubject } from "../data/verb-master";
import { darijaAr } from "../lib/darija-ar";
import {
  TOP30_DARIJA_MEANINGS,
  TOP30_GROUPS,
  TOP30_STORIES,
  advanceLearn,
  answerCurrent,
  emptyTop30MethodState,
  evidenceCount,
  evidenceFor,
  isTop30VerbMastered,
  nextAfterFeedback,
  parseTop30MethodState,
  recommendedTop30Action,
  revealCurrent,
  startGroupSession,
  startReviewSession,
  top30DarijaMeaning,
  top30MethodCounts,
  top30StorySentence,
} from "../lib/top30-method";

const EXPECTED_MEANINGS = [
  "يكون", "يكون عندو / يملك", "يمشي", "يدير / يصاوب", "يقدر",
  "يبغي", "خاصّو", "يجي", "ياخد", "يحط",
  "يقول", "يشوف", "يعرف معلومة", "يعرف شخص ولا بلاصة", "يهضر",
  "ياكل", "يخدم", "يسكن", "يعجبو / يبغي", "يتفرّج",
  "يسمع بانتباه", "يشري", "يخلّص", "يقلّب على", "يلقى",
  "يسوّل / يطلب", "يعطي", "يغادر", "يخرج", "يوصل",
];

function answerCorrectly(state = emptyTop30MethodState()) {
  let next = revealCurrent(state);
  const item = next.session!.queue[next.session!.index];
  next = answerCurrent(next, item.correctChoice, 123);
  return nextAfterFeedback(next);
}

describe("Top 30 two-day method data", () => {
  it("has six groups of five in the existing Top 30 order, split 15 + 15", () => {
    expect(TOP30_GROUPS).toHaveLength(6);
    expect(TOP30_GROUPS.map((group) => group.verbs.length)).toEqual([5, 5, 5, 5, 5, 5]);
    expect(TOP30_GROUPS.map((group) => group.day)).toEqual([1, 1, 1, 2, 2, 2]);
    expect(TOP30_GROUPS.flatMap((group) => group.verbs.map((verb) => verb.id)))
      .toEqual(top30Verbs.map((verb) => verb.id));
    expect(TOP30_GROUPS[0].verbs.map((verb) => verb.infinitive))
      .toEqual(["être", "avoir", "aller", "faire", "pouvoir"]);
    expect(TOP30_GROUPS[5].verbs.map((verb) => verb.infinitive))
      .toEqual(["demander", "donner", "partir", "sortir", "arriver"]);
  });

  it("uses the exact Arabic-script Darija meaning for every verb", () => {
    expect(top30Verbs.map((verb) => top30DarijaMeaning(verb))).toEqual(EXPECTED_MEANINGS);
    expect(Object.keys(TOP30_DARIJA_MEANINGS)).toHaveLength(30);
    for (const meaning of EXPECTED_MEANINGS) {
      expect(meaning).toMatch(/[؀-ۿ]/);
      expect(meaning).not.toMatch(/[A-Za-z]/);
    }
  });

  it("each story uses all five target verbs as je in the present", () => {
    expect(TOP30_STORIES).toHaveLength(6);
    for (const story of TOP30_STORIES) {
      const group = TOP30_GROUPS[story.groupIndex];
      expect(story.segments.map((segment) => segment.verbId))
        .toEqual(group.verbs.map((verb) => verb.id));
      for (const segment of story.segments) {
        const verb = verbById[segment.verbId];
        expect(segment.answer).toBe(conjugate(verb, "present")[0]);
        expect(top30StorySentence(segment)).toContain(segment.answer);
        expect(top30StorySentence(segment)).toMatch(/^(Je |J')/);
      }
    }
  });

  it("protects French time markers from Darija conversion", () => {
    const title = darijaAr("9ra b sout 3ali: Avant / Hier / Aujourd'hui / Demain");
    expect(title).toContain("Avant / Hier / Aujourd'hui / Demain");
    expect(title).not.toContain("وجوردهوي");
    expect(darijaAr("Aujourd'hui (lyoum)")).toContain("Aujourd'hui");
    expect(darijaAr("Avant, chaque jour, je mangeais.")).toContain("Avant, chaque jour");
    const src = readFileSync("components/VerbMaster.tsx", "utf8");
    expect(src).toContain('"Aujourd\'hui": "Aujourd\'hui"');
    expect(src).not.toContain("وجوردهوي");
  });
});

describe("Top 30 method sessions and mastery", () => {
  it("learns five verbs, then recalls both directions shuffled", () => {
    let state = startGroupSession(emptyTop30MethodState(), 0, 42);
    for (let i = 0; i < 5; i += 1) state = advanceLearn(state);
    expect(state.session?.phase).toBe("recall");
    expect(state.session?.queue).toHaveLength(10);
    expect(state.session?.queue.filter((item) => item.kind === "meaningToVerb")).toHaveLength(5);
    expect(state.session?.queue.filter((item) => item.kind === "verbToMeaning")).toHaveLength(5);
    for (let i = 1; i < state.session!.queue.length; i += 1) {
      expect(state.session!.queue[i].verbId).not.toBe(state.session!.queue[i - 1].verbId);
    }
  });

  it("mastery requires three separated evidence types", () => {
    let state = startGroupSession(emptyTop30MethodState(), 0, 7);
    for (let i = 0; i < 5; i += 1) state = advanceLearn(state);
    while (state.session?.phase === "recall") state = answerCorrectly(state);
    expect(state.session?.phase).toBe("tense");
    for (const verb of TOP30_GROUPS[0].verbs) {
      expect(evidenceCount(evidenceFor(state, verb.id))).toBe(2);
      expect(isTop30VerbMastered(state, verb.id)).toBe(false);
    }
    while (state.session?.phase === "tense") state = answerCorrectly(state);
    expect(state.session?.phase).toBe("story");
    for (const verb of TOP30_GROUPS[0].verbs) {
      expect(evidenceCount(evidenceFor(state, verb.id))).toBe(3);
      expect(isTop30VerbMastered(state, verb.id)).toBe(true);
    }
    expect(top30MethodCounts(state).mastered).toBe(5);
  });

  it("tense surprise choices are the four je forms", () => {
    let state = startGroupSession(emptyTop30MethodState(), 1, 99);
    for (let i = 0; i < 5; i += 1) state = advanceLearn(state);
    while (state.session?.phase === "recall") state = answerCorrectly(state);
    const item = state.session!.queue[0];
    const verb = verbById[item.verbId];
    expect(item.kind).toBe("tense");
    expect(new Set(item.choices)).toEqual(new Set([
      withSubject(0, conjugate(verb, "imparfait")[0]),
      withSubject(0, conjugate(verb, "passeCompose")[0]),
      withSubject(0, conjugate(verb, "present")[0]),
      withSubject(0, conjugate(verb, "futurSimple")[0]),
    ]));
  });

  it("wrong answers requeue after three items and again at the end", () => {
    let state = startGroupSession(emptyTop30MethodState(), 0, 123);
    for (let i = 0; i < 5; i += 1) state = advanceLearn(state);
    const first = state.session!.queue[0];
    const wrongChoice = first.choices.find((choice) => choice !== first.correctChoice)!;
    state = answerCurrent(revealCurrent(state), wrongChoice, 456);
    const queue = state.session!.queue;
    expect(queue).toHaveLength(12);
    expect(queue[4].verbId).toBe(first.verbId);
    expect(queue[4].kind).toBe(first.kind);
    expect(queue[queue.length - 1].verbId).toBe(first.verbId);
    expect(queue[queue.length - 1].kind).toBe(first.kind);
    expect(evidenceFor(state, first.verbId)[first.kind]).toBe(false);
    expect(evidenceFor(state, first.verbId).wrong).toBe(1);
  });

  it("Day 2 review covers first 15 and final covers all 30", () => {
    const review = startReviewSession(emptyTop30MethodState(), "day2Review", 5);
    expect(review.session?.queue).toHaveLength(15);
    expect(new Set(review.session?.queue.map((item) => item.verbId)).size).toBe(15);
    const final = startReviewSession(emptyTop30MethodState(), "final", 5);
    expect(final.session?.queue).toHaveLength(30);
    expect(new Set(final.session?.queue.map((item) => item.verbId)).size).toBe(30);
  });

  it("recommended order is Day 1 groups, Day 2 review, Day 2 groups, final", () => {
    const base = emptyTop30MethodState();
    expect(recommendedTop30Action(base)).toEqual({ kind: "group", groupIndex: 0 });
    expect(recommendedTop30Action({ ...base, completedGroups: [0, 1, 2] }))
      .toEqual({ kind: "day2Review" });
    expect(recommendedTop30Action({ ...base, completedGroups: [0, 1, 2], day2ReviewDone: true }))
      .toEqual({ kind: "group", groupIndex: 3 });
    expect(recommendedTop30Action({
      ...base,
      completedGroups: [0, 1, 2, 3, 4, 5],
      day2ReviewDone: true,
    })).toEqual({ kind: "final" });
  });
});

describe("Top 30 method persistence and UI constraints", () => {
  it("parses exact resume and rejects junk without losing valid evidence", () => {
    let state = startGroupSession(emptyTop30MethodState(), 2, 2026);
    state = advanceLearn(state);
    state = advanceLearn(state);
    const restored = parseTop30MethodState(JSON.parse(JSON.stringify(state)));
    expect(restored.session?.groupIndex).toBe(2);
    expect(restored.session?.phase).toBe("learn");
    expect(restored.session?.index).toBe(2);

    const junk = parseTop30MethodState({
      evidence: {
        etre: { meaningToVerb: true, verbToMeaning: "yes", tense: true, correct: -4, wrong: 2 },
        unknown: { meaningToVerb: true },
      },
      completedGroups: [0, 0, 9, "1"],
      day2ReviewDone: "yes",
      session: { kind: "group", groupIndex: 99, phase: "recall", queue: "nope" },
    });
    expect(junk.evidence.etre.meaningToVerb).toBe(true);
    expect(junk.evidence.etre.verbToMeaning).toBe(false);
    expect(junk.evidence.etre.correct).toBe(0);
    expect(junk.evidence.unknown).toBeUndefined();
    expect(junk.completedGroups).toEqual([0]);
    expect(junk.day2ReviewDone).toBe(false);
    expect(junk.session).toBeNull();
    expect(parseTop30MethodState(null).session).toBeNull();
    expect(parseTop30MethodState("junk").completedGroups).toEqual([]);
  });

  it("new session is speaking-only: no typing and no synthetic audio", () => {
    const src = readFileSync("components/Top30Method.tsx", "utf8");
    expect(src).not.toMatch(/<input|<textarea|contentEditable|speechSynthesis|SpeechRecognition/);
    expect(src).toContain("قلت الجواب بصوت عالي");
    expect(src).toContain("bottom-[calc(var(--bottom-nav-h)+env(safe-area-inset-bottom))]");
    expect(src).not.toMatch(/\b(9ra|lyoum|lbar7|ghadda|t7afdat|moraja3a)\b/);
  });
});
