import { describe, expect, it } from "vitest";
import {
  streetDeepCounts,
  streetDeepEntries,
  type StreetDeepCategoryId,
} from "../data/street-deep";

const LATIN = /[A-Za-zÀ-ÖØ-öø-ÿ]/;
// French/English loanwords that must not appear inside pure-Darija fields.
const LOANWORDS = [
  "فيلم", "تلفون", "كوزينة", "طوموبيل", "ميساج", "انترنت", "كاميرا",
  "ستايل", "ويكاند", "ماتش", "الشيف", "كارتة", "باسبور", "فيزا",
  "أوطيل", "الطابلة", "الشومبرة", "صباط", "البالكون", "أوكاي",
];
const CATEGORIES: StreetDeepCategoryId[] = [
  "reactions", "contractions", "friends", "street-transport", "shops-money",
  "work", "phone-messages", "slang-verlan", "arabic-youth", "conflict",
  "opinion-humour",
];

describe("street-deep data", () => {
  it("has 200+ entries, 80+ B1, and honestly labelled B2 challenge", () => {
    const counts = streetDeepCounts();
    expect(counts.total).toBeGreaterThanOrEqual(200);
    expect(counts.byLevel.B1).toBeGreaterThanOrEqual(80);
    expect(counts.byLevel.B2).toBeGreaterThanOrEqual(10);
    for (const e of streetDeepEntries) {
      expect(e.challenge, e.id).toBe(e.level === "B2");
    }
    // every category is populated, every register and era is represented
    for (const cat of CATEGORIES) {
      expect(counts.byCategory[cat], cat).toBeGreaterThanOrEqual(15);
    }
    expect(counts.byRegister.safe).toBeGreaterThan(0);
    expect(counts.byRegister.street).toBeGreaterThan(0);
    expect(counts.byRegister.understand).toBeGreaterThan(0);
    expect(counts.byEra.current).toBeGreaterThan(0);
    expect(counts.byEra.dated).toBeGreaterThan(0);
    expect(counts.byEra.new).toBeGreaterThan(0);
    const sum = (r: Record<string, number>) =>
      Object.values(r).reduce((a, b) => a + b, 0);
    expect(sum(counts.byLevel)).toBe(counts.total);
    expect(sum(counts.byCategory)).toBe(counts.total);
    expect(sum(counts.byRegister)).toBe(counts.total);
    expect(sum(counts.byEra)).toBe(counts.total);
  });

  it("every entry is complete, with unique ids and street forms", () => {
    const ids = new Set<string>();
    const forms = new Set<string>();
    for (const e of streetDeepEntries) {
      expect(ids.has(e.id), e.id).toBe(false);
      ids.add(e.id);
      const form = e.street.trim().toLowerCase();
      expect(forms.has(form), e.street).toBe(false);
      forms.add(form);
      expect(CATEGORIES).toContain(e.category);
      expect(["A1", "A2", "B1", "B2"]).toContain(e.level);
      expect(["safe", "street", "understand"]).toContain(e.register);
      expect(["current", "dated", "new"]).toContain(e.era);
      for (const field of [
        e.safe, e.street, e.meaningDarija, e.meaningEn, e.originDarija,
        e.whoDarija, e.whenDarija, e.mistakeDarija,
        e.examples.friend, e.examples.work, e.examples.street,
      ]) {
        // >= 3: written abbreviations like "dsl" / "tkt" are 3 chars
        expect(field.trim().length, e.id).toBeGreaterThanOrEqual(3);
      }
      // the three context examples are genuinely different sentences
      expect(new Set(Object.values(e.examples)).size, e.id).toBe(3);
    }
  });

  it("Darija fields are pure Arabic script: no Latin, no loanwords", () => {
    for (const e of streetDeepEntries) {
      for (const field of [
        e.meaningDarija, e.originDarija, e.whoDarija, e.whenDarija,
        e.mistakeDarija,
      ]) {
        expect(LATIN.test(field), `${e.id}: ${field}`).toBe(false);
        for (const loan of LOANWORDS) {
          expect(field.includes(loan), `${e.id}: ${loan}`).toBe(false);
        }
      }
    }
  });

  it("insults and sensitive words are understand-only", () => {
    const harsh = ["con", "bouffon", "mytho", "dégage", "cassos", "maboul",
      "meuf", "rebeu", "renoi", "babtou", "céfran", "vénère", "pécho"];
    for (const e of streetDeepEntries) {
      const form = e.street.trim().toLowerCase();
      if (harsh.includes(form)) {
        expect(e.register, e.street).toBe("understand");
      }
    }
  });
});
