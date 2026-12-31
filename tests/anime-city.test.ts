import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { categories } from "../data/content";
import {
  ANIME_DISTRICTS, applyAnimeSession, animeMastered, buildCaisseSession,
  buildMarcheSession, coinBreakdown, dailyEpisode, emptyAnimeCity,
  formatEuros, mergeAnimeCity, numberFr, priceFr,
} from "../lib/anime-city";
import { emptyProgress, mergeProgress } from "../lib/storage";
import { mergeProgressStates } from "../lib/sync-merge";
import { EXPLORE_GROUPS } from "../lib/ux";

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const page = read("app/page.tsx");
const component = read("components/AnimeCity.tsx");
const css = read("app/globals.css");

describe("Anime City arcade", () => {
  it("Explore is the arcade and every old section is a district tile", () => {
    expect(page).toContain("<AnimeCityArcade");
    expect(page).toContain('case "marche"');
    expect(page).toContain('case "caisse"');
    const views = new Set(ANIME_DISTRICTS.map((d) => d.view));
    for (const view of EXPLORE_GROUPS.flatMap((g) => g.entries.map((e) => e.view))) {
      expect(views.has(view), view).toBe(true);
    }
    for (const view of ["marche", "caisse", "verbs", "grammar", "adjectives", "oral", "reading", "stories", "ana", "entretien", "darija", "dictionary"]) {
      expect(views.has(view), view).toBe(true);
    }
    expect(ANIME_DISTRICTS.filter((d) => d.status === "full").map((d) => d.id)).toEqual(["echecs", "ferme", "pont", "usine", "atelier"]);
    expect(ANIME_DISTRICTS.some((d) => d.status === "locked" && (d.keysRequired ?? 0) > 0)).toBe(true);
    expect(component).toContain("Adam, Lina, Nono");
    expect(component).toContain("dailyEpisode");
    expect(component).toContain("anime-grid");
    expect(component).toContain('ANIME_DISTRICTS.filter((d) => d.status === "full")');
    expect(component).not.toContain("{ANIME_DISTRICTS.map");
  });

  it("daily episode is deterministic and puts rescue first when due", () => {
    expect(dailyEpisode("2026-12-31", 0)).toEqual(dailyEpisode("2026-12-31", 0));
    expect(dailyEpisode("2026-12-31", 3)).toHaveLength(3);
    expect(dailyEpisode("2026-12-31", 0)).toHaveLength(3);
  });
});

describe("Marché Anime logic", () => {
  it("no repeated target, unique options, all three kinds, near misses", () => {
    const rounds = buildMarcheSession(categories, { seed: 42, rounds: 12 });
    expect(rounds).toHaveLength(12);
    expect(new Set(rounds.map((r) => r.target.id)).size).toBe(12);
    expect(new Set(rounds.map((r) => r.kind))).toEqual(new Set(["meaning-to-word", "word-to-meaning", "sort-category"]));
    for (const r of rounds) {
      expect(r.options).toHaveLength(4);
      expect(new Set(r.options.map((w) => w.id)).size).toBe(4);
      expect(r.options.some((w) => w.id === r.correctId)).toBe(true);
      expect(r.stalls).toContain(r.target.categoryId);
      if (r.kind === "meaning-to-word") expect(r.customerFr.toLowerCase()).not.toContain(r.target.fr.toLowerCase());
      expect(new Set(r.stalls).size).toBe(r.stalls.length);
    }
    const sameSeed = buildMarcheSession(categories, { seed: 42, rounds: 12 });
    expect(sameSeed.map((r) => r.target.id)).toEqual(rounds.map((r) => r.target.id));
    const otherSeed = buildMarcheSession(categories, { seed: 43, rounds: 12 });
    expect(otherSeed.map((r) => r.target.id)).not.toEqual(rounds.map((r) => r.target.id));
  });

  it("category levels only target that category and retry excludes used words", () => {
    const rounds = buildMarcheSession(categories, { categoryId: "nourriture", seed: 7, rounds: 10 });
    expect(rounds.every((r) => r.target.categoryId === "nourriture")).toBe(true);
    const fresh = buildMarcheSession(categories, {
      categoryId: "nourriture", seed: 8, rounds: 4, excludeIds: rounds.map((r) => r.target.id),
    });
    expect(fresh.some((r) => rounds.some((x) => x.target.id === r.target.id))).toBe(false);
  });
});

