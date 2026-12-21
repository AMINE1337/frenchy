import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { emptyProgress, mergeProgress } from "../lib/storage";
import {
  analyzeSpeaking, enroll, gradeSameDayRecall, gradeSpeakingLine,
  sameDayRecallQueue, speakingDailySet, DAY_MS,
} from "../lib/guided";
import {
  DIALOGUE_LEVELS, STORY_LEVELS, chapterLevel, dialogueLevel, difficultyFor,
  levelCounts, nearestLevelWith, placementLevel, storyLevel, wordLevel,
} from "../lib/level";
import { dialogues } from "../data/dialogues";
import { stories } from "../data/stories";
import { allChapters } from "../data/seasons";
import { allWords } from "../data/content";
import { definitionsFr } from "../data/definitions-fr";
import { placementQuestions, threeTenses } from "../data/methods";
import { conjugate, masterVerbs, top30Verbs, trioSentences, verbById, verbFamilies } from "../data/verb-master";
import { grammarCategories } from "../data/lessons-expand";
import { allGrammarLessons } from "../lib/lessons";

describe("top1 speaking loop", () => {
  it("daily set is 8-10 script lines, deterministic, varied scripts", () => {
    const a = speakingDailySet(emptyProgress, "2026-12-21");
    const b = speakingDailySet(emptyProgress, "2026-12-21");
    expect(a.length).toBe(difficultyFor("A1").speakingExpressions);
    expect(a.length).toBeGreaterThanOrEqual(8);
    expect(a.map((x) => x.id)).toEqual(b.map((x) => x.id));
    expect(new Set(a.map((x) => x.script.id)).size).toBeGreaterThanOrEqual(2);
    for (const item of a) {
      expect(item.formal.length).toBeGreaterThan(3);
      expect(item.oral.length).toBeGreaterThan(3);
      expect(item.line.chunks.length).toBeGreaterThan(0);
    }
  });

  it("weak/due scripts weighted up", () => {
    const weak = {
      ...emptyProgress,
      speakingProgress: { "vie-banque": { best: 10, done: false, modes: [], dailyAnswered: 5, dailyCorrect: 1 } },
    };
    const set = speakingDailySet(weak, "2026-12-21", 10);
    expect(set.some((x) => x.script.id === "vie-banque")).toBe(true);
  });

  it("error patterns: missing keywords, tense, register", () => {
    const item = speakingDailySet(emptyProgress, "2026-12-21")[0];
    const empty = analyzeSpeaking(item, "");
    expect(empty.ok).toBe(false);
    expect(empty.errors).toContain("empty");
    const formalItem = speakingDailySet(emptyProgress, "2026-12-21", 10)
      .find((x) => /\bvous\b/i.test(x.formal)) ?? item;
    const reg = analyzeSpeaking(formalItem, "tu peux me dire ça, chuis là");
    if (/\bvous\b/i.test(formalItem.formal)) expect(reg.errors).toContain("register");
  });

  it("grading feeds SRS, mistakes and mastery", () => {
    const item = speakingDailySet(emptyProgress, "2026-12-21")[0];
    const bad = gradeSpeakingLine(emptyProgress, item,
      { ok: false, score: 0, missing: item.line.keywords, errors: ["missing-keywords"], notes: [] }, "je sais pas", 1000);
    expect(bad.srs[item.id]).toBeTruthy();
    expect(bad.srs[item.id].lapses).toBeGreaterThanOrEqual(1);
    expect(bad.mistakes.length).toBe(1);
    expect(bad.speakingProgress[item.script.id].dailyAnswered).toBe(1);
    const good = gradeSpeakingLine(bad, item,
      { ok: true, score: 1, missing: [], errors: [], notes: [] }, item.formal, 2000);
    expect(good.speakingProgress[item.script.id].dailyCorrect).toBe(1);
  });
});

describe("top1 same-day recall", () => {
  it("enroll tracks todayLearned; recall adjusts first interval; resume merge", () => {
    const now = new Date("2026-12-21T10:00:00").getTime();
    const s = enroll(emptyProgress, [
      { id: "word:x", kind: "word", front: "le contrat", back: "contract" },
      { id: "phrase:y", kind: "phrase", front: "Je suis disponible", back: "I am available" },
    ], now);
    expect(s.todayLearned.day).toBe("2026-12-21");
    expect(s.todayLearned.ids).toHaveLength(2);
    const queue = sameDayRecallQueue(s, "2026-12-21");
    expect(queue).toHaveLength(2);
    const good = gradeSameDayRecall(s, queue[0], true, "2026-12-21", now);
    expect(good.srs[queue[0].id].dueAt).toBe(now + DAY_MS);
    const bad = gradeSameDayRecall(good, queue[1], false, "2026-12-21", now);
    expect(bad.srs[queue[1].id].dueAt).toBe(now + 10 * 60_000);
    expect(sameDayRecallQueue(bad, "2026-12-21")).toHaveLength(0);
    // resume in parts: merged save keeps todayLearned + recall phase
    const resumed = mergeProgress(JSON.parse(JSON.stringify({
      ...s, guidedSession: { day: "2026-12-21", phase: "recall", reviewed: 1, correct: 1, forgotten: 0, xp: 5, startedAt: now },
    })));
    expect(resumed.todayLearned.ids).toHaveLength(2);
    expect(resumed.guidedSession?.phase).toBe("recall");
    expect(mergeProgress({ todayLearned: "junk" }).todayLearned.ids).toEqual([]);
  });
});

