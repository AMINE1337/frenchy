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
    expect(possessifs).toContain("مذكر/مؤنث/جمع");
    expect(possessifs).not.toContain("masculin");
    expect(possessifs).not.toMatch(ARABIZI_DIGIT);

    expect(darijaAr("Les 30 verbes li kaytsta3mlou bzaf")).toBe("30 أفعال اللي كيستعملو بزاف");
    expect(darijaAr("9ra b sout 3ali")).toContain("قرا");
    expect(darijaAr("9ra b sout 3ali")).toContain("صوت عالي");
    expect(darijaAr("1 due l moraja3a")).toContain("مراجعة");
    expect(darijaAr("Ch7al kat3raf deja?")).toBe("شحال كتعرف ديجا?");
    expect(darijaAr("Kifach katgol hadi b lfrançais?")).toContain("كيفاش كتقول");
    expect(darijaAr("Kifach katgol hadi b lfrançais?")).toContain("الفرنسية");
  });

  it("keeps numbers, level codes and already-Arabic text", () => {
    expect(darijaAr("A1 w B2, 5 verbes f nhar")).toContain("A1");
    expect(darijaAr("A1 w B2, 5 verbes f nhar")).toContain("5 أفعال");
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

describe("Darija purity: no French words inside Darija explanations", () => {
  const FRENCH_EXPLANATION = /\b(entretien|recruteur|responsable|mission|agence|niveau|métier|disponible|expérience|nettoyage|poste|plongeur|intérim|verbe|verbes|adjectif|pronom|article|phrase|phrases|oral|grammaire|conjugaison|masculin|féminin|pluriel|présent|imparfait|futur|voyelle|consonne|liaison|question|réponse|exercice|leçon|histoire|conversation|français|téléphone|ville|semaine|travail|restaurant|hôtel|cuisine|équipe|manager|planning|collègue|salaire|horaires|transport|message|sujet|guide|flash|due|révision)\b/i;

  it("job/UI/grammar loanwords become pure Darija", () => {
    const samples = [
      "Recruteur ghadi ysawlek 3la l'expérience dyalek f entretien.",
      "Sift CV dyalek l agence, w responsable ghadi ychoufou.",
      "Smitak, métier, ville, expérience w téléphone kaydkhlou automatiquement f jawabatek.",
      "Niveau A1 9rib kamel: rakkez 3la passé composé, imparfait w mohadatat.",
      "Chnou howa féminin w pluriel dyalha?",
      "Doros dyal oral w l'écrit",
      "Bla sout: guide maktoub b les sons, les liaisons w les lettres muettes.",
      "9alleb: kelma, phrase, leçon, histoire…",
      "12 verbes: due w da3fin lwel",
      "Khassek VOUS (adab), machi tu.",
      "Nta deja kat3raf français! Hado kalimat katgolhom kol nhar b darija.",
      "5 f nhar × 6 iyam + kol les verbes (131)",
    ];
    for (const s of samples) {
      expect(darijaAr(s), s).not.toMatch(FRENCH_EXPLANATION);
    }
    expect(darijaAr(samples[0])).toContain("مسؤول التوظيف");
    expect(darijaAr(samples[0])).toContain("مقابلة الخدمة");
    expect(darijaAr(samples[1])).toContain("السيرة الذاتية");
    expect(darijaAr(samples[3])).toContain("الماضي المركب");
    expect(darijaAr(samples[6])).toContain("الحروف الصامتة");
  });

  it("French being taught stays French: quotes, examples, headwords", () => {
    expect(darijaAr("Gol lih: «À quelle adresse ?»")).toContain("«À quelle adresse ?»");
    expect(darijaAr("Est-ce que je peux passer pour un entretien cette semaine ?"))
      .toBe("Est-ce que je peux passer pour un entretien cette semaine ?");
    expect(darijaAr("Vous avez de l'expérience ? — wach 3andek tajriba?"))
      .toContain("Vous avez de l'expérience ?");
    expect(darijaAr("Hier, j'ai fini à minuit. — lbareh salit m3a nos lil"))
      .toContain("Hier, j'ai fini à minuit.");
    expect(darijaAr("Mon, ma, mes kay3niw «dyali»")).toContain("Mon, ma, mes");
    expect(darijaAr("merci + bonne journée + au revoir : formule dyal politesse kamla"))
      .toContain("bonne journée + au revoir");
  });

  it("authored Arabic Darija strings carry no French explanation words", () => {
    const entretien = readFileSync("data/entretien.ts", "utf8");
    for (const line of entretien.split("\n")) {
      if (!/[؀-ۿ]/.test(line)) continue;
      for (const m of line.matchAll(/"([^"]*)"/g)) {
        if (!/[؀-ۿ]/.test(m[1])) continue;
        const noSlots = m[1].replace(/\{\w+\}/g, "");
        expect(noSlots, line.trim()).not.toMatch(FRENCH_EXPLANATION);
        expect(noSlots, line.trim()).not.toMatch(/\bCV\b/);
      }
    }
  });
});
