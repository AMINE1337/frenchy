import { describe, expect, it } from "vitest";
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
  allEpisodeIds,
  anaOptions,
  anaPoolItems,
  applyAnaResult,
  buildEpisode,
  completeEpisode,
  defaultEpisodeId,
  episodeGateKeys,
  makeAnaCard,
  nextEpisodeId,
  wrongRegisterVersion,
  wrongTenseVersion,
} from "../lib/scroll-story";
import { emptyProgress, mergeProgress, type ProgressState } from "../lib/storage";

function seededRng(seed = 42): () => number {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

const NOW = new Date("2026-12-20T10:00:00").getTime();
const fresh = (): ProgressState => structuredClone(emptyProgress);

describe("episode generation from all chapters + stories", () => {
  it("covers 36 chapters + 12 stories, each 12–18 sequential cards", () => {
    const ids = allEpisodeIds();
    expect(ids).toHaveLength(48);
    for (const id of ids) {
      const cards = buildEpisode(fresh(), id);
      expect(cards.length, id).toBeGreaterThanOrEqual(12);
      expect(cards.length, id).toBeLessThanOrEqual(18);
      // Sequential: indexes 0..n-1, totals agree, no repeated card ids.
      expect(cards.map((c) => c.index)).toEqual(cards.map((_, i) => i));
      expect(new Set(cards.map((c) => c.id)).size).toBe(cards.length);
      for (const card of cards) {
        expect(card.total).toBe(cards.length);
        expect(card.episodeId).toBe(id);
        expect(card.character.length).toBeGreaterThan(0);
        expect(card.characterEmoji.length).toBeGreaterThan(0);
      }
    }
  });

  it("card sequence is valid: title first, end last, decision->consequence, ana + question + key phrases", () => {
    for (const id of allEpisodeIds()) {
      const cards = buildEpisode(fresh(), id);
      const types = cards.map((c) => c.step.type);
      expect(types[0], id).toBe("title");
      expect(types[types.length - 1], id).toBe("end");
      expect(types.filter((t) => t === "narration").length, id).toBeGreaterThanOrEqual(3);
      expect(types.filter((t) => t === "dialogue").length, id).toBeGreaterThanOrEqual(2);
      expect(types.filter((t) => t === "decision"), id).toHaveLength(2);
      expect(types.filter((t) => t === "consequence"), id).toHaveLength(2);
      expect(types.filter((t) => t === "ana"), id).toHaveLength(1);
      expect(types.filter((t) => t === "question"), id).toHaveLength(1);
      expect(types.filter((t) => t === "keyPhrases").length, id).toBeGreaterThanOrEqual(1);
      // Every consequence immediately follows its decision.
      types.forEach((type, i) => {
        if (type === "decision") expect(types[i + 1], `${id} @${i}`).toBe("consequence");
      });
      // Gated cards: 2 decisions + ana + question.
      expect(episodeGateKeys(cards), id).toHaveLength(4);
    }
  });

  it("chapter episodes reuse authored content (no parallel authoring)", () => {
    for (const season of seasons) {
      for (const chapter of season.chapters) {
        const cards = buildEpisode(fresh(), `chapter:${chapter.id}`);
        const narration = cards.filter((c) => c.step.type === "narration");
        for (const card of narration) {
          if (card.step.type === "narration") {
            expect(chapter.paragraphs).toContain(card.step.text);
            expect(card.step.chunks.join(" ").length).toBeGreaterThan(0);
          }
        }
        const dialogue = cards.filter((c) => c.step.type === "dialogue");
        expect(dialogue).toHaveLength(chapter.dialogue.length);
        dialogue.forEach((card, i) => {
          if (card.step.type === "dialogue") {
            expect(card.step.speaker).toBe(chapter.dialogue[i].speaker);
            expect(card.step.formal).toBe(chapter.dialogue[i].formal);
            expect(card.step.oral).toBe(chapter.dialogue[i].oral);
            expect(card.step.oral).not.toBe(card.step.formal);
          }
        });
        const ana = cards.find((c) => c.step.type === "ana");
        if (ana?.step.type === "ana") {
          expect(ana.step.npcLine).toBe(chapter.roleplay.npcLine);
          expect(ana.step.modelFormal).toBe(chapter.roleplay.modelFormal);
          expect(ana.step.options).toContain(ana.step.answer);
          expect(new Set(ana.step.options).size).toBe(ana.step.options.length);
        }
        const keyPhrases = cards
          .filter((c) => c.step.type === "keyPhrases")
          .flatMap((c) => (c.step.type === "keyPhrases" ? c.step.phrases.map((p) => p.fr) : []));
        expect(keyPhrases).toEqual(chapter.keyPhrases.map((p) => p.fr));
        // Tense highlights survive into narration/dialogue cards.
        const noted = cards.flatMap((c) =>
          c.step.type === "narration" || c.step.type === "dialogue" ? c.step.tenseNotes : [],
        );
        expect(noted.length, chapter.id).toBeGreaterThan(0);
      }
    }
  });

  it("story episodes reuse paragraphs, quoted dialogue and key phrases", () => {
    for (const story of stories) {
      const cards = buildEpisode(fresh(), `story:${story.id}`);
      const narration = cards.filter((c) => c.step.type === "narration");
      expect(narration).toHaveLength(story.paragraphs.length);
      const ana = cards.find((c) => c.step.type === "ana");
      if (ana?.step.type === "ana") {
        expect(ana.step.modelFormal).toBe(story.keyPhrases[0].fr);
        expect(ana.step.options).toHaveLength(3);
      }
      const end = cards[cards.length - 1];
      if (end.step.type === "end") {
        expect(end.step.nextEpisodeId).toBe(nextEpisodeId(`story:${story.id}`));
        expect(end.step.reviewCount).toBe(story.keyPhrases.length + story.glossary.length);
      }
    }
  });

  it("title card offers every season + Saison 1 for choosing", () => {
    const cards = buildEpisode(fresh(), "chapter:emploi-cv-envoi");
    const title = cards[0].step;
    if (title.type !== "title") throw new Error("first card must be title");
    expect(title.optionGroups).toHaveLength(seasons.length + 1);
    const total = title.optionGroups.reduce((n, g) => n + g.episodes.length, 0);
    expect(total).toBe(48);
    expect(title.optionGroups.flatMap((g) => g.episodes).filter((e) => e.current)).toHaveLength(1);
  });

  it("B1/B2 learners get the extension challenge; A1 does not", () => {
    const b2 = fresh();
    b2.profile = { path: "emploi", goals: [], level: "B2", gloss: "light", setAt: 1 };
    const b2Title = buildEpisode(b2, "chapter:emploi-cv-envoi")[0].step;
    const a1Title = buildEpisode(fresh(), "chapter:emploi-cv-envoi")[0].step;
    if (b2Title.type === "title") expect(b2Title.extension?.line.length).toBeGreaterThan(0);
    if (a1Title.type === "title") expect(a1Title.extension).toBeUndefined();
  });
});

describe("story mode feed integrity", () => {
  it("generateFeed story is sequential, deterministic, no reshuffle/repeat", () => {
    const a = generateFeed(fresh(), "story", { episodeId: "chapter:resto-rush-samedi", rng: seededRng(1) });
    const b = generateFeed(fresh(), "story", { episodeId: "chapter:resto-rush-samedi", rng: seededRng(999) });
    expect(a.map((c) => c.id)).toEqual(b.map((c) => c.id));
    expect(a.every((c) => c.kind === "episode")).toBe(true);
    expect(new Set(a.map((c) => c.id)).size).toBe(a.length);
  });

  it("filters include Histoire + Ana kandwi chips and reset correctly", () => {
    expect(FEED_FILTERS.map((f) => f.id)).toContain("story");
    expect(FEED_FILTERS.map((f) => f.id)).toContain("ana");
    expect(FEED_FILTERS.find((f) => f.id === "story")?.emoji).toBe("🎬");
    expect(planFilterChange("all", "story")).toEqual({
      filter: "story", activeIndex: 0, scrollTop: 0, keepSession: true,
    });
    expect(planFilterChange("story", "story")).toBeNull();
    expect(planFilterChange("story", "all")?.activeIndex).toBe(0);
  });

  it("default episode follows profile path next unfinished chapter", () => {
    const state = fresh();
    state.profile = { path: "hotel", goals: [], level: "A1", gloss: "full", setAt: 1 };
    expect(defaultEpisodeId(state)).toBe(`chapter:${seasons.find((s) => s.path === "hotel")!.chapters[0].id}`);
    const first = seasons.find((s) => s.path === "hotel")!.chapters[0];
    state.seasonChapters[first.id] = { best: 80, done: true, stars: 2 };
    expect(defaultEpisodeId(state)).not.toBe(`chapter:${first.id}`);
  });

  it("resume state merges old/junk saves and wins over default", () => {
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
    expect(merged.scrollEpisode?.decisions).toEqual({ "decision-0": 1 });
    expect(merged.scrollEpisode?.answers).toEqual({ "decision-0": true });
    expect(merged.scrollAnaTyped).toBe(true);
    expect(defaultEpisodeId(merged)).toBe("chapter:emploi-appel-recruteur");

    for (const junk of [null, 42, "x", [], { episodeId: 9 }, { episodeId: "" }]) {
      expect(mergeProgress({ scrollEpisode: junk }).scrollEpisode).toBeNull();
    }
    const clamped = mergeProgress({
      scrollEpisode: { episodeId: "story:aventure-khaoula", cardIndex: 999, answered: -2, correct: 50 },
    });
    expect(clamped.scrollEpisode?.cardIndex).toBeLessThanOrEqual(30);
    expect(clamped.scrollEpisode?.correct).toBeLessThanOrEqual(clamped.scrollEpisode?.answered ?? 0);
    // Completed episodes do not resume at the end card.
    const completed = mergeProgress({
      scrollEpisode: {
        episodeId: "chapter:emploi-cv-envoi", cardIndex: 17,
        decisions: {}, answers: {}, answered: 4, correct: 3,
        updatedAt: 1, completedAt: 2,
      },
    });
    expect(defaultEpisodeId(completed)).not.toBe("chapter:emploi-cv-envoi");
  });

  it("completion syncs Seasons progress + SRS once, replay does not double-count", () => {
    const state = fresh();
    const id = "chapter:emploi-cv-envoi";
    const first = completeEpisode(state, id, 75, NOW);
    expect(first.firstCompletion).toBe(true);
    expect(first.state.seasonChapters["emploi-cv-envoi"]).toEqual({ best: 75, done: true, stars: 2 });
    expect(first.state.sessionsDone).toBe(state.sessionsDone + 1);
    expect(first.reviewCount).toBeGreaterThanOrEqual(16);
    expect(Object.keys(first.state.srs).length).toBe(first.reviewCount);
    const replay = completeEpisode(first.state, id, 50, NOW + 1000);
    expect(replay.firstCompletion).toBe(false);
    expect(replay.state.sessionsDone).toBe(first.state.sessionsDone);
    expect(replay.state.seasonChapters["emploi-cv-envoi"].best).toBe(75);
    expect(Object.keys(replay.state.srs).length).toBe(first.reviewCount);
  });

  it("story completion syncs story progress", () => {
    const result = completeEpisode(fresh(), "story:aventure-khaoula", 100, NOW);
    expect(result.state.stories["aventure-khaoula"]).toEqual({ best: 100, done: true });
    expect(result.reviewCount).toBeGreaterThan(10);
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
  it("?go=scroll&mode=story opens Story Mode; plain links unchanged", () => {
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
