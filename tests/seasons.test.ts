import { describe, expect, it } from "vitest";
import { seasons, allChapters, chapterById } from "../data/seasons";
import { chapterWordCount, orderSeasons, nextChapter, checkRoleplay, tenseSpotterQuestions } from "../lib/seasons-logic";
import { lookupWord } from "../lib/lookup";
import { emptyProgress, mergeProgress, withProfile, withSeasonChapter } from "../lib/storage";
import { normalizeFr } from "../lib/evaluate";
import { searchAll } from "../lib/search";
import { generateFeed } from "../lib/feed";

describe("story seasons data", () => {
  it("has at least 6 seasons of 6+ chapters with unique ids", () => {
    expect(seasons.length).toBeGreaterThanOrEqual(6);
    for (const s of seasons) expect(s.chapters.length).toBeGreaterThanOrEqual(6);
    expect(allChapters.length).toBeGreaterThanOrEqual(41);
    expect(new Set(allChapters.map((c) => c.id)).size).toBe(allChapters.length);
    expect(new Set(seasons.map((s) => s.id)).size).toBe(seasons.length);
  });

  it("covers the six required paths", () => {
    const paths = seasons.map((s) => s.path);
    for (const p of ["emploi", "restaurant", "hotel", "retail", "logistique", "etudiant"]) {
      expect(paths).toContain(p);
    }
  });

  it("every chapter is complete: words, decisions, roleplay, questions, phrases, vocab", () => {
    for (const ch of allChapters) {
      const words = chapterWordCount(ch);
      expect(words, `${ch.id} words=${words}`).toBeGreaterThanOrEqual(180);
      expect(words, `${ch.id} words=${words}`).toBeLessThanOrEqual(260);
      expect(ch.paragraphs.length).toBeGreaterThanOrEqual(3);
      expect(ch.dialogue.length).toBeGreaterThanOrEqual(4);
      expect(ch.decisions.length).toBeGreaterThanOrEqual(2);
      for (const d of ch.decisions) {
        expect(d.options.length).toBeGreaterThanOrEqual(2);
        for (const o of d.options) expect(o.outcome.darija.length).toBeGreaterThan(3);
      }
      expect(ch.roleplay.prompt.darija.length).toBeGreaterThan(3);
      expect(ch.roleplay.keywordGroups.length).toBeGreaterThanOrEqual(2);
      expect(ch.roleplay.modelFormal.length).toBeGreaterThan(3);
      expect(ch.roleplay.modelOral.length).toBeGreaterThan(3);
      expect(ch.questions.length).toBe(4);
      for (const q of ch.questions) {
        expect(q.options.length).toBeGreaterThanOrEqual(3);
        expect(q.answer).toBeGreaterThanOrEqual(0);
        expect(q.answer).toBeLessThan(q.options.length);
      }
      expect(ch.keyPhrases.length).toBe(6);
      expect(ch.vocab.length).toBeGreaterThanOrEqual(10);
      expect(ch.vocab.length).toBeLessThanOrEqual(12);
      expect(ch.grammar.title.length).toBeGreaterThan(3);
      expect(ch.extension.question.length).toBeGreaterThan(3);
    }
  });

  it("every dialogue line has a formal/oral pair with register note", () => {
    for (const ch of allChapters) {
      for (const line of ch.dialogue) {
        expect(line.formal.trim().length).toBeGreaterThan(2);
        expect(line.oral.trim().length).toBeGreaterThan(2);
        expect(normalizeFr(line.formal)).not.toBe(normalizeFr(line.oral));
        expect(line.register.darija.length).toBeGreaterThan(3);
        expect(line.darija.length).toBeGreaterThan(2);
        expect(line.english.length).toBeGreaterThan(2);
      }
      for (const kp of ch.keyPhrases) {
        if (kp.oral) expect(normalizeFr(kp.fr)).not.toBe(normalizeFr(kp.oral));
      }
    }
  });

  it("every chapter annotates >=8 verbs across all 4 tenses, forms present in text", () => {
    for (const ch of allChapters) {
      expect(ch.tenses.length, ch.id).toBeGreaterThanOrEqual(8);
      const present = new Set(ch.tenses.map((t) => t.tense));
      for (const tense of ["present", "passeCompose", "futurSimple", "imparfait"]) {
        expect(present.has(tense as never), `${ch.id} missing ${tense}`).toBe(true);
      }
      const text = normalizeFr(
        [...ch.paragraphs, ...ch.dialogue.map((d) => d.formal)].join(" "),
      );
      for (const t of ch.tenses) {
        expect(text.includes(normalizeFr(t.form)), `${ch.id}: «${t.form}» not in text`).toBe(true);
        expect(t.infinitive.length).toBeGreaterThan(1);
      }
    }
  });

  it("expressions appear in the chapter text", () => {
    for (const ch of allChapters) {
      expect(ch.expressions.length).toBeGreaterThanOrEqual(2);
      const text = normalizeFr(
        [...ch.paragraphs, ...ch.dialogue.map((d) => d.formal)].join(" "),
      );
      for (const e of ch.expressions) {
        expect(text.includes(normalizeFr(e.text)), `${ch.id}: «${e.text}»`).toBe(true);
      }
    }
  });

  it("tense spotter builds questions from annotations", () => {
    const qs = tenseSpotterQuestions(allChapters[0], () => 0.5);
    expect(qs.length).toBeGreaterThanOrEqual(3);
    for (const q of qs) {
      expect(q.options.length).toBe(4);
      expect(q.options).toContain(q.answer);
    }
  });
});

