import { describe, expect, it } from "vitest";
import {
  decodedWords,
  fallbackDecode,
  graphemeChunks,
  homophoneGroups,
  minimalPairs,
  readingCounts,
  readingPassages,
  readingSounds,
  readingUnits,
  trickyWords,
} from "../data/reading";
import { normalizeFr } from "../lib/evaluate";
import {
  emptyProgress,
  mergeProgress,
  readingDueIds,
  toggleFavoriteReading,
  withReadingResult,
  withReadingText,
  withReadingUnit,
} from "../lib/storage";
import { searchAll } from "../lib/search";

describe("apprendre à lire — sound map", () => {
  it("covers vowels, nasals, semi-vowels, consonants and rules with examples", () => {
    expect(readingCounts.sounds).toBeGreaterThanOrEqual(35);
    expect(readingCounts.spellings).toBeGreaterThanOrEqual(70);
    for (const category of ["voyelles", "nasales", "semi-voyelles", "consonnes", "regles"]) {
      expect(readingSounds.some((s) => s.category === category), category).toBe(true);
    }
    for (const sound of readingSounds) {
      expect(sound.spellings.length >= 2 || sound.singleSpelling, sound.id).toBe(true);
      for (const text of [sound.respelling, sound.mouth, sound.attention]) {
        expect(text.darija.trim(), sound.id).toBeTruthy();
        expect(text.english.trim(), sound.id).toBeTruthy();
        expect(text.francais.trim(), sound.id).toBeTruthy();
      }
      for (const spelling of sound.spellings) {
        expect(spelling.examples.length, `${sound.id}:${spelling.spelling}`).toBeGreaterThanOrEqual(4);
        for (const example of spelling.examples) {
          expect(
            normalizeFr(example).includes(normalizeFr(spelling.spelling)),
            `${sound.id}:${spelling.spelling}:${example}`,
          ).toBe(true);
        }
      }
    }
    const ids = readingSounds.map((s) => s.id);
    for (const id of ["i", "y", "u-ou", "e", "eps", "o", "nasal-an", "nasal-on", "nasal-in", "nasal-un", "wa", "oin", "j", "ui", "sh", "zh", "gn", "f", "k", "s", "z", "g", "rule-c", "rule-g", "rule-final", "rule-h", "rule-ent", "rule-er", "rule-x", "rule-w"]) {
      expect(ids, id).toContain(id);
    }
  });

  it("has homophones, minimal pairs and tricky words with breakdowns", () => {
    expect(homophoneGroups.length).toBeGreaterThanOrEqual(25);
    expect(minimalPairs.length).toBeGreaterThanOrEqual(16);
    expect(trickyWords.length).toBeGreaterThanOrEqual(60);
    for (const group of homophoneGroups) {
      expect(group.forms.length, group.id).toBeGreaterThanOrEqual(2);
      for (const form of group.forms) {
        expect(form.meaning.darija.trim(), group.id).toBeTruthy();
        expect(form.meaning.english.trim(), group.id).toBeTruthy();
        expect(form.meaning.francais.trim(), group.id).toBeTruthy();
      }
    }
    for (const word of trickyWords) {
      expect(word.chunks.join(""), word.word).toBe(word.word);
      expect(word.syllables.join("").replace(/-/g, ""), word.word).toBe(word.word.replace(/-/g, ""));
      expect(word.ipa.trim(), word.word).toBeTruthy();
      expect(word.why.francais.trim(), word.word).toBeTruthy();
      for (const idx of word.silentChunks) expect(word.chunks[idx], word.word).toBeTruthy();
    }
    for (const word of ["est", "plus", "tous", "fils", "ville", "oignon", "femme", "monsieur", "second", "examen", "août", "sept", "dix"]) {
      expect(trickyWords.some((w) => w.word === word), word).toBe(true);
    }
  });
});

