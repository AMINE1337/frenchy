import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { conjugate, top30Verbs, verbById } from "../data/verb-master";
import {
  TOP30_ANCHORS,
  TOP30_DARIJA_MEANINGS,
  TOP30_GROUPS,
  TOP30_MONSTERS,
  TOP30_PRONOUNS,
  TOP30_STEP_KINDS,
  TOP30_STORIES,
  TOP30_TENSES,
  TOP30_USE_IT,
  advanceCurrent,
  beginTop30Battle,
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
  revealGate,
  startGroupSession,
  startReviewSession,
  tapBuildRow,
  top30AllPronounForms,
  top30DarijaMeaning,
  top30MethodCounts,
  top30Monster,
  top30PatternParts,
  top30PresentLadder,
  top30Pronoun,
  top30PronounForm,
  top30StorySentence,
  top30Timeline,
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
  return beginTop30Battle(startGroupSession(state, groupIndex, 42));
}

function completeCurrent(state: Top30MethodState, known = true): Top30MethodState {
  let next = state;
  const step = currentTop30Step(next);
  if (!step) return next;
  if (step.kind === "anchor") return advanceCurrent(next);
  if (step.kind === "buildLadder") {
    for (const pronoun of TOP30_PRONOUNS) next = tapBuildRow(next, pronoun.id);
    return advanceCurrent(next);
  }
  if (step.kind === "timeJourney") {
    for (let i = 0; i < 4; i += 1) next = revealGate(next);
  } else {
    next = revealCurrent(next);
  }
  next = gradeCurrent(next, known, 1_700_000_000_000);
  return advanceCurrent(next);
}

function completeSession(state: Top30MethodState): Top30MethodState {
  let next = state.session?.phase === "intro" ? beginTop30Battle(state) : state;
  let guard = 0;
  while (next.session?.phase !== "done" && guard < 300) {
    next = completeCurrent(next, true);
    guard += 1;
  }
  return next;
}

function toFirstGradedStep(): Top30MethodState {
  let state = beginGroup(0);
  state = completeCurrent(state); // anchor
  state = completeCurrent(state); // build ladder
  return state; // hide-and-say
}