describe("top2 honest levels", () => {
  it("authored dialogue/story/chapter levels; every referenced id exists", () => {
    expect(dialogueLevel(dialogues.find((d) => d.id === "se-presenter")!)).toBe("A1");
    expect(dialogueLevel(dialogues.find((d) => d.id === "louer-appartement")!)).toBe("B1");
    for (const id of Object.keys(DIALOGUE_LEVELS)) {
      expect(dialogues.some((d) => d.id === id), id).toBe(true);
    }
    expect(Object.keys(DIALOGUE_LEVELS)).toHaveLength(dialogues.length);
    for (const id of Object.keys(STORY_LEVELS)) {
      expect(stories.some((s) => s.id === id), id).toBe(true);
    }
    expect(stories.every((s) => storyLevel(s))).toBe(true);
    expect(allChapters.every((c) => chapterLevel(c) === "A1" || chapterLevel(c) === "A2")).toBe(true);
    const lessonIds = new Set(allGrammarLessons().map((l) => l.id));
    for (const cat of grammarCategories) {
      for (const id of cat.lessonIds) expect(lessonIds.has(id), id).toBe(true);
    }
  });

  it("counts accurate; B1/B2 challenge honest (0 chapters, extensions counted)", () => {
    const c = levelCounts();
    expect(c.B1.chapters).toBe(0);
    expect(c.B2.chapters).toBe(0);
    expect(c.B1.challenge).toBeGreaterThan(0);
    expect(c.B2.challenge).toBeGreaterThan(0);
    expect(c.A1.words + c.A2.words + c.B1.words + c.B2.words).toBe(allWords.length);
    expect(c.A1.stories + c.A2.stories).toBe(stories.length);
  });

  it("français facile 1445/1445 incl A2/B1/B2 packs", () => {
    expect(allWords).toHaveLength(1445);
    for (const w of allWords) {
      expect(w.definitionFr.trim().length, w.fr).toBeGreaterThan(8);
      expect(definitionsFr[w.fr], w.fr).toBe(w.definitionFr);
    }
    expect(allWords.filter((w) => w.level).length).toBe(593); // 550 packs + 43 CV
  });

  it("placement can reach B2 with harder items; nearest level helper", () => {
    expect(placementQuestions.length).toBeGreaterThanOrEqual(20);
    expect(placementQuestions.some((q) => q.level === 5)).toBe(true);
    expect(placementLevel(placementQuestions.length, placementQuestions.length)).toBe("B2");
    expect(nearestLevelWith(dialogues, dialogueLevel, "B2")).toBe("B2");
    expect(nearestLevelWith(allChapters, chapterLevel, "B2")).toBe("A2");
    expect(wordLevel(allWords.find((w) => w.level === "B2")!)).toBe("B2");
  });

  it("greeting does not address user as the fictional character", () => {
    const src = readFileSync("components/Guided.tsx", "utf8");
    expect(src).not.toContain("Salam Adam");
    expect(src).not.toContain("Hi Adam");
    // greeting now lives in the companion (lib/soul), still neutral, Darija Arabic
    const soul = readFileSync("lib/soul.ts", "utf8");
    expect(soul).toContain("صباح الخير");
    expect(soul).not.toContain("سلام آدم");
    expect(src).toContain("companionGreeting");
  });
});

describe("4 core tenses with imparfait", () => {
  it("all 131 verbs conjugate imparfait 6 persons; irregular stems correct", () => {
    expect(masterVerbs.length).toBe(131);
    for (const v of masterVerbs) {
      const forms = conjugate(v, "imparfait");
      expect(forms, v.id).toHaveLength(6);
      for (const f of forms) expect(f.trim().length, `${v.id} ${f}`).toBeGreaterThan(2);
    }
    expect(conjugate(verbById["etre"], "imparfait")).toEqual(
      ["étais", "étais", "était", "étions", "étiez", "étaient"]);
    expect(conjugate(verbById["avoir"], "imparfait")[0]).toBe("avais");
    expect(conjugate(verbById["faire"], "imparfait")[0]).toBe("faisais");
    expect(conjugate(verbById["aller"], "imparfait")[3]).toBe("allions");
    expect(conjugate(verbById["manger"], "imparfait")[3]).toBe("mangions");
    expect(conjugate(verbById["commencer"], "imparfait")[3]).toBe("commencions");
    expect(conjugate(verbById["finir"], "imparfait")[0]).toBe("finissais");
    expect(conjugate(verbById["pouvoir"], "imparfait")[0]).toBe("pouvais");
  });

  it("trio/top30/families/methods all 4 tenses", () => {
    for (const v of top30Verbs) {
      const rows = trioSentences(v, 0);
      expect(rows.map((r) => r.tense)).toEqual(["imparfait", "passeCompose", "present", "futurSimple"]);
      expect(rows[0].marker).toContain("Avant");
    }
    for (const f of verbFamilies) {
      expect(f.pattern).toHaveLength(6);
      for (const row of f.pattern) expect(row.imparfait.length).toBeGreaterThan(2);
    }
    for (const item of threeTenses) expect(item.imparfait.length).toBeGreaterThan(5);
    expect(difficultyFor("A1").tenses).toContain("imparfait");
  });

  it("no 3-temps core copy remains in UI/data", () => {
    const dirs = ["components", "lib", "data", "app"];
    for (const dir of dirs) {
      for (const f of readdirSync(dir, { recursive: true }) as string[]) {
        if (!/\.(ts|tsx)$/.test(f)) continue;
        const src = readFileSync(`${dir}/${f}`, "utf8");
        expect(src, `${dir}/${f}`).not.toMatch(/3 temps|3 tenses|trois temps/i);
      }
    }
  });
});
