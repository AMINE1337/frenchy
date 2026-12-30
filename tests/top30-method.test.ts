import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { conjugate, top30Verbs, verbById } from "../data/verb-master";
import { darijaAr } from "../lib/darija-ar";
import {
  TOP30_DARIJA_MEANINGS,
  TOP30_DRILL_KINDS,
  TOP30_GROUPS,
  TOP30_NON_JE_PRONOUNS,
  TOP30_PRONOUNS,
  TOP30_STORIES,
  TOP30_TENSES,
  advanceLearn,
  answerCurrent,
  answerStory,
  emptyEvidence,
  emptyTop30MethodState,
  evidenceCount,
  evidenceFor,
  isTop30VerbMastered,
  nextAfterFeedback,
  nonJePronounCount,
  parseTop30MethodState,
  recommendedTop30Action,
  revealCurrent,
  startGroupSession,
  startReviewSession,
  storyChoices,
  top30AllPronounForms,
  top30DarijaMeaning,
  top30MethodCounts,
  top30PresentLadder,
  top30Pronoun,
  top30PronounForm,
  top30StoryCorrectChoice,
  top30StorySentence,
  top30Timeline,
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

function toDrills(groupIndex = 0, seed = 42) {
  let state = startGroupSession(emptyTop30MethodState(), groupIndex, seed);
  for (let i = 0; i < 5; i += 1) state = advanceLearn(state);
  return state;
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

  it("every Top 30 verb exposes every pronoun in present and all four tenses per pronoun", () => {
    expect(TOP30_PRONOUNS.map((pronoun) => pronoun.label)).toEqual([
      "je",
      "tu",
      "il / elle / on",
      "nous",
      "vous",
      "ils / elles",
    ]);
    for (const verb of top30Verbs) {
      const ladder = top30PresentLadder(verb);
      expect(ladder.map((row) => row.pronoun.id)).toEqual(TOP30_PRONOUNS.map((p) => p.id));
      for (const row of ladder) {
        expect(row.form).toContain(conjugate(verb, "present")[row.pronoun.personIndex]);
      }
      const all = top30AllPronounForms(verb);
      for (const tense of TOP30_TENSES) {
        expect(all[tense]).toHaveLength(6);
        for (const row of all[tense]) {
          expect(row.form).toContain(conjugate(verb, tense)[row.pronoun.personIndex]);
        }
      }
      for (const pronoun of TOP30_PRONOUNS) {
        const timeline = top30Timeline(verb, pronoun.id);
        expect(timeline.map((row) => row.marker)).toEqual([
          "Avant, chaque jour",
          "Hier",
          "Aujourd'hui",
          "Demain",
        ]);
        for (const row of timeline) {
          expect(row.sentence).toContain(conjugate(verb, row.tense)[pronoun.personIndex]);
        }
      }
    }
  });

  it("on uses the il form and is shown explicitly as il / elle / on", () => {
    const etre = verbById.etre;
    expect(top30Pronoun("ilElleOn").label).toBe("il / elle / on");
    expect(top30Pronoun("ilElleOn").personIndex).toBe(2);
    expect(top30PronounForm(etre, "ilElleOn", "present")).toBe("il / elle / on est");
    expect(conjugate(etre, "present")[2]).toBe("est");
    expect(top30PronounForm(verbById.avoir, "ilsElles", "present")).toBe("ils / elles ont");
  });

  it("stories vary pronouns naturally instead of using je for every verb", () => {
    expect(TOP30_STORIES).toHaveLength(6);
    const allPronouns = new Set<string>();
    for (const story of TOP30_STORIES) {
      const group = TOP30_GROUPS[story.groupIndex];
      expect(story.segments.map((segment) => segment.verbId))
        .toEqual(group.verbs.map((verb) => verb.id));
      expect(new Set(story.segments.map((segment) => segment.pronoun)).size).toBe(5);
      for (const segment of story.segments) {
        allPronouns.add(segment.pronoun);
        const verb = verbById[segment.verbId];
        const personIndex = top30Pronoun(segment.pronoun).personIndex;
        expect(segment.answer).toBe(conjugate(verb, "present")[personIndex]);
        expect(top30StorySentence(segment)).toContain(segment.answer);
        expect(top30StoryCorrectChoice(segment)).toContain(segment.answer);
        expect(storyChoices(story.groupIndex, story.segments.indexOf(segment)))
          .toContain(top30StoryCorrectChoice(segment));
      }
    }
    expect(allPronouns).toEqual(new Set(TOP30_NON_JE_PRONOUNS));
  });

  it("protects French time markers from Darija conversion", () => {
    const title = darijaAr("9ra b sout 3ali: Avant / Hier / Aujourd'hui / Demain");
    expect(title).toContain("Avant / Hier / Aujourd'hui / Demain");
    expect(title).not.toContain("وجوردهوي");
    expect(darijaAr("Aujourd'hui (lyoum)")).toContain("Aujourd'hui");
    expect(darijaAr("Avant, chaque jour, je mangeais.")).toContain("Avant, chaque jour");
    const src = readFileSync("components/VerbMaster.tsx", "utf8");
    expect(src).not.toContain("وجوردهوي");
    expect(src).toContain("il / elle / on");
  });
});

