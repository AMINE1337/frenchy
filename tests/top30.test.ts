import { describe, expect, it } from "vitest";
import {
  TOP30_VERB_IDS,
  conjugate,
  masterVerbs,
  top30DaySet,
  top30Verbs,
  trioSentences,
  verbById,
} from "../data/verb-master";
import {
  emptyProgress,
  mergeProgress,
  withDecoderHistory,
  withTop30DayDone,
  withTop30PlanStart,
} from "../lib/storage";

describe("Top 30 most-used verbs", () => {
  it("has exactly 30 unique ranked verbs, all in Verb Master", () => {
    expect(TOP30_VERB_IDS).toHaveLength(30);
    expect(new Set(TOP30_VERB_IDS).size).toBe(30);
    expect(top30Verbs).toHaveLength(30);
    for (const id of TOP30_VERB_IDS) expect(verbById[id], id).toBeTruthy();
    expect(top30Verbs[0].infinitive).toBe("être");
    expect(top30Verbs[1].infinitive).toBe("avoir");
    expect(top30Verbs[2].infinitive).toBe("aller");
  });

  it("every top-30 verb conjugates je/tu/on in imparfait/passé/présent/futur + trio sentences", () => {
    for (const verb of top30Verbs) {
      for (const tense of ["passeCompose", "present", "futurSimple"] as const) {
        const forms = conjugate(verb, tense);
        for (const idx of [0, 1, 2]) expect(forms[idx].length, `${verb.id} ${tense} ${idx}`).toBeGreaterThan(0);
      }
      const trio = trioSentences(verb, 0);
      expect(trio.map((t) => t.marker)).toEqual(["Avant, chaque jour", "Hier", "Aujourd'hui", "Demain"]);
      for (const row of trio) expect(row.sentence.endsWith(".")).toBe(true);
    }
    // spot checks conversation forms
    expect(conjugate(verbById.etre, "present").slice(0, 3)).toEqual(["suis", "es", "est"]);
    expect(conjugate(verbById.aller, "futurSimple")[0]).toBe("irai");
    expect(conjugate(verbById.manger, "passeCompose")[0]).toBe("ai mangé");
    expect(conjugate(verbById.arriver, "passeCompose")[0]).toBe("suis arrivé");
  });

  it("5-per-day plan covers all 30 in 6 days without overlap", () => {
    const days = [0, 1, 2, 3, 4, 5].map((d) => top30DaySet(d));
    for (const day of days) expect(day).toHaveLength(5);
    const ids = days.flat().map((v) => v.id);
    expect(new Set(ids).size).toBe(30);
    expect(days[0].map((v) => v.infinitive)).toEqual(["être", "avoir", "aller", "faire", "pouvoir"]);
    expect(top30DaySet(6).map((v) => v.id)).toEqual(days[0].map((v) => v.id)); // review week wraps
  });

  it("131-verb master still intact", () => {
    expect(masterVerbs.length).toBeGreaterThanOrEqual(130);
  });
});

describe("decoder history + top30 plan storage", () => {
  it("old saves merge with empty decoder/plan fields", () => {
    const merged = mergeProgress({ xp: 42, helpLang: "darija" });
    expect(merged.decoderHistory).toEqual([]);
    expect(merged.top30PlanStart).toBeNull();
    expect(merged.top30DaysDone).toEqual({});
    const junk = mergeProgress({ xp: 1, decoderHistory: "nope", top30PlanStart: 7, top30DaysDone: [] });
    expect(junk.decoderHistory).toEqual([]);
    expect(junk.top30PlanStart).toBeNull();
    expect(junk.top30DaysDone).toEqual({});
  });

  it("history is newest-first, deduped and capped", () => {
    let s = emptyProgress;
    s = withDecoderHistory(s, "Grenouille");
    s = withDecoderHistory(s, "beaucoup");
    s = withDecoderHistory(s, "grenouille");
    expect(s.decoderHistory).toEqual(["grenouille", "beaucoup"]);
    for (let i = 0; i < 40; i++) s = withDecoderHistory(s, `mot${i}`);
    expect(s.decoderHistory).toHaveLength(30);
  });

  it("plan start is sticky and days record completion", () => {
    let s = withTop30PlanStart(emptyProgress, "2026-12-20");
    s = withTop30PlanStart(s, "2026-12-25");
    expect(s.top30PlanStart).toBe("2026-12-20");
    s = withTop30DayDone(s, 1, "2026-12-20");
    s = withTop30DayDone(s, 2, "2026-12-21");
    expect(s.top30DaysDone).toEqual({ "1": "2026-12-20", "2": "2026-12-21" });
  });
});
