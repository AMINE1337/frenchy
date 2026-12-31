import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { adjectiveGroups, adjectives, comparativeItems } from "../data/adjectives";
import { applyAnimeSession, emptyAnimeCity } from "../lib/anime-city";
import { darijaAr, hasArabic } from "../lib/darija-ar";
import {
  ATELIER_DISTRICT_ID, ATELIER_LEVELS, ATELIER_STORAGE_KEY,
  agreementOptions, atelierMissions, atelierPool, atelierSpecialEarned,
  atelierStars, atelierTotalStars, buildAtelierRetry, buildAtelierSession,
  comparativeEligible, completedAtelierMissions, emptyAtelierProfile,
  exampleForm, formFor, isAtelierLevelUnlocked, mergeAtelierProfile,
  placementEligible,
} from "../lib/game-atelier";
import { seededRng } from "../lib/anime-city";

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const component = read("components/GameAtelier.tsx");
const lib = read("lib/game-atelier.ts");

describe("Atelier Style level path", () => {
  it("is 6 group levels plus a mixed boss, covering every adjective group once", () => {
    expect(ATELIER_LEVELS).toHaveLength(7);
    expect(ATELIER_LEVELS.filter((l) => !l.boss)).toHaveLength(6);
    expect(ATELIER_LEVELS[6].boss).toBe(true);
    expect(ATELIER_LEVELS.map((l) => l.step)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    const taught = ATELIER_LEVELS.filter((l) => !l.boss).flatMap((l) => l.groups);
    expect([...taught].sort()).toEqual(adjectiveGroups.map((g) => g.id).sort());
    expect(new Set(taught).size).toBe(taught.length);
    expect(ATELIER_LEVELS[6].groups).toEqual(adjectiveGroups.map((g) => g.id));
    expect(ATELIER_LEVELS[6].rounds).toBeGreaterThan(ATELIER_LEVELS[0].rounds);
    // every adjective is reachable before the boss
    const reachable = new Set(ATELIER_LEVELS.filter((l) => !l.boss).flatMap((l) => atelierPool(l).map((a) => a.id)));
    expect(reachable.size).toBe(adjectives.length);
    for (const level of ATELIER_LEVELS) {
      expect(hasArabic(level.titleDarija), level.id).toBe(true);
      expect(hasArabic(level.objectiveDarija), level.id).toBe(true);
      expect(level.titleEn.length).toBeGreaterThan(2);
      expect(atelierMissions(level)).toHaveLength(3);
    }
  });

  it("unlocks by stars, persists under its own key and sanitises junk saves", () => {
    expect(ATELIER_DISTRICT_ID).toBe("atelier");
    expect(ATELIER_STORAGE_KEY).toBe("frenchy-game-atelier-v1");
    expect(isAtelierLevelUnlocked(emptyAtelierProfile, ATELIER_LEVELS[0].id)).toBe(true);
    expect(isAtelierLevelUnlocked(emptyAtelierProfile, ATELIER_LEVELS[1].id)).toBe(false);
    expect(isAtelierLevelUnlocked(emptyAtelierProfile, "defile")).toBe(false);
    const progressed = mergeAtelierProfile({
      stars: { silhouette: 2, palette: 1, bogus: 3, defile: 99 },
      best: { silhouette: 7 }, plays: { silhouette: 3 },
      missionsDone: ["silhouette:pass", "silhouette:pass", 42],
      lastLevel: "palette",
    });
    expect(progressed.stars).toEqual({ silhouette: 2, palette: 1, defile: 3 });
    expect(progressed.missionsDone).toEqual(["silhouette:pass"]);
    expect(isAtelierLevelUnlocked(progressed, "personnalite")).toBe(true);
    expect(atelierTotalStars(progressed)).toBe(6);
    expect(mergeAtelierProfile("junk")).toEqual(emptyAtelierProfile);
    expect(mergeAtelierProfile({ stars: "x", lastLevel: "nope" }).lastLevel).toBe(ATELIER_LEVELS[0].id);
  });

  it("stars, missions and combo specials are objective", () => {
    expect(atelierStars(0, 8)).toBe(0);
    expect(atelierStars(4, 8)).toBe(1);
    expect(atelierStars(6, 8)).toBe(2);
    expect(atelierStars(8, 8)).toBe(3);
    expect(atelierSpecialEarned(2, 3)).toBe("mirror");
    expect(atelierSpecialEarned(4, 5)).toBe("sparkle");
    expect(atelierSpecialEarned(3, 4)).toBeNull();
    const boss = ATELIER_LEVELS[6];
    expect(completedAtelierMissions(boss, { correct: 12, total: 12, wrong: 0, bestCombo: 6, specialsUsed: 1 }))
      .toEqual(expect.arrayContaining(["defile:pass", "defile:combo"]));
    expect(completedAtelierMissions(boss, { correct: 0, total: 12, wrong: 12, bestCombo: 0, specialsUsed: 0 }))
      .toEqual([]);
  });
});

describe("Atelier Style sessions", () => {
  it("every level: seeded, no repeats, 4 unique options or build tiles, correct present", () => {
    for (const level of ATELIER_LEVELS) {
      for (const seed of [1, 2, 3, 5, 7, 11, 17, 23, 42, 64, 99, 128, 777, 12345]) {
        const rounds = buildAtelierSession(level.id, { seed });
        expect(rounds, `${level.id}/${seed}`).toHaveLength(level.rounds);
        expect(new Set(rounds.map((r) => r.adjectiveId)).size).toBe(rounds.length);
        expect(new Set(rounds.map((r) => r.id)).size).toBe(rounds.length);
        for (const r of rounds) {
          expect(r.levelId).toBe(level.id);
          expect(r.itemId.startsWith("atelier:")).toBe(true);
          expect(r.customer.length).toBeGreaterThan(1);
          expect(r.promptFr.length).toBeGreaterThan(3);
          expect(hasArabic(r.meaningDarija), r.id).toBe(true);
          expect(r.meaningEn.length).toBeGreaterThan(1);
          expect(r.visual.color).toMatch(/^#/);
          expect(r.visual.labelFr.length).toBeGreaterThan(2);
          if (r.kind === "build") {
            expect(r.options).toEqual([]);
            expect([...r.tiles].sort()).toEqual(r.correct.split(" ").sort());
            expect(r.tiles.join(" ")).not.toBe(r.correct);
          } else {
            expect(r.options, r.id).toHaveLength(4);
            expect(new Set(r.options).size, r.id).toBe(4);
            expect(r.options).toContain(r.correct);
          }
        }
        const again = buildAtelierSession(level.id, { seed });
        expect(again.map((r) => r.id)).toEqual(rounds.map((r) => r.id));
      }
    }
  });

  it("mixes request, agreement, placement and build; comparatives arrive, boss is mixed", () => {
    const kindsOf = (id: string) => new Set(buildAtelierSession(id, { seed: 42 }).map((r) => r.kind));
    expect(kindsOf("silhouette")).toEqual(new Set(["request", "agreement", "placement", "build"]));
    expect(kindsOf("personnalite").has("comparative")).toBe(true);
    expect(kindsOf("travail").has("comparative")).toBe(true);
    const boss = buildAtelierSession("defile", { seed: 42 });
    expect(new Set(boss.map((r) => r.kind))).toEqual(
      new Set(["request", "agreement", "placement", "build", "comparative", "irregular"]),
    );
    expect(boss.filter((r) => r.kind === "irregular")).toHaveLength(2);
    for (const r of boss.filter((x) => x.kind === "irregular")) {
      const item = comparativeItems.find((c) => `atelier:${c.id}` === r.itemId);
      expect(item, r.id).toBeTruthy();
      expect(r.correct).toBe(item?.answer);
    }
    // boss really mixes groups
    const groups = new Set(boss.map((r) => adjectives.find((a) => a.id === r.adjectiveId)?.group));
    expect(groups.size).toBeGreaterThanOrEqual(4);
  });

  it("agreement near misses are masc/fem/plural forms of the same adjective", () => {
    const grand = adjectives.find((a) => a.id === "grand")!;
    expect(exampleForm(grand)).toBe("grande");
    expect(formFor(grand, "m", false, "maison")).toBe("grand");
    expect(formFor(grand, "f", true)).toBe("grandes");
    const beau = adjectives.find((a) => a.id === "beau")!;
    expect(formFor(beau, "m", false, "appartement")).toBe("bel");
    expect(formFor(beau, "m", false, "chien")).toBe("beau");
    const opts = agreementOptions(grand, "grande", seededRng(3));
    expect(opts).toHaveLength(4);
    expect(new Set(opts)).toEqual(new Set(["grand", "grande", "grands", "grandes"]));
    // invariable adjectives still get three plausible wrong forms
    for (const id of ["rouge", "orange", "marron", "sympa", "jeune"]) {
      const adj = adjectives.find((a) => a.id === id)!;
      const options = agreementOptions(adj, exampleForm(adj), seededRng(5));
      expect(options, id).toHaveLength(4);
      expect(new Set(options).size, id).toBe(4);
      expect(options).toContain(exampleForm(adj));
    }
    // in sessions, agreement options never offer another adjective's meaning
    for (const seed of [2, 8, 21]) {
      for (const r of buildAtelierSession("palette", { seed }).filter((x) => x.kind === "agreement")) {
        const adj = adjectives.find((a) => a.id === r.adjectiveId)!;
        expect(r.correct).toBe(exampleForm(adj));
        expect(r.promptFr).toContain("___");
        expect(r.phraseFr).toBe(adj.example);
      }
    }
  });

  it("placement only where placement is unambiguous, with the swapped phrase as a trap", () => {
    for (const level of ATELIER_LEVELS) {
      for (const seed of [3, 17, 64]) {
        for (const r of buildAtelierSession(level.id, { seed }).filter((x) => x.kind === "placement")) {
          const adj = adjectives.find((a) => a.id === r.adjectiveId)!;
          expect(placementEligible(adj), adj.id).toBe(true);
          expect(adj.placement).not.toBe("les-deux");
          expect(r.correct).toBe(adj.example);
          // a wrong-placement version of the same words is among the traps
          const traps = r.options.filter((o) => o !== r.correct);
          expect(traps.some((o) => [...o.split(" ")].sort().join(" ") === [...r.correct.split(" ")].sort().join(" ")), r.id).toBe(true);
        }
        for (const r of buildAtelierSession(level.id, { seed }).filter((x) => x.kind === "build")) {
          const adj = adjectives.find((a) => a.id === r.adjectiveId)!;
          expect(adj.placement, adj.id).not.toBe("les-deux");
        }
      }
    }
  });

  it("comparatives never teach plus bon / plus meilleur and agree with the noun", () => {
    for (const level of ATELIER_LEVELS) {
      for (const seed of [4, 11, 30, 77]) {
        for (const r of buildAtelierSession(level.id, { seed })) {
          // authored irregular rounds may offer "plus bon" as a trap option,
          // but it must never be the correct answer or the taught phrase
          for (const taught of [r.correct, r.phraseFr]) {
            expect(taught).not.toContain("plus bon");
            expect(taught).not.toContain("plus meilleur");
            expect(taught).not.toContain("plus pire");
            expect(taught).not.toContain("plus mauvais");
          }
          if (r.kind === "comparative") {
            for (const option of r.options) expect(option).not.toContain("plus bon");
          }
          if (r.kind === "comparative") {
            const adj = adjectives.find((a) => a.id === r.adjectiveId)!;
            expect(comparativeEligible(adj), adj.id).toBe(true);
            expect(r.correct).toMatch(/^(plus|moins|aussi|le plus|la plus|les plus) /);
            // degree traps: same form, wrong degree word
            expect(r.options.some((o) => o !== r.correct && /(plus|moins|aussi)/.test(o))).toBe(true);
            // superlative placement: "la plus belle ville" vs "la robe la plus rouge"
            if (r.promptFr.includes("🏆")) {
              const noun = adj.nounExample.noun;
              if (adj.placement === "avant") {
                expect(r.promptFr).toContain(`___ ${noun}`);
                expect(r.phraseFr).toContain(`${r.correct} ${noun}`);
              } else {
                expect(r.promptFr).toContain(`${noun} ___`);
                expect(r.phraseFr).toContain(`${noun} ${r.correct}`);
              }
            }
          }
        }
      }
    }
  });

  it("wrong answers return as a fresh item, never the same adjective or prompt", () => {
    const session = buildAtelierSession("silhouette", { seed: 42 });
    const used = session.map((r) => r.adjectiveId);
    const retry = buildAtelierRetry("silhouette", used, 4242);
    expect(retry).toBeTruthy();
    expect(used).not.toContain(retry!.adjectiveId);
    expect(session.map((r) => r.promptFr)).not.toContain(retry!.promptFr);
    expect(retry!.kind).not.toBe("irregular");
    // excluding the whole pool yields no retry instead of a repeat
    const all = atelierPool(ATELIER_LEVELS[0]).map((a) => a.id);
    expect(buildAtelierRetry("silhouette", all, 1)).toBeNull();
  });

  it("visual transformation data follows the adjective (colour, size, slot)", () => {
    const rounds = ATELIER_LEVELS.flatMap((l) => [1, 2, 3].flatMap((seed) => buildAtelierSession(l.id, { seed })));
    const byId = new Map(rounds.map((r) => [r.adjectiveId, r]));
    if (byId.has("rouge")) expect(byId.get("rouge")!.visual.color).toBe("#e63946");
    if (byId.has("grand")) expect(byId.get("grand")!.visual.scale).toBeGreaterThan(1);
    if (byId.has("petit")) expect(byId.get("petit")!.visual.scale).toBeLessThan(1);
    for (const r of rounds) {
      expect(r.visual.scale).toBeGreaterThan(0.7);
      expect(r.visual.scale).toBeLessThan(1.3);
      expect(["dress", "top", "pants", "hat", "accessory", "person", "item"]).toContain(r.visual.slot);
    }
  });

  it("Darija meanings are Arabic script at display time, English stays small and separate", () => {
    for (const adj of adjectives.slice(0, 30)) {
      expect(hasArabic(darijaAr(adj.darija)), adj.id).toBe(true);
    }
    const round = buildAtelierSession("silhouette", { seed: 9 })[0];
    expect(hasArabic(round.meaningDarija)).toBe(true);
    expect(round.meaningDarija).not.toMatch(/[A-Za-z]{3,}/);
  });
});

describe("Atelier Style rewards and constraints", () => {
  it("chest result uses district atelier; wrong-only pays nothing and cannot farm", () => {
    const wrong = applyAnimeSession(emptyAnimeCity, {
      districtId: ATELIER_DISTRICT_ID, sessionId: "atelier:wrong", correctIds: [],
      wrongIds: ["atelier:grand"], correct: 0, total: 8, bestCombo: 0, day: "2026-12-31",
    });
    expect(wrong.reward).toMatchObject({ xp: 0, coins: 0, keys: 0, stars: 0 });
    const good = applyAnimeSession(emptyAnimeCity, {
      districtId: ATELIER_DISTRICT_ID, sessionId: "atelier:good",
      correctIds: ["atelier:grand", "atelier:rouge"], wrongIds: [],
      correct: 8, total: 8, bestCombo: 8, day: "2026-12-31",
    });
    expect(good.reward.stars).toBe(3);
    expect(good.state.stars.atelier).toBe(3);
    expect(applyAnimeSession(good.state, {
      districtId: ATELIER_DISTRICT_ID, sessionId: "atelier:good",
      correctIds: [], wrongIds: [], correct: 8, total: 8, bestCombo: 8, day: "2026-12-31",
    }).reward.alreadyClaimed).toBe(true);
  });

  it("component: exact props, sound, specials, chest, path and boss are wired", () => {
    expect(component).toContain("export function GameAtelier({ lang, today, onExit, onNext, onClaim }");
    expect(component).toContain("districtId: ATELIER_DISTRICT_ID");
    expect(component).toContain("playTop30Sound");
    expect(component).toContain("darijaAr");
    expect(component).toContain("ATELIER_STORAGE_KEY");
    expect(component).toContain("buildAtelierRetry");
    expect(component).toContain("🪞");
    expect(component).toContain("✨");
    expect(component).toContain("🎁");
    expect(component).toContain("👑");
    expect(lib).toContain("seededRng");
    expect(lib).toContain("shuffleSeeded");
    expect(lib).toContain("hashSeed");
    expect(lib).toContain('from "../data/adjectives"');
  });

  it("objective tap/build only: no typing, speaking, self-grade or synthetic voice", () => {
    for (const banned of [
      "<input", "<textarea", "VoiceRecorder", "speechSynthesis",
      "SpeechRecognition", "getUserMedia", "عرفتها", "كنعرفها",
    ]) {
      expect(component, banned).not.toContain(banned);
      expect(lib, banned).not.toContain(banned);
    }
    expect(component).toContain("answer(option)");
    expect(component).toContain("answer(builtPhrase)");
  });

  it("mobile one viewport with inline animation and reduced-motion support", () => {
    expect(component).toContain("calc(100dvh - 150px)");
    expect(component).toContain("overflow-hidden");
    expect(component).toContain("max-w-xl");
    expect(component).toContain("@keyframes");
    expect(component).toContain("prefers-reduced-motion");
    expect(component).toContain("grid-cols-2");
    // no shared stylesheet dependency for this game
    expect(component).not.toContain("anime-game");
    expect(component).not.toContain("globals.css");
  });
});