describe("apprendre à lire — decoder, units and passages", () => {
  it("has at least 120 decoded words whose chunks rebuild the word", () => {
    expect(decodedWords.length).toBeGreaterThanOrEqual(120);
    expect(new Set(decodedWords.map((w) => w.id)).size).toBe(decodedWords.length);
    for (const word of decodedWords) {
      expect(word.chunks.join(""), word.word).toBe(word.word);
      expect(word.syllables.join("").replace(/-/g, ""), word.word).toBe(word.word.replace(/-/g, ""));
      expect(word.meaning.darija.trim(), word.word).toBeTruthy();
      expect(word.meaning.english.trim(), word.word).toBeTruthy();
      expect(word.meaning.francais.trim(), word.word).toBeTruthy();
      for (const idx of [...word.silentChunks, ...word.nasalChunks]) {
        expect(word.chunks[idx], word.word).toBeTruthy();
      }
    }
    expect(graphemeChunks("château").join("")).toBe("château");
    expect(fallbackDecode("beaucoup").chunks.join("")).toBe("beaucoup");
    expect(fallbackDecode("restaurant").word).toBe("restaurant");
  });

  it("has 12 units with valid mixed exercises", () => {
    expect(readingUnits).toHaveLength(12);
    for (const unit of readingUnits) {
      expect(unit.exercises.length, unit.id).toBeGreaterThanOrEqual(8);
      expect(new Set(unit.exercises.map((e) => e.kind)).size, unit.id).toBeGreaterThanOrEqual(5);
      for (const exercise of unit.exercises) {
        expect(exercise.prompt.darija.trim(), exercise.id).toBeTruthy();
        expect(exercise.prompt.english.trim(), exercise.id).toBeTruthy();
        expect(exercise.prompt.francais.trim(), exercise.id).toBeTruthy();
        if (exercise.kind === "choose-sound" || exercise.kind === "syllable" || exercise.kind === "spelling" || exercise.kind === "homophone") {
          expect(exercise.options, exercise.id).toContain(exercise.answer);
          expect(new Set(exercise.options).size, exercise.id).toBe(exercise.options.length);
        }
        if (exercise.kind === "sort-sound") {
          for (const word of exercise.correctWords) expect(exercise.words, exercise.id).toContain(word);
        }
        if (exercise.kind === "tap-silent") {
          expect(exercise.chunks.join(""), exercise.id).toBe(exercise.word);
          expect(exercise.silentChunks.length, exercise.id).toBeGreaterThan(0);
        }
        if (exercise.kind === "meaning") {
          expect(exercise.options[exercise.answerIndex], exercise.id).toBeTruthy();
        }
        if (exercise.kind === "odd-one") expect(exercise.words, exercise.id).toContain(exercise.answer);
      }
    }
  });

  it("has at least 10 graded read-aloud passages with questions", () => {
    expect(readingPassages.length).toBeGreaterThanOrEqual(10);
    expect(new Set(readingPassages.map((p) => p.level)).size).toBe(3);
    for (const passage of readingPassages) {
      expect(passage.body.trim(), passage.id).toBeTruthy();
      expect(passage.markedBody.trim(), passage.id).toBeTruthy();
      expect(passage.options, passage.id).toContain(passage.answer);
      expect(passage.why.francais.trim(), passage.id).toBeTruthy();
    }
  });
});

describe("apprendre à lire — storage and search", () => {
  it("old saves merge and reading SRS/favorites/units update", () => {
    const merged = mergeProgress({ xp: 12, helpLang: "francais" });
    expect(merged.readingUnits).toEqual({});
    expect(merged.readingProgress).toEqual({});
    expect(merged.favoriteReading).toEqual([]);
    expect(merged.readingTexts).toEqual({});

    const now = 1_700_000_000_000;
    let state = withReadingUnit({ ...emptyProgress }, "u1-lettres", 90);
    expect(state.readingUnits["u1-lettres"].stars).toBe(3);
    state = withReadingText(state, "marche", 100, 42);
    expect(state.readingTexts["marche"].bestWpm).toBe(42);
    state = toggleFavoriteReading(state, "beaucoup");
    expect(state.favoriteReading).toContain("beaucoup");
    state = withReadingResult(state, "beaucoup", false, now);
    expect(state.readingProgress["beaucoup"].dueAt).toBe(now + 10 * 60 * 1000);
    expect(readingDueIds(state, now + 11 * 60 * 1000)).toContain("beaucoup");
  });

  it("global search indexes sounds and tricky words", () => {
    expect(searchAll("oignon", "francais").some((r) => r.target.kind === "extra" && r.target.name === "reading")).toBe(true);
    expect(searchAll("eau", "darija").some((r) => r.target.kind === "extra" && r.target.name === "reading")).toBe(true);
    expect(searchAll("beaucoup", "english").some((r) => r.target.kind === "extra" && r.target.name === "reading")).toBe(true);
  });
});
