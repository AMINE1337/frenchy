import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { seasons } from "../data/seasons";
import { stories } from "../data/stories";
import { speakingScripts } from "../data/speaking-scripts";
import {
  FEED_FILTERS,
  generateFeed,
  planFilterChange,
} from "../lib/feed";
import { buildDeepLink, parseDeepLink, parseDeepLinkWithMode } from "../lib/notifications";
import {
  STORY_GRADIENTS,
  STORY_SCENE_FORMATS,
  allEpisodeIds,
  anaOptions,
  anaPoolItems,
  applyAnaResult,
  buildEpisode,
  buildStoryStream,
  chunkSentences,
  completeEpisode,
  defaultEpisodeId,
  enrollStoryPhrase,
  episodeDecisionKeys,
  makeAnaCard,
  nextEpisodeId,
  nextInStoryStream,
  sceneSentenceLimit,
  splitSentences,
  storyPhraseSaved,
  storyReadingScore,
  storyStreamOrder,
  weakStoryPhrases,
  wrongRegisterVersion,
  wrongTenseVersion,
  type EpisodeFeedCard,
} from "../lib/scroll-story";
import {
  emptyProgress,
  mergeProgress,
  storyReadingToday,
  withStorySceneRead,
  type ProgressState,
} from "../lib/storage";