describe("Top 30 fantasy game data", () => {
  it("has six worlds of five in Top 30 order, split Day 1 and Day 2", () => {
    expect(TOP30_GROUPS).toHaveLength(6);
    expect(TOP30_GROUPS.map((group) => group.verbs.length)).toEqual([5, 5, 5, 5, 5, 5]);
    expect(TOP30_GROUPS.map((group) => group.day)).toEqual([1, 1, 1, 2, 2, 2]);
    expect(TOP30_GROUPS.flatMap((group) => group.verbs.map((verb) => verb.id)))
      .toEqual(top30Verbs.map((verb) => verb.id));
    expect(TOP30_GROUPS[0].verbs.map((verb) => verb.infinitive))
      .toEqual(["être", "avoir", "aller", "faire", "pouvoir"]);
    for (const group of TOP30_GROUPS) {
      expect(group.worldDarija).toMatch(/[؀-ۿ]/);
      expect(group.worldDarija).not.toMatch(/[A-Za-z]/);
      expect(group.bossDarija).toMatch(/[؀-ۿ]/);
      expect(group.bossDarija).not.toMatch(/[A-Za-z]/);
    }
  });

  it("uses exact Arabic-script Darija meanings and distinct monsters", () => {
    expect(top30Verbs.map((verb) => top30DarijaMeaning(verb))).toEqual(EXPECTED_MEANINGS);
    expect(Object.keys(TOP30_DARIJA_MEANINGS)).toHaveLength(30);
    expect(Object.keys(TOP30_MONSTERS)).toHaveLength(30);
    expect(new Set(Object.values(TOP30_MONSTERS).map((monster) => monster.name)).size).toBe(30);
    for (const verb of top30Verbs) {
      const monster = top30Monster(verb.id);
      expect(monster.color).toMatch(/^#[0-9A-F]{6}$/i);
      expect(monster.eyes).toBeGreaterThanOrEqual(1);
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

  it("boss stories use all five verbs with varied non-je pronouns", () => {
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

  it("pattern parts expose a stem/ending cue without admin language", () => {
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

describe("Top 30 battle flow", () => {
  it("starts with a level intro, then one verb micro-loop at a time", () => {
    const intro = startGroupSession(emptyTop30MethodState(), 0, 42);
    expect(intro.session?.phase).toBe("intro");
    expect(currentTop30Step(intro)).toBeNull();
    const state = beginTop30Battle(intro);
    const kinds = state.session!.steps.slice(0, 7).map((step) => step.kind);
    expect(kinds).toEqual(["anchor", "buildLadder", "hideLadder", "meaning", "flip", "timeJourney", "useIt"]);
    expect(state.session!.steps.slice(0, 7).every((step) => step.verbId === "etre")).toBe(true);
  });

  it("interleaves previous-verb recall and ends with a boss", () => {
    const state = beginGroup(0);
    const steps = state.session!.steps;
    const secondVerbStart = steps.findIndex((step) => step.verbId === "avoir" && step.kind === "anchor");
    expect(steps[secondVerbStart + 7]).toMatchObject({
      kind: "meaning", verbId: "etre", meaningDirection: "meaningToVerb", interleave: true,
    });
    const bossSteps = steps.filter((step) => step.boss);
    expect(bossSteps.map((step) => step.kind)).toEqual([
      "story", "story", "story", "story", "story", "bossMeaning", "timeJourney",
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

  it("reading/building gives no XP, damage, evidence, or mastery", () => {
    let state = beginGroup(0);
    state = completeCurrent(state);
    state = completeCurrent(state);
    expect(state.totalXp).toBe(0);
    expect(state.session?.monsterHealth.etre).toBe(100);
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
    expect(graded.session?.feedback?.known).toBe(true);
    expect(graded.session?.monsterHealth.etre).toBe(75);
    expect(graded.totalXp).toBeGreaterThan(0);
    expect(nonJePronounCount(evidenceFor(graded, "etre"))).toBe(5);
  });

  it("time gates reveal one by one and only then can be graded", () => {
    let state = beginGroup(0);
    for (let i = 0; i < 5; i += 1) state = completeCurrent(state);
    expect(currentTop30Step(state)?.kind).toBe("timeJourney");
    expect(revealCurrent(state).session?.revealed).toBe(false);
    state = revealGate(state);
    expect(state.session?.gateReveal).toBe(1);
    expect(gradeCurrent(state, true)).toBe(state);
    state = revealGate(revealGate(revealGate(state)));
    expect(state.session?.revealed).toBe(true);
    const graded = gradeCurrent(state, true, 123);
    expect(Object.keys(evidenceFor(graded, "etre").tenses)).toHaveLength(4);
  });

  it("wrong answers break combo, cost a forgiving heart, and return as mini-boss after 1/3/7", () => {
    let state = toFirstGradedStep();
    state = gradeCurrent(revealCurrent(state), false, 100);
    expect(state.session?.combo).toBe(0);
    expect(state.session?.hearts).toBe(2);
    expect(state.session?.feedback?.miniBossIn).toBe(1);
    const firstRetryIndex = state.session!.steps.findIndex((step) => step.miniBoss);
    expect(firstRetryIndex).toBe(state.session!.index + 2);

    state = advanceCurrent(state);
    state = completeCurrent(state, true); // one intervening mission
    expect(currentTop30Step(state)).toMatchObject({ kind: "hideLadder", miniBoss: true, attempts: 1 });
    state = gradeCurrent(revealCurrent(state), false, 101);
    expect(state.session?.feedback?.miniBossIn).toBe(3);
    expect(state.session!.steps.findIndex((step, index) => index > state.session!.index && step.miniBoss))
      .toBe(state.session!.index + 4);

    state = advanceCurrent(state);
    for (let i = 0; i < 3; i += 1) state = completeCurrent(state, true);
    expect(currentTop30Step(state)).toMatchObject({ kind: "hideLadder", miniBoss: true, attempts: 2 });
    state = gradeCurrent(revealCurrent(state), false, 102);
    expect(state.session?.feedback?.miniBossIn).toBe(7);
    expect(state.session!.steps.findIndex((step, index) => index > state.session!.index && step.miniBoss))
      .toBe(state.session!.index + 8);
    expect(state.session?.hearts).toBeGreaterThanOrEqual(1);
  });

  it("known hidden recalls build combo/XP and capture monsters at zero health", () => {
    const state = completeSession(beginGroup(0));
    expect(state.session?.phase).toBe("done");
    expect(state.completedGroups).toEqual([0]);
    expect(state.session?.starsEarned).toBe(3);
    expect(state.groupStars["0"]).toBe(3);
    expect(state.totalXp).toBeGreaterThan(300);
    expect(state.bestCombo).toBeGreaterThan(10);
    expect(state.capturedVerbIds).toEqual(expect.arrayContaining(["etre", "avoir", "aller", "faire", "pouvoir"]));
    for (const verb of TOP30_GROUPS[0].verbs) {
      expect(state.session?.monsterHealth[verb.id]).toBe(0);
      expect(isTop30VerbMastered(state, verb.id)).toBe(true);
      expect(evidenceCount(evidenceFor(state, verb.id))).toBe(4);
    }
    expect(top30MethodCounts(state)).toMatchObject({ mastered: 5, captured: 5, stars: 3 });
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

describe("world unlocks, review portal, and final boss", () => {
  it("locks future worlds and gates Day 2 behind the review portal", () => {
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
  });

  it("review/final missions cover drill types, pronouns, tenses, and boss steps", () => {
    const unlocked: Top30MethodState = {
      ...emptyTop30MethodState(),
      completedGroups: [0, 1, 2, 3, 4, 5],
      day2ReviewDone: true,
    };
    const review = startReviewSession(unlocked, "day2Review", 7);
    expect(review.session?.steps).toHaveLength(20);
    expect(review.session?.steps.filter((step) => step.boss)).toHaveLength(5);
    const final = startReviewSession(unlocked, "final", 7);
    expect(final.session?.steps).toHaveLength(35);
    const kinds = new Set(final.session!.steps.map((step) => step.kind));
    for (const kind of ["meaning", "flip", "timeJourney", "useIt", "error", "hideLadder", "bossMeaning"]) {
      expect(kinds.has(kind as never)).toBe(true);
    }
    const pronouns = new Set(final.session!.steps.flatMap((step) => [step.pronoun, step.sourcePronoun]).filter(Boolean));
    for (const pronoun of TOP30_PRONOUNS) expect(pronouns.has(pronoun.id)).toBe(true);
  });
});

describe("resume and migration", () => {
  it("exact resume preserves step, build/gate progress, feedback, health, XP and combo", () => {
    let state = beginGroup(0);
    state = completeCurrent(state);
    state = tapBuildRow(state, "je");
    const resumedBuild = parseTop30MethodState(JSON.parse(JSON.stringify(state)));
    expect(resumedBuild.session?.index).toBe(state.session?.index);
    expect(resumedBuild.session?.buildReveal).toBe(1);

    state = toFirstGradedStep();
    state = gradeCurrent(revealCurrent(state), false, 123);
    const resumed = parseTop30MethodState(JSON.parse(JSON.stringify(state)));
    expect(resumed.session?.feedback).toEqual(state.session?.feedback);
    expect(resumed.session?.steps).toEqual(state.session?.steps);
    expect(resumed.session?.hearts).toBe(2);
    expect(resumed.totalXp).toBe(state.totalXp);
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
    expect(migrated.version).toBe(3);
    expect(migrated.completedGroups).toEqual([0]);
    expect(migrated.session).toBeNull();
    expect(evidenceFor(migrated, "etre").meaningToVerb).toBe(true);
    expect(nonJePronounCount(evidenceFor(migrated, "etre"))).toBe(4);
    // Old production alone is not use-it proof in the game.
    expect(evidenceFor(migrated, "etre").useIt).toBe(false);
    expect(isTop30VerbMastered(migrated, "etre")).toBe(false);
  });

  it("migrates v1 je-only proof without inventing non-je evidence", () => {
    const migrated = parseTop30MethodState({
      version: 1,
      evidence: { etre: { meaningToVerb: true, verbToMeaning: true, tenseProof: true } },
    });
    expect(evidenceFor(migrated, "etre").pronouns.je).toBe(true);
    expect(nonJePronounCount(evidenceFor(migrated, "etre"))).toBe(0);
    expect(isTop30VerbMastered(migrated, "etre")).toBe(false);
  });

  it("junk state is safe", () => {
    for (const raw of [null, undefined, 42, "nope", [], { version: 99 }, { version: 3, session: { steps: "x" } }]) {
      const parsed = parseTop30MethodState(raw);
      expect(parsed.version).toBe(3);
      expect(parsed.session).toBeNull();
    }
  });
});

describe("game UI source guarantees", () => {
  const method = readFileSync("components/Top30Method.tsx", "utf8");
  const verbMaster = readFileSync("components/VerbMaster.tsx", "utf8");
  const cv = readFileSync("components/Top30Cv.tsx", "utf8");
  const sound = readFileSync("lib/top30-sound.ts", "utf8");
  const css = readFileSync("app/globals.css", "utf8");

  it("session is a game: map, monsters, health, XP/combo/hearts, boss, chest, Nounou", () => {
    for (const marker of [
      "Top30GameMap", "Top30MonsterAvatar", "HealthBar", "SoulFox",
      "top30-node-current", "top30-flip-card", "top30-portal", "top30-gate",
      "top30-chest", "BOSS", "عرفتها", "باقي صعيبة", "قلت الجواب بصوت عالي",
      "onPointerDown", "onPointerUp", "VoiceRecorder",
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

  it("hub is map-first with exactly one primary CTA and CV secondary", () => {
    const start = verbMaster.indexOf('tab === "top30"');
    const end = verbMaster.indexOf('\n      ) : (\n        <>\n      <Panel>', start);
    const hub = verbMaster.slice(start, end);
    expect(hub).toContain("Top30GameMap");
    expect(hub.match(/variant="primary"/g)).toHaveLength(1);
    expect(hub).toContain('variant="secondary"');
    expect(hub).toContain("بوابة السيرة الذاتية");
    expect(hub).toContain("مرجع هادئ");
    expect(hub).not.toContain("meaningBoth");
    expect(hub).not.toContain("pronounGate");
    expect(hub).not.toContain("<table");
  });

  it("CV verb tag is monster + meaning + ladder rows + timeline, no table wall", () => {
    expect(cv).toContain("Top30MonsterAvatar");
    expect(cv).toContain("Top30PresentLadder");
    expect(cv).toContain("Top30PronounTimeline");
    expect(cv).not.toContain("Top30PronounSelector");
    expect(cv).not.toContain("<table");
    expect(cv).not.toContain("<input");
  });

  it("sound effects are generated only, with mute and no speech synthesis", () => {
    expect(sound).toContain("AudioContext");
    expect(sound).toContain("createOscillator");
    expect(sound).toContain("TOP30_SOUND_MUTE_KEY");
    expect(sound).not.toContain("speechSynthesis");
    expect(sound).not.toContain("SpeechSynthesisUtterance");
    expect(method).toContain("loadTop30SoundMuted");
    expect(method).toContain("saveTop30SoundMuted");
    expect(method).toContain("aria-pressed={muted}");
  });

  it("animations respect reduced motion and use transform/opacity", () => {
    expect(css).toContain("@media (prefers-reduced-motion: reduce)");
    expect(css).toContain(".top30-monster-hit");
    expect(css).toContain(".top30-flip-card");
    expect(css).toContain(".top30-node-current");
    expect(css).toContain(".top30-chest");
  });
});