describe("clickable lookup", () => {
  it("resolves a verb form with infinitive + tense", () => {
    const r = lookupWord("travaillais");
    expect(r.found).toBe(true);
    expect(r.pos).toBe("verbe");
    expect(r.detail ?? "").toContain("travailler");
    expect((r.detail ?? "").toLowerCase()).toContain("imparfait");
  });

  it("resolves an adjective form with masc/fem", () => {
    const r = lookupWord("fatiguée");
    expect(r.found).toBe(true);
    expect(r.pos).toBe("adjectif");
    expect(r.detail ?? "").toContain("fatigué");
  });

  it("resolves a noun with article/gender", () => {
    const r = lookupWord("chambre");
    expect(r.found).toBe(true);
    expect(r.english.length).toBeGreaterThan(0);
    expect(r.darija.length).toBeGreaterThan(0);
  });

  it("resolves a chapter expression", () => {
    const ch = allChapters.find((c) => c.expressions.length > 0)!;
    const r = lookupWord(ch.expressions[0].text, ch);
    expect(r.found).toBe(true);
    expect(r.pos).toBe("expression");
  });

  it("unknown words get an honest decoder fallback", () => {
    const r = lookupWord("zzqxw");
    expect(r.found).toBe(false);
    expect(r.decode).not.toBeNull();
  });
});

describe("personalization", () => {
  it("orders the chosen path first and boosts goal paths", () => {
    const ordered = orderSeasons(seasons, {
      path: "hotel", level: "A1", goals: ["travail"], gloss: "full", setAt: 1,
    });
    expect(ordered[0].path).toBe("hotel");
    const emploiIdx = ordered.findIndex((s) => s.path === "emploi");
    const retailIdx = ordered.findIndex((s) => s.path === "retail");
    expect(emploiIdx).toBeLessThan(retailIdx);
    expect(orderSeasons(seasons, null)).toHaveLength(seasons.length);
  });

  it("nextChapter follows the profile path and skips done chapters", () => {
    const state = withProfile(emptyProgress, {
      path: "restaurant", level: "A2", goals: [], gloss: "full", setAt: 1,
    });
    const next = nextChapter(seasons, state)!;
    expect(next.season.path).toBe("restaurant");
    const after = withSeasonChapter(state, next.chapter.id, 90);
    expect(nextChapter(seasons, after)!.chapter.id).not.toBe(next.chapter.id);
  });

  it("old saves merge: no profile, junk profile rejected, valid profile kept", () => {
    const old = mergeProgress({ xp: 120, helpLang: "darija" });
    expect(old.xp).toBe(120);
    expect(old.profile).toBeNull();
    expect(old.seasonChapters).toEqual({});
    expect(old.seasonVocab).toEqual({});
    const junk = mergeProgress({ profile: { path: "nope", level: "Z9", goals: [42] } });
    expect(junk.profile).toBeNull();
    const good = mergeProgress({
      profile: { path: "hotel", level: "B1", goals: ["travail", "junk"], setAt: 5 },
      seasonChapters: { "hotel-1": { best: 80, done: true } },
    });
    expect(good.profile?.path).toBe("hotel");
    expect(good.profile?.level).toBe("B1");
    expect(good.profile?.goals).toEqual(["travail"]);
    expect(good.profile?.gloss).toBe("light");
    expect(good.seasonChapters["hotel-1"].done).toBe(true);
  });
});

describe("roleplay checker", () => {
  it("rewards keywords + polite vous, flags tu with a recruiter", () => {
    const ch = allChapters.find((c) => c.roleplay.polite === "vous")!;
    const good = checkRoleplay(ch.roleplay.modelFormal, ch.roleplay);
    expect(good.score).toBeGreaterThanOrEqual(70);
    const rude = checkRoleplay("Salut, tu peux me donner le travail ?", ch.roleplay);
    expect(rude.notes).toContain("vous");
    expect(rude.score).toBeLessThan(good.score);
  });
});

describe("integration", () => {
  it("search indexes chapters and characters", () => {
    const byChapter = searchAll(allChapters[0].titleFr.split(" ")[0], "darija");
    expect(byChapter.some((r) => r.target.kind === "chapter")).toBe(true);
    const byLina = searchAll("Lina", "darija");
    expect(byLina.length).toBeGreaterThan(0);
    expect(chapterById(allChapters[0].id)?.chapter.id).toBe(allChapters[0].id);
  });

  it("scroll feed can pull chapter story cards", () => {
    let seed = 7;
    const rng = () => {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return seed / 2147483648;
    };
    const cards = generateFeed(emptyProgress, "all", { count: 60, rng });
    const chapterIds = new Set(allChapters.map((c) => c.id));
    const storyCards = cards.filter((c) => c.kind === "story");
    expect(storyCards.length).toBeGreaterThan(0);
    expect(storyCards.some((c) => c.kind === "story" && chapterIds.has(c.storyId))).toBe(true);
  });
});