function seededRng(seed = 42): () => number {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

const NOW = new Date("2026-12-20T10:00:00").getTime();
const fresh = (): ProgressState => structuredClone(emptyProgress);
const withLevel = (level: "A1" | "A2" | "B1" | "B2"): ProgressState => {
  const state = fresh();
  state.profile = { path: "emploi", goals: [], level, gloss: level === "A1" || level === "A2" ? "full" : "light", setAt: 1 };
  return state;
};
const sceneSentences = (card: EpisodeFeedCard): string[] => {
  const step = card.step;
  if (step.type === "narration") return step.sentences;
  if (step.type === "dialogue") return splitSentences(step.formal);
  return [];
};

describe("fun story reading: bite-size scenes from all 53 stories", () => {
  it("covers 41 chapters + 12 stories, title first, cliffhanger last, sequential", () => {
    const ids = allEpisodeIds();
    expect(ids).toHaveLength(53);
    for (const id of ids) {
      const cards = buildEpisode(fresh(), id, { now: NOW });
      expect(cards.length, id).toBeGreaterThanOrEqual(10);
      expect(cards.map((c) => c.index)).toEqual(cards.map((_, i) => i));
      expect(new Set(cards.map((c) => c.id)).size).toBe(cards.length);
      expect(cards[0].step.type, id).toBe("title");
      expect(cards[cards.length - 1].step.type, id).toBe("cliffhanger");
      for (const card of cards) {
        expect(card.total).toBe(cards.length);
        expect(card.episodeId).toBe(id);
        expect(card.character.length).toBeGreaterThan(0);
        expect(card.characterEmoji.length).toBeGreaterThan(0);
        expect(STORY_SCENE_FORMATS).toContain(card.format);
      }
      // No lesson gates: no Ana/question steps inside story reading.
      const types = cards.map((c) => c.step.type);
      expect(types).not.toContain("ana");
      expect(types).not.toContain("question");
      // Every consequence immediately follows its decision.
      types.forEach((type, i) => {
        if (type === "decision") expect(types[i + 1], `${id} @${i}`).toBe("consequence");
      });
      expect(types.filter((t) => t === "phrase").length, id).toBeGreaterThanOrEqual(3);
      expect(episodeDecisionKeys(cards).length, id).toBeGreaterThanOrEqual(1);
    }
  });

  it("every reading scene is at most 2–3 sentences (A1 shorter than B2)", () => {
    for (const level of ["A1", "A2", "B1", "B2"] as const) {
      const limit = sceneSentenceLimit(level);
      expect(limit.sentences).toBeLessThanOrEqual(3);
      for (const id of allEpisodeIds()) {
        for (const card of buildEpisode(withLevel(level), id, { now: NOW })) {
          const sentences = sceneSentences(card);
          if (sentences.length) {
            expect(sentences.length, `${level} ${id} scene ${card.index}`).toBeLessThanOrEqual(limit.sentences);
          }
        }
      }
    }
    expect(sceneSentenceLimit("A1").sentences).toBeLessThan(sceneSentenceLimit("B2").sentences);
    // A1 materialises at least as many, smaller scenes as B2 for a chapter.
    const a1 = buildEpisode(withLevel("A1"), "chapter:emploi-cv-envoi", { now: NOW });
    const b2 = buildEpisode(withLevel("B2"), "chapter:emploi-cv-envoi", { now: NOW });
    expect(a1.length).toBeGreaterThanOrEqual(b2.length);
    expect(a1[0].glossDensity).toBe("full");
    expect(b2[0].glossDensity).toBe("light");
  });

  it("sentence splitting handles quotes, abbreviations and chunk budgets", () => {
    expect(splitSentences("M. Karim arrive. Mme Leroy sourit ! Ça va ?"))
      .toEqual(["M. Karim arrive.", "Mme Leroy sourit !", "Ça va ?"]);
    const chunks = chunkSentences(
      ["Un.", "Deux.", "Trois.", "Quatre.", "Cinq."],
      "A1",
    );
    expect(chunks.map((c) => c.length)).toEqual([2, 2, 1]);
  });

  it("formats rotate across the pool: narration/chat/call/email/sign/decision/phrase/cliffhanger", () => {
    const formats = new Set<string>();
    for (const id of allEpisodeIds()) {
      for (const card of buildEpisode(fresh(), id, { now: NOW })) formats.add(card.format);
    }
    for (const format of STORY_SCENE_FORMATS) {
      expect(formats.has(format), format).toBe(true);
    }
    // Story gradients keep white text readable (large bold, >= 3.5:1).
    const luminance = (hex: string) => {
      const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
        .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
      return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    };
    for (const pair of STORY_GRADIENTS) {
      for (const hex of pair) expect(1.05 / (luminance(hex) + 0.05)).toBeGreaterThanOrEqual(3.5);
    }
  });

  it("chapter scenes reuse authored content (no parallel authoring)", () => {
    for (const season of seasons) {
      for (const chapter of season.chapters) {
        const cards = buildEpisode(fresh(), `chapter:${chapter.id}`, { now: NOW });
        const narrationText = cards
          .filter((c) => c.step.type === "narration")
          .map((c) => (c.step.type === "narration" ? c.step.text : ""))
          .join(" ");
        for (const paragraph of chapter.paragraphs) {
          for (const sentence of splitSentences(paragraph)) {
            expect(narrationText, chapter.id).toContain(sentence);
          }
        }
        const dialogue = cards.filter((c) => c.step.type === "dialogue");
        expect(dialogue.length).toBeGreaterThanOrEqual(chapter.dialogue.length);
        for (const line of chapter.dialogue) {
          expect(dialogue.some((c) => c.step.type === "dialogue" && c.step.speaker === line.speaker)).toBe(true);
        }
        const phrases = cards
          .filter((c) => c.step.type === "phrase" && !c.step.echo)
          .map((c) => (c.step.type === "phrase" ? c.step.phrase.fr : ""));
        expect(phrases).toHaveLength(3);
        for (const phrase of phrases) {
          expect(chapter.keyPhrases.map((p) => p.fr)).toContain(phrase);
        }
        const noted = cards.flatMap((c) =>
          c.step.type === "narration" || c.step.type === "dialogue" ? c.step.tenseNotes : [],
        );
        expect(noted.length, chapter.id).toBeGreaterThan(0);
        // First decision carries a funny option; consequence aligns.
        const decision = cards.find((c) => c.step.type === "decision");
        if (decision?.step.type === "decision") {
          expect(decision.step.options.some((o) => o.funny)).toBe(true);
          const consequence = cards[decision.index + 1];
          if (consequence.step.type === "consequence") {
            expect(consequence.step.outcomes).toHaveLength(decision.step.options.length);
            expect(consequence.step.decisionKey).toBe(decision.step.key);
          }
        }
      }
    }
  });

  it("Saison 1 scenes parse quoted dialogue and keep key phrases", () => {
    for (const story of stories) {
      const cards = buildEpisode(fresh(), `story:${story.id}`, { now: NOW });
      expect(cards.some((c) => c.step.type === "dialogue"), story.id).toBe(true);
      const phrases = cards
        .filter((c) => c.step.type === "phrase" && !c.step.echo)
        .map((c) => (c.step.type === "phrase" ? c.step.phrase.fr : ""));
      expect(phrases).toHaveLength(3);
      const cliff = cards[cards.length - 1];
      if (cliff.step.type === "cliffhanger") {
        expect(cliff.step.nextEpisodeId).toBe(nextEpisodeId(`story:${story.id}`, fresh()));
        expect(cliff.step.reviewCount).toBe(story.keyPhrases.length + story.glossary.length);
      }
    }
  });

  it("title scene offers every season + Saison 1; B1/B2 get the extension", () => {
    const cards = buildEpisode(fresh(), "chapter:emploi-cv-envoi", { now: NOW });
    const title = cards[0].step;
    if (title.type !== "title") throw new Error("first scene must be title");
    expect(title.optionGroups).toHaveLength(seasons.length + 1);
    expect(title.optionGroups.reduce((n, g) => n + g.episodes.length, 0)).toBe(53);
    const b2Title = buildEpisode(withLevel("B2"), "chapter:emploi-cv-envoi", { now: NOW })[0].step;
    if (b2Title.type === "title") expect(b2Title.extension?.line.length).toBeGreaterThan(0);
    if (title.type === "title") expect(title.extension).toBeUndefined();
  });
});

describe("infinite story stream", () => {
  it("order: profile path first, then other seasons, then Saison 1; no repeat in a pass", () => {
    const state = fresh();
    state.profile = { path: "hotel", goals: [], level: "A1", gloss: "full", setAt: 1 };
    const order = storyStreamOrder(state);
    expect(order).toHaveLength(53);
    expect(new Set(order).size).toBe(53);
    const hotel = seasons.find((s) => s.path === "hotel")!;
    expect(order.slice(0, hotel.chapters.length)).toEqual(hotel.chapters.map((c) => `chapter:${c.id}`));
    expect(order.slice(-12)).toEqual(stories.map((s) => `story:${s.id}`));
    expect(nextInStoryStream(state, order[order.length - 1])).toEqual({ episodeId: order[0], wrapped: true });
    expect(nextInStoryStream(state, order[0]).wrapped).toBe(false);
  });

  it("stream flows story -> cliffhanger -> next title seamlessly and loops with cycle+1", () => {
    const state = fresh();
    const order = storyStreamOrder(state);
    const stream = buildStoryStream(state, { startEpisodeId: order[order.length - 2], storyCount: 4, now: NOW });
    const storyIds = [...new Set(stream.map((c) => `${c.episodeId}:c${c.cycle}`))];
    expect(storyIds).toEqual([`${order[order.length - 2]}:c0`, `${order[order.length - 1]}:c0`, `${order[0]}:c1`, `${order[1]}:c1`]);
    // Every cliffhanger is immediately followed by the next story title.
    stream.forEach((card, i) => {
      if (card.step.type === "cliffhanger" && i + 1 < stream.length) {
        expect(stream[i + 1].step.type).toBe("title");
        expect(stream[i + 1].episodeId).toBe(card.step.nextEpisodeId);
      }
    });
    expect(new Set(stream.map((c) => c.id)).size).toBe(stream.length);
  });

  it("generateFeed story returns the stream; chip is 📖 Histoires", () => {
    const feed = generateFeed(fresh(), "story", { rng: seededRng(1), now: NOW });
    expect(feed.every((c) => c.kind === "episode")).toBe(true);
    expect(new Set(feed.map((c) => (c.kind === "episode" ? c.episodeId : ""))).size).toBe(3);
    const chip = FEED_FILTERS.find((f) => f.id === "story");
    expect(chip?.emoji).toBe("📖");
    expect(chip?.darija).toBe("Histoires");
    expect(planFilterChange("all", "story")).toEqual({
      filter: "story", activeIndex: 0, scrollTop: 0, keepSession: true,
    });
    expect(planFilterChange("story", "story")).toBeNull();
  });

  it("swipe is never gated: no lock logic remains in ScrollFeed", () => {
    const source = readFileSync("components/ScrollFeed.tsx", "utf8");
    expect(source).not.toContain("gatedRef");
    expect(source).not.toContain("skipGate");
    expect(source).not.toContain("overflow-y-hidden");
    expect(source).not.toContain("episodeSummary");
    expect(source).toContain("buildStoryStream");
  });

  it("default start follows profile path; finished stories are skipped, then it loops", () => {
    const state = fresh();
    state.profile = { path: "hotel", goals: [], level: "A1", gloss: "full", setAt: 1 };
    const hotel = seasons.find((s) => s.path === "hotel")!;
    expect(defaultEpisodeId(state)).toBe(`chapter:${hotel.chapters[0].id}`);
    state.seasonChapters[hotel.chapters[0].id] = { best: 85, done: true, stars: 2 };
    expect(defaultEpisodeId(state)).toBe(`chapter:${hotel.chapters[1].id}`);
  });

  it("resume migration: old gated-episode saves merge and resume the exact scene", () => {
    const merged = mergeProgress({
      scrollEpisode: {
        episodeId: "chapter:emploi-appel-recruteur",
        cardIndex: 7,
        decisions: { "decision-0": 1, junk: "x" },
        answers: { "decision-0": true, junk: 3 },
        answered: 1,
        correct: 1,
        updatedAt: 123,
      },
      scrollAnaTyped: true,
    });
    expect(merged.scrollEpisode?.cardIndex).toBe(7);
    expect(merged.scrollEpisode?.cycle).toBe(0);
    expect(merged.scrollEpisode?.decisions).toEqual({ "decision-0": 1 });
    expect(defaultEpisodeId(merged)).toBe("chapter:emploi-appel-recruteur");
    const scenes = buildEpisode(merged, "chapter:emploi-appel-recruteur", { now: NOW });
    expect(scenes[7].index).toBe(7);

    for (const junk of [null, 42, "x", [], { episodeId: 9 }, { episodeId: "" }]) {
      expect(mergeProgress({ scrollEpisode: junk }).scrollEpisode).toBeNull();
    }
    const clamped = mergeProgress({
      scrollEpisode: { episodeId: "story:aventure-lina", cardIndex: 999, cycle: -3, answered: -2, correct: 50 },
      storyScenesToday: "junk",
      storyStoriesTotal: -5,
    });
    expect(clamped.scrollEpisode?.cardIndex).toBeLessThanOrEqual(60);
    expect(clamped.scrollEpisode?.cycle).toBe(0);
    expect(clamped.storyScenesToday).toBe(0);
    expect(clamped.storyStoriesTotal).toBe(0);
    // A completed story does not resume at its cliffhanger.
    const completed = mergeProgress({
      scrollEpisode: {
        episodeId: "chapter:emploi-cv-envoi", cardIndex: 17,
        decisions: {}, answers: {}, answered: 2, correct: 1,
        updatedAt: 1, completedAt: 2,
      },
    });
    expect(defaultEpisodeId(completed)).not.toBe("chapter:emploi-cv-envoi");
  });

  it("reading counters track scenes/stories today", () => {
    let state = fresh();
    state = withStorySceneRead(state, "2026-12-20");
    state = withStorySceneRead(state, "2026-12-20");
    expect(storyReadingToday(state, "2026-12-20")).toEqual({ scenes: 2, stories: 0 });
    expect(storyReadingToday(state, "2026-12-21")).toEqual({ scenes: 0, stories: 0 });
    const done = completeEpisode(state, "story:aventure-lina", 85, NOW);
    expect(storyReadingToday(done.state, "2026-12-20").stories).toBe(1);
    expect(done.state.storyStoriesTotal).toBe(1);
  });

  it("completion syncs progress + SRS once; replay does not double-count sessions", () => {
    const state = fresh();
    const id = "chapter:emploi-cv-envoi";
    const first = completeEpisode(state, id, 85, NOW);
    expect(first.firstCompletion).toBe(true);
    expect(first.state.seasonChapters["emploi-cv-envoi"].done).toBe(true);
    expect(first.state.sessionsDone).toBe(state.sessionsDone + 1);
    expect(Object.keys(first.state.srs).length).toBe(first.reviewCount);
    const replay = completeEpisode(first.state, id, 70, NOW + 1000);
    expect(replay.firstCompletion).toBe(false);
    expect(replay.state.sessionsDone).toBe(first.state.sessionsDone);
    expect(Object.keys(replay.state.srs).length).toBe(first.reviewCount);
    const storyDone = completeEpisode(fresh(), "story:aventure-lina", 100, NOW);
    expect(storyDone.state.stories["aventure-lina"]).toEqual({ best: 100, done: true });
  });

  it("reading score rewards finishing; choices only nudge stars", () => {
    const cards = buildEpisode(fresh(), "chapter:emploi-cv-envoi", { now: NOW });
    const noChoice = storyReadingScore({}, cards);
    expect(noChoice.pct).toBe(85);
    expect(noChoice.stars).toBeGreaterThanOrEqual(2);
    const decisions: Record<string, number> = {};
    for (const card of cards) {
      if (card.step.type === "decision") {
        decisions[card.step.key] = card.step.options.findIndex((o) => o.good);
      }
    }
    expect(storyReadingScore(decisions, cards).pct).toBe(100);
  });

  it("weak SRS phrases resurface as echo scenes; phrase save enrols once", () => {
    const state = fresh();
    state.srs["phrase:weak"] = {
      id: "phrase:weak", kind: "phrase",
      front: "Je voudrais un rendez-vous.", back: "I would like an appointment.",
      box: 0, dueAt: NOW - 1000, lapses: 2, reviews: 3, enrolledAt: NOW - 100000,
    };
    expect(weakStoryPhrases(state, NOW)[0].front).toContain("rendez-vous");
    let echoCount = 0;
    for (const id of allEpisodeIds()) {
      echoCount += buildEpisode(state, id, { now: NOW })
        .filter((c) => c.step.type === "phrase" && c.step.echo).length;
    }
    expect(echoCount).toBeGreaterThan(10);

    const phrase = { fr: "Voici mon CV.", darija: "Ha CV dyali.", english: "Here is my CV." };
    const saved = enrollStoryPhrase(fresh(), phrase, "Chercher du travail", NOW);
    expect(storyPhraseSaved(saved, phrase)).toBe(true);
    const again = enrollStoryPhrase(saved, phrase, "Chercher du travail", NOW + 1);
    expect(Object.keys(again.srs)).toHaveLength(1);
  });
});

describe("ana kandwi cards", () => {
  it("every NPC script line yields model + 2 distinct plausible wrong options", () => {
    let count = 0;
    for (const script of speakingScripts) {
      for (const line of script.lines.filter((l) => l.npc)) {
        count++;
        const { options, answer } = anaOptions(fresh(), script, line, seededRng(count));
        expect(options, `${script.id}:${line.id}`).toHaveLength(3);
        expect(new Set(options).size).toBe(3);
        expect(options).toContain(answer);
        expect(answer).not.toContain("{");
        for (const option of options) expect(option).not.toContain("{");
      }
    }
    expect(count).toBeGreaterThan(100);
  });

  it("wrong-register and wrong-tense transforms actually change the line", () => {
    expect(wrongRegisterVersion("Bonjour, vous pouvez répéter, s'il vous plaît ?"))
      .toContain("tu peux");
    expect(wrongTenseVersion("Je suis disponible et je peux commencer.", "present"))
      .toContain("J'étais");
    expect(wrongTenseVersion("Je vais vous rappeler demain.", "futurSimple"))
      .toContain("Je suis allé");
  });

  it("personalisation slots are applied to prompt, model and options", () => {
    const state = fresh();
    state.scriptProfile = {
      prenom: "Yassine", metier: "serveur", ville: "Lyon",
      experience: "trois ans d'expérience", telephone: "07 11 22 33 44",
    };
    const script = speakingScripts[0];
    const line = script.lines.find((l) => l.npc && (l.fr.includes("{") || l.npc.includes("{")))
      ?? script.lines.find((l) => l.npc)!;
    const card = makeAnaCard(state, script, line, seededRng(7));
    expect(card.modelFormal).not.toContain("{");
    expect(card.npc).not.toContain("{");
    for (const option of card.options) expect(option).not.toContain("{");
  });

  it("grading feeds script mastery + SRS; failure lands in mistake notebook", () => {
    const script = speakingScripts[0];
    const line = script.lines.find((l) => l.npc)!;
    const card = makeAnaCard(fresh(), script, line, seededRng(3));
    const args = {
      scriptId: script.id, lineId: line.id, prompt: card.npc,
      model: card.modelFormal, english: card.english, source: script.titleFr,
    };
    const wrong = applyAnaResult(fresh(), { ...args, correct: false, yourAnswer: "Salut, tu peux…" }, NOW);
    expect(wrong.speakingProgress[script.id].scrollAnswered).toBe(1);
    expect(wrong.speakingProgress[script.id].scrollCorrect).toBe(0);
    expect(wrong.speakingProgress[script.id].modes).toContain("scroll");
    expect(wrong.speakingProgress[script.id].done).toBe(false);
    expect(wrong.mistakes[0].correct).toBe(card.modelFormal);
    const srsId = `phrase:script:${script.id}:${line.id}`;
    expect(wrong.srs[srsId].lapses).toBe(1);
    expect(wrong.srs[srsId].dueAt).toBe(NOW + 10 * 60_000);

    let state = fresh();
    for (let i = 0; i < 5; i++) {
      state = applyAnaResult(state, { ...args, correct: true, yourAnswer: card.modelFormal }, NOW + i);
    }
    expect(state.speakingProgress[script.id].scrollAnswered).toBe(5);
    expect(state.speakingProgress[script.id].best).toBe(100);
    expect(state.speakingProgress[script.id].done).toBe(true);
    expect(state.srs[srsId].box).toBeGreaterThan(0);
    expect(state.mistakes).toHaveLength(0);
  });

  it("due/weak scripts are weighted above mastered ones", () => {
    const state = fresh();
    const weak = speakingScripts[0];
    const mastered = speakingScripts[1];
    state.speakingProgress[mastered.id] = { best: 100, done: true, modes: ["lire"] };
    const dueLine = weak.lines.find((l) => l.npc)!;
    state.srs[`phrase:script:${weak.id}:${dueLine.id}`] = {
      id: `phrase:script:${weak.id}:${dueLine.id}`, kind: "phrase",
      front: dueLine.fr, back: dueLine.en, box: 0, dueAt: NOW - 1000,
      lapses: 2, reviews: 3, enrolledAt: NOW - 100000,
    };
    const pool = anaPoolItems(state, seededRng(5), NOW);
    const dueWeight = pool.find((i) => i.itemId === `${weak.id}:${dueLine.id}`)!.weight;
    const masteredWeights = pool
      .filter((i) => i.itemId.startsWith(`${mastered.id}:`))
      .map((i) => i.weight);
    expect(dueWeight).toBeGreaterThan(Math.max(...masteredWeights) * 2);
  });

  it("ana filter is pure Ana; Kolchi interleaves ~1 in 6, never adjacent", () => {
    const anaFeed = generateFeed(fresh(), "ana", { count: 20, rng: seededRng(11), now: NOW });
    expect(anaFeed.every((c) => c.kind === "ana")).toBe(true);
    expect(new Set(anaFeed.map((c) => c.id)).size).toBe(anaFeed.length);

    for (let seed = 1; seed <= 8; seed++) {
      const feed = generateFeed(fresh(), "all", { count: 60, rng: seededRng(seed * 13), now: NOW });
      const anaCount = feed.filter((c) => c.kind === "ana").length;
      expect(anaCount, `seed ${seed}`).toBeGreaterThanOrEqual(8);
      expect(anaCount, `seed ${seed}`).toBeLessThanOrEqual(12);
      for (let i = 1; i < feed.length; i++) {
        expect(feed[i].kind, `seed ${seed} adjacent at ${i}`).not.toBe(feed[i - 1].kind);
      }
      // Micro-quiz rhythm preserved.
      feed.forEach((card, i) => {
        if ((i + 1) % 5 === 0) expect(card.kind, `seed ${seed} quiz at ${i}`).toBe("quiz");
      });
    }
  });
});

describe("deep link", () => {
  it("?go=scroll&mode=story opens 📖 story reading; plain links unchanged", () => {
    expect(parseDeepLinkWithMode("?go=scroll&mode=story")).toEqual({ target: "scroll", mode: "story" });
    expect(parseDeepLinkWithMode("https://frenchy.vercel.app/?go=scroll&mode=ana"))
      .toEqual({ target: "scroll", mode: "ana" });
    expect(parseDeepLinkWithMode("?go=scroll")).toEqual({ target: "scroll" });
    expect(parseDeepLinkWithMode("?go=verbs&mode=story")).toEqual({ target: "verbs" });
    expect(parseDeepLink("?go=scroll&mode=story")).toBe("scroll");
    expect(buildDeepLink("scroll", "story")).toBe("/?go=scroll&mode=story");
    expect(buildDeepLink("scroll")).toBe("/?go=scroll");
  });
});