describe("Top 30 diversified drills and coverage", () => {
  it("each group queue covers varied drill types, every non-je pronoun, and four tenses", () => {
    for (let groupIndex = 0; groupIndex < 6; groupIndex += 1) {
      const state = toDrills(groupIndex, 100 + groupIndex);
      expect(state.session?.phase).toBe("drills");
      const queue = state.session!.queue;
      expect(queue).toHaveLength(25);
      expect(new Set(queue.map((item) => item.kind))).toEqual(new Set(TOP30_DRILL_KINDS));
      expect(new Set(queue.map((item) => item.pronoun)))
        .toEqual(new Set(TOP30_PRONOUNS.map((pronoun) => pronoun.id)));
      expect(new Set(queue.map((item) => item.tense))).toEqual(new Set(TOP30_TENSES));
      for (let i = 1; i < queue.length; i += 1) {
        expect(queue[i].verbId).not.toBe(queue[i - 1].verbId);
      }
      for (const verb of TOP30_GROUPS[groupIndex].verbs) {
        const items = queue.filter((item) => item.verbId === verb.id);
        expect(items).toHaveLength(5);
        expect(items.map((item) => item.kind)).toContain("meaningToVerb");
        expect(items.map((item) => item.kind)).toContain("verbToMeaning");
        expect(items.map((item) => item.kind)).toContain("pronounFlip");
        expect(items.map((item) => item.kind)).toContain("pronounTense");
        const production = items.find((item) =>
          ["dialogue", "errorHunt", "ladder"].includes(item.kind),
        );
        expect(production).toBeDefined();
        const storySegment = TOP30_STORIES[groupIndex].segments.find(
          (segment) => segment.verbId === verb.id,
        )!;
        const targeted = new Set([
          items.find((item) => item.kind === "meaningToVerb")!.pronoun,
          items.find((item) => item.kind === "pronounFlip")!.pronoun,
          items.find((item) => item.kind === "pronounTense")!.pronoun,
          production!.pronoun,
          storySegment.pronoun,
        ]);
        expect(targeted).toEqual(new Set(TOP30_NON_JE_PRONOUNS));
      }
    }
  });

  it("pronoun flip and pronoun-plus-tense choices test both dimensions", () => {
    const queue = toDrills(0, 7).session!.queue;
    const flip = queue.find((item) => item.kind === "pronounFlip")!;
    expect(flip.sourcePronoun).toBeDefined();
    expect(flip.sourcePronoun).not.toBe(flip.pronoun);
    expect(flip.promptFr).toBeTruthy();
    expect(flip.choices).toContain(flip.correctChoice);

    const surprise = queue.find((item) => item.kind === "pronounTense")!;
    const verb = verbById[surprise.verbId];
    expect(surprise.choices).toHaveLength(4);
    expect(surprise.correctChoice).toBe(
      top30PronounForm(verb, surprise.pronoun, surprise.tense),
    );
    expect(surprise.choices.some((choice) =>
      choice.startsWith(top30Pronoun(surprise.pronoun).label) && choice !== surprise.correctChoice,
    )).toBe(true);
    expect(surprise.choices.some((choice) =>
      !choice.startsWith(top30Pronoun(surprise.pronoun).label),
    )).toBe(true);
  });

  it("dialogue, error hunt and ladder items carry spoken-production prompts", () => {
    const queues = [0, 1, 2, 3, 4, 5].flatMap(
      (groupIndex) => toDrills(groupIndex, 300 + groupIndex).session!.queue,
    );
    const dialogue = queues.find((item) => item.kind === "dialogue")!;
    expect(dialogue.promptFr).toContain("?");
    expect(dialogue.choices).toContain(dialogue.correctChoice);
    const error = queues.find((item) => item.kind === "errorHunt")!;
    expect(error.promptFr).toBeTruthy();
    expect(error.promptFr).not.toContain(error.correctChoice);
    const ladder = queues.find((item) => item.kind === "ladder")!;
    expect(ladder.sequence).toHaveLength(6);
    expect(new Set(ladder.sequence)).toEqual(new Set(TOP30_PRONOUNS.map((p) => p.id)));
    expect(ladder.choices).toContain(ladder.correctChoice);
  });

  it("cumulative, Day 2 review and final sample pronouns, tenses and drill types", () => {
    let state = toDrills(2, 55);
    while (state.session?.phase === "drills") state = answerCorrectly(state);
    expect(state.session?.phase).toBe("story");
    for (let i = 0; i < 5; i += 1) {
      const segment = TOP30_STORIES[2].segments[state.session!.storyStep];
      state = answerStory(revealCurrent(state), top30StoryCorrectChoice(segment), 200);
      state = nextAfterFeedback(state);
    }
    expect(state.session?.phase).toBe("cumulative");
    const cumulative = state.session!.queue;
    expect(cumulative).toHaveLength(12);
    expect(new Set(cumulative.map((item) => item.pronoun)))
      .toEqual(new Set(TOP30_PRONOUNS.map((p) => p.id)));
    expect(new Set(cumulative.map((item) => item.tense))).toEqual(new Set(TOP30_TENSES));
    expect(new Set(cumulative.map((item) => item.kind)).size).toBeGreaterThanOrEqual(5);

    const review = startReviewSession(emptyTop30MethodState(), "day2Review", 5);
    expect(review.session?.queue).toHaveLength(15);
    expect(new Set(review.session?.queue.map((item) => item.verbId)).size).toBe(15);
    expect(new Set(review.session?.queue.map((item) => item.pronoun)))
      .toEqual(new Set(TOP30_PRONOUNS.map((p) => p.id)));
    expect(new Set(review.session?.queue.map((item) => item.tense))).toEqual(new Set(TOP30_TENSES));
    expect(new Set(review.session?.queue.map((item) => item.kind)))
      .toEqual(new Set(TOP30_DRILL_KINDS));

    const final = startReviewSession(emptyTop30MethodState(), "final", 5);
    expect(final.session?.queue).toHaveLength(30);
    expect(new Set(final.session?.queue.map((item) => item.verbId)).size).toBe(30);
    expect(new Set(final.session?.queue.map((item) => item.pronoun)))
      .toEqual(new Set(TOP30_PRONOUNS.map((p) => p.id)));
    expect(new Set(final.session?.queue.map((item) => item.tense))).toEqual(new Set(TOP30_TENSES));
    expect(new Set(final.session?.queue.map((item) => item.kind)))
      .toEqual(new Set(TOP30_DRILL_KINDS));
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

describe("Top 30 mastery evidence", () => {
  it("mastery requires meaning, non-je pronouns, tenses and production", () => {
    const base = emptyTop30MethodState();
    const jeOnly = {
      ...emptyEvidence(),
      meaningToVerb: true,
      verbToMeaning: true,
      pronouns: { ...emptyEvidence().pronouns, je: true },
      tenses: { ...emptyEvidence().tenses, present: true, futurSimple: true },
      production: true,
    };
    const jeState = { ...base, evidence: { etre: jeOnly } };
    expect(nonJePronounCount(jeOnly)).toBe(0);
    expect(evidenceCount(jeOnly)).toBe(3);
    expect(isTop30VerbMastered(jeState, "etre")).toBe(false);

    const full = {
      ...jeOnly,
      pronouns: {
        je: true,
        tu: true,
        ilElleOn: true,
        nous: true,
        vous: true,
        ilsElles: false,
      },
    };
    expect(evidenceCount(full)).toBe(4);
    expect(isTop30VerbMastered({ ...base, evidence: { etre: full } }, "etre")).toBe(true);
  });

  it("completing a group correctly masters its five verbs with all-pronoun evidence", () => {
    let state = toDrills(0, 7);
    while (state.session?.phase === "drills") state = answerCorrectly(state);
    expect(state.session?.phase).toBe("story");
    for (const verb of TOP30_GROUPS[0].verbs) {
      expect(isTop30VerbMastered(state, verb.id)).toBe(true);
      expect(nonJePronounCount(evidenceFor(state, verb.id))).toBeGreaterThanOrEqual(4);
    }
    const counts = top30MethodCounts(state);
    expect(counts.mastered).toBe(5);
    expect(counts.meaningBoth).toBe(5);
    expect(counts.pronounGate).toBe(5);
    expect(counts.tense).toBe(5);
    expect(counts.production).toBe(5);
    for (const pronoun of TOP30_NON_JE_PRONOUNS) {
      expect(counts.pronouns[pronoun]).toBeGreaterThanOrEqual(4);
    }
  });

  it("wrong answers remove relevant evidence and requeue after three items and at the end", () => {
    let state = toDrills(0, 123);
    const first = state.session!.queue[0];
    const wrongChoice = first.choices.find((choice) => choice !== first.correctChoice)!;
    state = answerCurrent(revealCurrent(state), wrongChoice, 456);
    const queue = state.session!.queue;
    expect(queue).toHaveLength(27);
    expect(queue[4].verbId).toBe(first.verbId);
    expect(queue[4].kind).toBe(first.kind);
    expect(queue[queue.length - 1].verbId).toBe(first.verbId);
    expect(queue[queue.length - 1].kind).toBe(first.kind);
    const evidence = evidenceFor(state, first.verbId);
    expect(evidence.wrong).toBe(1);
    if (first.kind === "meaningToVerb" || first.kind === "verbToMeaning") {
      expect(evidence[first.kind]).toBe(false);
    } else {
      expect(evidence.pronouns[first.pronoun]).toBe(false);
      expect(evidence.tenses[first.tense!]).toBe(false);
    }
  });
});

describe("Top 30 method persistence and UI constraints", () => {
  it("parses exact resume for new sessions and rejects junk safely", () => {
    let state = startGroupSession(emptyTop30MethodState(), 2, 2026);
    state = advanceLearn(state);
    state = advanceLearn(state);
    const restored = parseTop30MethodState(JSON.parse(JSON.stringify(state)));
    expect(restored.version).toBe(2);
    expect(restored.session?.groupIndex).toBe(2);
    expect(restored.session?.phase).toBe("learn");
    expect(restored.session?.index).toBe(2);

    const drills = toDrills(1, 88);
    const restoredDrills = parseTop30MethodState(JSON.parse(JSON.stringify(drills)));
    expect(restoredDrills.session?.phase).toBe("drills");
    expect(restoredDrills.session?.queue).toHaveLength(25);
    expect(restoredDrills.session?.queue[0].pronoun).toBe(drills.session!.queue[0].pronoun);

    const junk = parseTop30MethodState({
      version: 2,
      evidence: {
        etre: {
          meaningToVerb: true,
          verbToMeaning: "yes",
          pronouns: { je: true, tu: "yes", nous: true, bogus: true },
          tenses: { present: true, bogus: true },
          production: "yes",
          correct: -4,
          wrong: 2,
        },
        unknown: { meaningToVerb: true },
      },
      completedGroups: [0, 0, 9, "1"],
      day2ReviewDone: "yes",
      session: { kind: "group", groupIndex: 99, phase: "drills", queue: "nope" },
    });
    expect(junk.evidence.etre.meaningToVerb).toBe(true);
    expect(junk.evidence.etre.verbToMeaning).toBe(false);
    expect(junk.evidence.etre.pronouns.je).toBe(true);
    expect(junk.evidence.etre.pronouns.tu).toBe(false);
    expect(junk.evidence.etre.pronouns.nous).toBe(true);
    expect(junk.evidence.etre.tenses.present).toBe(true);
    expect(junk.evidence.etre.production).toBe(false);
    expect(junk.evidence.etre.correct).toBe(0);
    expect(junk.evidence.unknown).toBeUndefined();
    expect(junk.completedGroups).toEqual([0]);
    expect(junk.day2ReviewDone).toBe(false);
    expect(junk.session).toBeNull();
    expect(parseTop30MethodState(null).session).toBeNull();
    expect(parseTop30MethodState("junk").completedGroups).toEqual([]);
  });

  it("migrates v1 meaning evidence without falsely claiming all-pronoun mastery", () => {
    const migrated = parseTop30MethodState({
      version: 1,
      evidence: {
        etre: {
          meaningToVerb: true,
          verbToMeaning: true,
          tense: true,
          correct: 3,
          wrong: 0,
          lastAt: 123,
        },
      },
      completedGroups: [0, 1],
      day2ReviewDone: false,
      finalDone: false,
      session: {
        kind: "group",
        groupIndex: 2,
        phase: "recall",
        queue: [{ verbId: "dire", kind: "meaningToVerb", choices: [], correctChoice: "" }],
      },
    });
    expect(migrated.version).toBe(2);
    expect(migrated.evidence.etre.meaningToVerb).toBe(true);
    expect(migrated.evidence.etre.verbToMeaning).toBe(true);
    expect(migrated.evidence.etre.pronouns.je).toBe(true);
    expect(nonJePronounCount(migrated.evidence.etre)).toBe(0);
    expect(evidenceCount(migrated.evidence.etre)).toBeLessThan(4);
    expect(isTop30VerbMastered(migrated, "etre")).toBe(false);
    expect(migrated.completedGroups).toEqual([0, 1]);
    expect(migrated.session).toBeNull();
  });

  it("method, hub and CV tag surfaces show all pronouns with no je-only copy or typing", () => {
    const method = readFileSync("components/Top30Method.tsx", "utf8");
    const hub = readFileSync("components/VerbMaster.tsx", "utf8");
    const cv = readFileSync("components/Top30Cv.tsx", "utf8");
    for (const src of [method, hub, cv]) {
      expect(src).not.toContain("غير بصيغة أنا");
      expect(src).not.toContain("بصيغة أنا");
      expect(src).not.toContain("four 'je' sentences");
      expect(src).not.toContain("je / tu / on ×");
      expect(src).not.toMatch(/speechSynthesis|SpeechRecognition/);
    }
    expect(method).not.toMatch(/<input|<textarea|contentEditable/);
    expect(method).toContain("قلت الجواب بصوت عالي");
    expect(method).toContain("Top30PresentLadder");
    expect(method).toContain("Top30PronounSelector");
    expect(method).toContain("bottom-[calc(var(--bottom-nav-h)+env(safe-area-inset-bottom))]");
    expect(hub).toContain("TOP30_PRONOUNS.map");
    expect(hub).toContain("methodCounts.pronouns[pronoun.id]");
    expect(cv).toContain("Top30PresentLadder");
    expect(cv).toContain("Top30PronounTimeline");
    expect(method).not.toMatch(/\b(9ra|lyoum|lbar7|ghadda|t7afdat|moraja3a)\b/);
  });
});
