import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { darijaAr, hasArabic } from "../lib/darija-ar";
import { pick, t } from "../lib/i18n";
import { parseLessonLine } from "../components/Grammar";

const ARABIZI_DIGIT = /[a-z][379]\b|[379][a-z]/i;

describe("Darija in Arabic script (presentation layer)", () => {
  it("screenshot sentences render readable Arabic, French stays Latin", () => {
    const possessifs = darijaAr(
      "Mon, ma, mes kay3niw «dyali», walakin kaytbeddlou 3la hsab lkelma li ba3dhom (masculin/féminin/pluriel), machi 3la hsab chkoun nta.",
    );
    expect(possessifs).toContain("Mon, ma, mes");
    expect(possessifs).toContain("كيعنيو");
    expect(possessifs).toContain("ديالي");
    expect(possessifs).toContain("كيتبدلو");
    expect(possessifs).toContain("على حساب الكلمة اللي بعدهم");
    expect(possessifs).toContain("masculin/féminin/pluriel");
    expect(possessifs).not.toMatch(ARABIZI_DIGIT);

    expect(darijaAr("Les 30 verbes li kaytsta3mlou bzaf")).toBe("Les 30 verbes اللي كيستعملو بزاف");
    expect(darijaAr("9ra b sout 3ali")).toContain("قرا");
    expect(darijaAr("9ra b sout 3ali")).toContain("صوت عالي");
    expect(darijaAr("1 due l moraja3a")).toContain("مراجعة");
    expect(darijaAr("Ch7al kat3raf deja?")).toBe("شحال كتعرف ديجا?");
    expect(darijaAr("Kifach katgol hadi b lfrançais?")).toContain("كيفاش كتقول");
    expect(darijaAr("Kifach katgol hadi b lfrançais?")).toContain("الفرنسية");
  });

  it("keeps numbers, level codes and already-Arabic text", () => {
    expect(darijaAr("A1 w B2, 5 verbes f nhar")).toContain("A1");
    expect(darijaAr("A1 w B2, 5 verbes f nhar")).toContain("B2");
    expect(darijaAr("السلام، كيفاش نتا؟")).toBe("السلام، كيفاش نتا؟");
    expect(hasArabic(darijaAr("salam, kifach nta?"))).toBe(true);
  });

  it("pick/t convert only in Darija mode; EN/FR unchanged", () => {
    expect(pick("darija", "Kifach katgol hadi?", "How do you say this?", "Comment on dit ça ?")).toContain("كيفاش");
    expect(pick("english", "Kifach katgol hadi?", "How do you say this?", "Comment on dit ça ?")).toBe("How do you say this?");
    expect(pick("francais", "Kifach katgol hadi?", "How do you say this?", "Comment on dit ça ?")).toBe("Comment on dit ça ?");
    expect(t("darija", "words")).not.toMatch(ARABIZI_DIGIT);
    expect(hasArabic(t("darija", "words"))).toBe(true);
  });
});

describe("grammar lesson reading: step-by-step, 2-column examples", () => {
  it("parses French — Darija / English lines, English hidden in Darija mode", () => {
    const line = parseLessonLine("mon livre, ma voiture, mes amis — ktabi, tonobilti, shabbi / my book, my car, my friends");
    expect(line.fr).toBe("mon livre, ma voiture, mes amis");
    expect(line.darija).toBe("ktabi, tonobilti, shabbi");
    expect(line.english).toBe("my book, my car, my friends");
    expect(darijaAr(line.darija)).not.toMatch(ARABIZI_DIGIT);
    const noEnglish = parseLessonLine("Karim et sa sœur (sœur féminin → sa) — donc son ymken ykoun dyal bent!");
    expect(noEnglish.english).toBe("");
  });

  it("player is stepped with السابق/التالي-style nav and no lesson emoji wall", () => {
    const src = readFileSync("components/Grammar.tsx", "utf8");
    expect(src).toContain("const steps = 1 + lesson.blocks.length");
    expect(src).toContain('"Lli 9bel"');
    expect(src).toContain('"Lli jay"');
    expect(src).toContain("sm:grid-cols-2");
    expect(src).not.toContain("{lesson.emoji}");
    expect(src).not.toContain("▶️");
    expect(src).not.toContain("{g.emoji}");
    expect(src).not.toContain("{l.emoji}");
  });

  it("grammar landing: numbered rows, next highlighted, done check", () => {
    const src = readFileSync("components/Grammar.tsx", "utf8");
    expect(src).toContain("isNext");
    expect(src).toContain('"Bda hna"');
    expect(src).toContain('p?.done ? "✓" : li + 1');
  });
});

describe("verb Top 30 landing: no emoji/cards wall", () => {
  it("modes are rows, plan one line, verb rows expandable, color dots only", () => {
    const src = readFileSync("components/VerbMaster.tsx", "utf8");
    const top30 = src.slice(src.indexOf('tab === "top30"'), src.indexOf('tab === "top30"') + 6000);
    expect(top30).not.toMatch(/🃏|🗣️|⚡|🖨️|📅|🚀|⭐/);
    expect(src).toContain("aria-expanded={open}");
    expect(src).toContain("rounded-full mr-1.5");
    expect(src).not.toContain("learn verbs as 3 sentences");
    expect(src).not.toContain("Learn each as 3 sentences");
  });
});
