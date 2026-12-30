import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { top30Verbs } from "../data/verb-master";
import {
  CV_CATEGORIES,
  CV_MOCK_SEQUENCE,
  CV_QUESTIONS,
  cvQuestionById,
  cvQuestionsForVerbIds,
  cvQuestionsInCategory,
} from "../data/top30-cv";
import { TOP30_GROUPS } from "../lib/top30-method";
import {
  advanceCvMock,
  cvCounts,
  emptyTop30CvState,
  openCvQuestion,
  parseTop30CvState,
  randomCvQuestionId,
  repeatCvQuestion,
  setCvGroupFilter,
  startCvMock,
  stepCvQuestion,
  toggleCvHard,
  toggleCvMastered,
  visibleCvQuestionIds,
} from "../lib/top30-cv";

const ARABIC = /[؀-ۿ]/;
const LATIN = /[A-Za-z]/;

describe("Top 30 CV question bank", () => {
  it("is a substantial bank across all categories", () => {
    expect(CV_QUESTIONS.length).toBeGreaterThanOrEqual(60);
    expect(new Set(CV_QUESTIONS.map((q) => q.id)).size).toBe(CV_QUESTIONS.length);
    for (const category of CV_CATEGORIES) {
      expect(cvQuestionsInCategory(category.id).length, category.id).toBeGreaterThanOrEqual(5);
      expect(category.titleDarija).toMatch(ARABIC);
      expect(category.titleDarija).not.toMatch(LATIN);
      expect(category.goalDarija).toMatch(ARABIC);
      expect(category.goalDarija).not.toMatch(LATIN);
    }
  });

  it("every question has translations, keywords, short+detailed answers, why, follow-ups, valid verb tags", () => {
    const top30Ids = new Set(top30Verbs.map((v) => v.id));
    for (const q of CV_QUESTIONS) {
      expect(q.questionFr.length, q.id).toBeGreaterThan(8);
      expect(q.questionDarija, q.id).toMatch(ARABIC);
      expect(q.questionDarija, q.id).not.toMatch(LATIN);
      expect(q.questionEn.length, q.id).toBeGreaterThan(8);
      expect(q.keywords.length, q.id).toBeGreaterThanOrEqual(3);
      expect(q.short.length, q.id).toBeGreaterThan(40);
      expect(q.detailed.length, q.id).toBeGreaterThan(q.short.length);
      expect(q.whyDarija, q.id).toMatch(ARABIC);
      expect(q.whyDarija, q.id).not.toMatch(LATIN);
      expect(q.followUps.length, q.id).toBeGreaterThanOrEqual(1);
      expect(q.verbs.length, q.id).toBeGreaterThanOrEqual(3);
      for (const verbId of q.verbs) expect(top30Ids.has(verbId), `${q.id}:${verbId}`).toBe(true);
    }
  });

  it("covers presentation, each experience, hard traps, transfer and employer questions", () => {
    const byCategory = Object.fromEntries(
      CV_CATEGORIES.map((c) => [c.id, cvQuestionsInCategory(c.id).map((q) => q.id)]),
    );
    expect(byCategory.presentation).toContain("pres-30s");
    expect(byCategory.presentation).toContain("pres-1min");
    for (const id of ["pat-taches", "liv-taches", "plo-taches", "hot-taches", "etu-temps-partiel"]) {
      expect(cvQuestionById[id], id).toBeTruthy();
    }
    for (const id of [
      "dif-plusieurs-jobs", "dif-france", "dif-francais-faible", "dif-pas-experience-france",
      "dif-equipement", "dif-disponibilite", "dif-salaire", "dif-documents",
      "dif-retard", "dif-absence", "dif-conflit", "dif-pression", "dif-securite",
      "dif-pourquoi-vous", "dif-defaut",
    ]) {
      expect(cvQuestionById[id]?.category, id).toBe("difficile");
    }
    expect(cvQuestionById["tra-manutention-presentation"]?.category).toBe("transfert");
    expect(cvQuestionById["tra-cantinier-presentation"]?.category).toBe("transfert");
    expect(cvQuestionById["tra-allergie"]?.detailed).toContain("je préviens le responsable tout de suite");
    expect(cvQuestionsInCategory("employeur").length).toBeGreaterThanOrEqual(6);
  });

  it("keeps the honest equipment line exact", () => {
    expect(cvQuestionById["dif-equipement"].short)
      .toBe("Je ne connais pas encore votre machine. Montrez-moi une fois et j'apprendrai vite.");
    expect(cvQuestionById["plo-machine"].short).toContain("Montrez-moi une fois et j'apprendrai vite.");
  });

  it("invents no employer, date, duration, salary amount or residence status", () => {
    const text = CV_QUESTIONS.map((q) => `${q.questionFr} ${q.short} ${q.detailed}`).join("\n");
    expect(text).not.toMatch(/\b(19|20)\d{2}\b/);
    expect(text).not.toMatch(/\d+\s*(ans|mois|semaines)\s+(d'expérience|chez|dans)/i);
    expect(text).not.toMatch(/\d+\s*(€|euros)/i);
    expect(text).not.toMatch(/titre de séjour|visa|VLS|carte de séjour/i);
    expect(text).not.toMatch(new RegExp(["Ami" + "ne", "Kha" + "oula"].join("|"), "i"));
    // documents answer stays generic
    expect(cvQuestionById["dif-documents"].short).toContain("je peux vous montrer mes documents");
  });

  it("every verb group surfaces relevant CV questions", () => {
    for (const group of TOP30_GROUPS) {
      const questions = cvQuestionsForVerbIds(group.verbs.map((v) => v.id));
      expect(questions.length, `group ${group.index}`).toBeGreaterThanOrEqual(10);
    }
    // every Top 30 verb is tagged somewhere
    const tagged = new Set(CV_QUESTIONS.flatMap((q) => q.verbs));
    for (const verb of top30Verbs) expect(tagged.has(verb.id), verb.id).toBe(true);
  });

  it("mock sequence runs presentation -> experiences -> hard -> transfer -> closing", () => {
    expect(CV_MOCK_SEQUENCE.length).toBeGreaterThanOrEqual(12);
    for (const id of CV_MOCK_SEQUENCE) expect(cvQuestionById[id], id).toBeTruthy();
    expect(cvQuestionById[CV_MOCK_SEQUENCE[0]].category).toBe("presentation");
    expect(cvQuestionById[CV_MOCK_SEQUENCE[CV_MOCK_SEQUENCE.length - 1]].category).toBe("employeur");
    const categories = CV_MOCK_SEQUENCE.map((id) => cvQuestionById[id].category);
    for (const needed of ["patisserie", "livreur", "plongeur", "hotel", "difficile", "transfert"]) {
      expect(categories, needed).toContain(needed);
    }
  });
});

describe("Top 30 CV progress and resume", () => {
  it("tracks practised, repeats, hard and mastered honestly", () => {
    let state = emptyTop30CvState();
    state = repeatCvQuestion(state, "pres-30s", 100);
    state = repeatCvQuestion(state, "pres-30s", 200);
    state = toggleCvHard(state, "dif-salaire", 300);
    state = toggleCvMastered(state, "pres-30s", 400);
    const counts = cvCounts(state);
    expect(counts.total).toBe(CV_QUESTIONS.length);
    expect(counts.practised).toBe(1);
    expect(counts.mastered).toBe(1);
    expect(counts.hard).toBe(1);
    expect(counts.byCategory.presentation.mastered).toBe(1);
    expect(state.progress["pres-30s"].repeats).toBe(2);
    expect(state.progress["pres-30s"].hard).toBe(false);
  });

  it("group filter and prev/next stay inside the visible list", () => {
    let state = setCvGroupFilter(emptyTop30CvState(), 0);
    const ids = visibleCvQuestionIds(state);
    expect(ids.length).toBeGreaterThanOrEqual(10);
    for (const id of ids) {
      const groupIds = new Set(TOP30_GROUPS[0].verbs.map((v) => v.id));
      expect(cvQuestionById[id].verbs.some((v) => groupIds.has(v))).toBe(true);
    }
    state = openCvQuestion(state, ids[0]);
    state = stepCvQuestion(state, 1);
    expect(state.currentId).toBe(ids[1]);
    expect(state.helpLevel).toBe(0);
    state = stepCvQuestion(state, -1);
    expect(state.currentId).toBe(ids[0]);
  });

  it("mock advances to done and random prefers unmastered", () => {
    let state = startCvMock(emptyTop30CvState());
    expect(state.mode).toBe("mock");
    for (let i = 0; i < CV_MOCK_SEQUENCE.length; i += 1) state = advanceCvMock(state);
    expect(state.mode).toBe("hub");
    expect(state.mockDone).toBe(true);

    let allMastered = emptyTop30CvState();
    for (const q of CV_QUESTIONS) allMastered = toggleCvMastered(allMastered, q.id, 1);
    allMastered = toggleCvMastered(allMastered, "pres-30s", 2); // un-master one
    expect(randomCvQuestionId(allMastered, () => 0)).toBe("pres-30s");
  });

  it("resume parse is junk-safe and exact", () => {
    expect(parseTop30CvState(null).mode).toBe("hub");
    expect(parseTop30CvState("junk").progress).toEqual({});
    expect(parseTop30CvState({ mode: "question", currentId: "nope" }).mode).toBe("hub");
    expect(parseTop30CvState({ mode: "mock", mockQueue: ["nope"], mockIndex: 0 }).mode).toBe("hub");

    let state = startCvMock(emptyTop30CvState());
    state = advanceCvMock(state);
    state = repeatCvQuestion(state, "pres-30s", 123);
    const restored = parseTop30CvState(JSON.parse(JSON.stringify(state)));
    expect(restored.mode).toBe("mock");
    expect(restored.mockIndex).toBe(1);
    expect(restored.mockQueue).toEqual(CV_MOCK_SEQUENCE);
    expect(restored.progress["pres-30s"].repeats).toBe(1);
    expect(restored.progress["pres-30s"].practised).toBe(true);
  });
});

describe("Top 30 CV integration", () => {
  it("is reachable from the Top 30 hub and the group done screen, speaking only", () => {
    const verbMaster = readFileSync("components/VerbMaster.tsx", "utf8");
    expect(verbMaster).toContain("نهضر على السيرة الذاتية ديالي");
    expect(verbMaster).toContain('kind: "top30Cv"');
    expect(verbMaster).toContain("onOpenCv");
    const method = readFileSync("components/Top30Method.tsx", "utf8");
    expect(method).toContain("نهضر على السيرة الذاتية بهاد الأفعال");
    const cv = readFileSync("components/Top30Cv.tsx", "utf8");
    expect(cv).toContain("VoiceRecorder");
    expect(cv).not.toMatch(/<input|<textarea/);
    expect(cv).not.toMatch(/speechSynthesis|SpeechRecognition/);
    // verb tag panel shows Arabic meaning big + every pronoun and four tenses
    expect(cv).toContain("top30DarijaMeaning");
    expect(cv).toContain("Top30PresentLadder");
    expect(cv).not.toContain("Top30PronounSelector");
    expect(cv).toContain("Top30FarmAvatar");
    expect(cv).toContain("Top30PronounTimeline");
    expect(cv).not.toContain("trioSentences");
    expect(cv).not.toContain("بصيغة أنا");
    expect(cv).not.toContain("وجوردهوي");
  });
});