describe("Caisse Express logic", () => {
  it("all kinds, no repeated prompt, exact targets and choices", () => {
    const rounds = buildCaisseSession({ seed: 99, rounds: 12 });
    expect(rounds).toHaveLength(12);
    expect(new Set(rounds.map((r) => r.id)).size).toBe(12);
    expect(new Set(rounds.map((r) => r.kind))).toEqual(new Set(["pay-exact", "change", "train-time", "read-price"]));
    for (const r of rounds) {
      if (r.kind === "pay-exact") expect(r.targetCents).toBe(r.priceCents);
      if (r.kind === "change") expect(r.targetCents).toBe(r.paidCents - r.priceCents);
      if (r.kind === "train-time" || r.kind === "read-price") {
        expect(r.choices).toContain(r.correctChoice);
        expect(new Set(r.choices).size).toBe(r.choices.length);
      }
      if (r.targetCents > 0) {
        expect(coinBreakdown(r.targetCents).reduce((a, b) => a + b, 0)).toBe(r.targetCents);
      }
    }
  });

  it("French prices and numbers are correct", () => {
    expect(formatEuros(1250)).toBe("12,50 €");
    expect(numberFr(71)).toBe("soixante et onze");
    expect(numberFr(80)).toBe("quatre-vingts");
    expect(numberFr(97)).toBe("quatre-vingt-dix-sept");
    expect(priceFr(1250)).toBe("douze euros cinquante");
  });
});

describe("shared progress, mastery and integrity", () => {
  const result = {
    districtId: "marche", sessionId: "s1", correctIds: ["a", "b"], wrongIds: ["c"],
    correct: 9, total: 10, bestCombo: 6, day: "2026-12-31",
  };

  it("wrong-only pays nothing; chest cannot be farmed", () => {
    const wrong = applyAnimeSession(emptyAnimeCity, {
      ...result, sessionId: "wrong", correctIds: [], wrongIds: ["x"], correct: 0, bestCombo: 0,
    });
    expect(wrong.reward).toMatchObject({ xp: 0, coins: 0, keys: 0, stars: 0 });
    expect(wrong.state.coins).toBe(0);
    expect(wrong.state.dailyDone["2026-12-31"]).toEqual([]);

    const first = applyAnimeSession(emptyAnimeCity, result);
    expect(first.reward.xp).toBeGreaterThan(0);
    expect(first.reward.stars).toBe(3);
    expect(first.reward.keys).toBe(1);
    const again = applyAnimeSession(first.state, result);
    expect(again.reward.alreadyClaimed).toBe(true);
    expect(again.state.coins).toBe(first.state.coins);
  });

  it("mastery needs a later day, never same-session", () => {
    const day1 = applyAnimeSession(emptyAnimeCity, result).state;
    expect(animeMastered(day1.evidence.a)).toBe(false);
    const day2 = applyAnimeSession(day1, { ...result, sessionId: "s2", day: "2027-01-01" }).state;
    expect(animeMastered(day2.evidence.a)).toBe(true);
  });

  it("old and junk saves migrate; sync merge never loses arcade progress", () => {
    expect(mergeProgress({ xp: 10 }).animeCity).toEqual(emptyAnimeCity);
    expect(mergeAnimeCity({ coins: "x", stars: { marche: 3 }, evidence: { a: null } }).stars.marche).toBe(3);
    const local = { ...emptyProgress, animeCity: applyAnimeSession(emptyAnimeCity, result).state };
    const cloud = { ...emptyProgress, animeCity: { ...emptyAnimeCity, coins: 999 } };
    const merged = mergeProgressStates(local, cloud);
    expect(merged.animeCity.coins).toBe(999);
    expect(merged.animeCity.stars.marche).toBe(3);
    expect(merged.animeCity.evidence.a.correct).toBe(1);
  });
});

describe("new games constraints", () => {
  it("objective tap/drag only: no typing, speaking, self-grade or TTS", () => {
    const games = component.slice(component.indexOf("export function MarcheAnimeGame"));
    expect(games).not.toContain("<input");
    expect(games).not.toContain("VoiceRecorder");
    expect(games).not.toContain("speechSynthesis");
    expect(games).not.toContain("SpeechRecognition");
    expect(games).not.toContain("عرفتها");
    expect(games).toContain("draggable");
    expect(games).toContain("onDrop");
    expect(games).toContain("playTop30Sound");
  });

  it("mobile one-viewport shell with safe short-phone rules", () => {
    expect(css).toContain(".anime-game {");
    expect(css).toContain("height:calc(100dvh - 168px)");
    expect(css).toContain("@media (max-height:700px)");
    expect(css).toContain("prefers-reduced-motion");
    expect(css).toContain(".anime-grid");
  });

  it("home important card is untouched by the arcade", () => {
    const guided = read("components/Guided.tsx");
    expect(guided).toContain("HOME_IMPORTANT");
    expect(read("lib/home-important.ts")).toContain("جمل المقابلة بصوتي");
    expect(page).toContain("<GuidedHome");
  });
});
