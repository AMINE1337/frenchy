import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { mergeProgress } from "../lib/storage";
import { fillSlots } from "../lib/speaking";

/**
 * Privacy fictionalization: the app's characters are the fictional Adam
 * and Lina. The previous real names must never reappear in source,
 * content, tests or docs — assembled dynamically so this file is clean.
 */
const OLD = [["Am", "ine"].join(""), ["Kha", "oula"].join("")];

function* walk(dir: string): Generator<string> {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* walk(p);
    else yield p;
  }
}

describe("privacy — fictional characters only", () => {
  it("no old real name anywhere in app source, content, tests or docs", () => {
    const files = [
      ...walk("app"), ...walk("components"), ...walk("data"),
      ...walk("lib"), ...walk("public"), ...walk("tests"),
      "README.md", "DESIGN-SYSTEM.md", "package.json", "next.config.mjs",
    ];
    const hits: string[] = [];
    for (const f of files) {
      const text = readFileSync(f, "utf8").toLowerCase();
      for (const name of OLD) {
        if (text.includes(name.toLowerCase())) hits.push(`${f}: ${name}`);
      }
    }
    expect(hits).toEqual([]);
  });

  it("speaking profile defaults to the fictional first name", () => {
    expect(fillSlots("Bonjour, je suis {prenom}.", {})).toBe("Bonjour, je suis Adam.");
  });

  it("old saves migrate names to Adam/Lina without losing progress", () => {
    const [oldA, oldK] = OLD;
    const merged = mergeProgress({
      xp: 123,
      scriptProfile: { prenom: oldA, metier: "plongeur", ville: "Paris", experience: "", telephone: "" },
      stories: { [`aventure-${oldK.toLowerCase()}`]: { best: 90, done: true } },
      scrollEpisode: {
        episodeId: `story:aventure-${oldK.toLowerCase()}`,
        cardIndex: 3, cycle: 0, decisions: {}, answers: {}, answered: 0, correct: 0, updatedAt: 1,
      },
      favoriteOral: [`allo-c-est-${oldA.toLowerCase()}`],
      diary: [{ day: "2026-12-20", text: `${oldA} et ${oldK} au marché` }],
    });
    expect(merged.xp).toBe(123);
    expect(merged.scriptProfile.prenom).toBe("Adam");
    expect(merged.stories["aventure-lina"]).toEqual({ best: 90, done: true });
    expect(merged.scrollEpisode?.episodeId).toBe("story:aventure-lina");
    expect(merged.favoriteOral).toEqual(["allo-c-est-adam"]);
    expect(JSON.stringify(merged)).not.toContain(oldA);
    expect(JSON.stringify(merged)).not.toContain(oldK);
  });
});
