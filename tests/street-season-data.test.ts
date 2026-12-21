import { describe, expect, it } from "vitest";
import { streetSeason } from "../data/street-season";

const LATIN = /[A-Za-zÀ-ÖØ-öø-ÿ]/;

describe("street season data", () => {
  it("has 12 long episodes in order", () => {
    expect(streetSeason).toHaveLength(12);
    streetSeason.forEach((episode, i) => {
      expect(episode.number).toBe(i + 1);
      expect(episode.scenes.length).toBeGreaterThanOrEqual(20);
      const lines = episode.scenes.reduce((n, s) => n + s.lines.length, 0);
      expect(lines, episode.id).toBeGreaterThanOrEqual(40);
      expect(episode.keyPhrases.length).toBeGreaterThanOrEqual(5);
      expect(episode.challenge.model.length).toBeGreaterThanOrEqual(3);
      const choices = episode.scenes.filter((s) => s.choice);
      expect(choices.length, episode.id).toBeGreaterThanOrEqual(2);
      for (const scene of choices) {
        expect(scene.choice!.options.length).toBeGreaterThanOrEqual(2);
        for (const option of scene.choice!.options) {
          expect(option.fr.length).toBeGreaterThan(0);
          expect(option.flag.length).toBeGreaterThan(0);
        }
      }
      if (i > 0) expect(episode.callbackDarija).toBeTruthy();
    });
  });

  it("keeps every Darija field pure Arabic script", () => {
    for (const episode of streetSeason) {
      const darija = [
        episode.titleDarija,
        episode.summaryDarija,
        episode.callbackDarija ?? "",
        episode.challenge.promptDarija,
        ...episode.keyPhrases.map((k) => k.meaningDarija),
        ...episode.scenes.flatMap((s) => [
          s.placeDarija,
          s.choice?.promptDarija ?? "",
          ...(s.choice?.options.map((o) => o.resultDarija) ?? []),
          ...s.lines.map((l) => l.noteDarija ?? ""),
        ]),
      ];
      for (const field of darija) {
        expect(field, `${episode.id}: ${field}`).not.toMatch(LATIN);
      }
    }
  });

  it("grows the whole cast across the season with register notes", () => {
    const speakers = new Set(
      streetSeason.flatMap((e) => e.scenes.flatMap((s) => s.lines.map((l) => l.speaker))),
    );
    expect([...speakers].sort()).toEqual(
      ["Adam", "Karim", "Lina", "Mme Leroy", "Nadia", "Sophie", "Yassine"].sort(),
    );
    const notes = streetSeason.flatMap((e) =>
      e.scenes.flatMap((s) => s.lines.filter((l) => l.noteDarija)),
    );
    expect(notes.length).toBeGreaterThanOrEqual(6);
    const flags = streetSeason.flatMap((e) =>
      e.scenes.flatMap((s) => s.choice?.options.map((o) => o.flag) ?? []),
    );
    expect(new Set(flags).size).toBe(flags.length);
  });
});
