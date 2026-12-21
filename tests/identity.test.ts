import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import {
  firstNameOf, identityFromState, nameFromEmail, nameInitial,
  personalize, personalizeText, resolveIdentity, setPersonalName,
} from "../lib/identity";
import { pick } from "../lib/i18n";
import { darijaAr } from "../lib/darija-ar";
import { companionGreeting, missionForDay, tri } from "../lib/soul";
import { emptyProgress, mergeProgress } from "../lib/storage";
import { mergeProgressStates } from "../lib/sync-merge";
import { fillSlots } from "../lib/speaking";
import { slotValues } from "../lib/entretien";
import { oralLessons } from "../data/lessons-expand";
import { oralSections } from "../data/oral";

afterEach(() => setPersonalName(null));

describe("identity — signed-in name replaces the fictional protagonist", () => {
  it("resolves custom > account > email > script > Adam default", () => {
    expect(resolveIdentity({})).toEqual({ name: "Adam", source: "default", isPersonal: false });
    expect(resolveIdentity({ scriptPrenom: "Yassine" }).name).toBe("Yassine");
    expect(resolveIdentity({ scriptPrenom: "Adam" }).isPersonal).toBe(false);
    expect(resolveIdentity({ accountEmail: "yassine.benali99@example.com" }))
      .toEqual({ name: "Yassine", source: "email", isPersonal: true });
    expect(resolveIdentity({ accountName: "Yassine Benali", accountEmail: "x@example.com" }).name)
      .toBe("Yassine");
    // «الاسم ديالي» wins over the account name, Arabic kept as-is
    expect(resolveIdentity({ customName: "ياسين", accountName: "Yassine Benali" }))
      .toEqual({ name: "ياسين", source: "custom", isPersonal: true });
    expect(firstNameOf("  Sara   Amrani ")).toBe("Sara");
    expect(nameFromEmail("sara_amrani@example.com")).toBe("Sara");
    expect(nameFromEmail("99@example.com")).toBe("");
    expect(nameInitial("yassine")).toBe("Y");
    expect(nameInitial("ياسين")).toBe("ي");
  });

  it("identityFromState prefers live cloud user, falls back to stored account", () => {
    const state = { customName: "", accountName: "Sara Amrani", accountEmail: "", scriptProfile: { prenom: "" } };
    expect(identityFromState(state).name).toBe("Sara");
    expect(identityFromState(state, { name: "Yassine Benali", email: null }).name).toBe("Yassine");
    expect(identityFromState({ ...state, customName: "سارة" }, { name: "Yassine" }).name).toBe("سارة");
  });

  it("personalizeText replaces Adam/آدم only, other characters stay", () => {
    expect(personalizeText("Adam et Lina, d'Adam à Paris. Adam's day.", "Yassine"))
      .toBe("Yassine et Lina, d'Yassine à Paris. Yassine's day.");
    expect(personalizeText("آدم مع لينا في باريس", "ياسين")).toBe("ياسين مع لينا في باريس");
    expect(personalizeText("Adam et Lina", "Adam")).toBe("Adam et Lina");
    expect(personalizeText("Adam et Lina", null)).toBe("Adam et Lina");
    // lowercase ids/slugs untouched
    expect(personalizeText("story:adam-paris", "Yassine")).toBe("story:adam-paris");
  });

  it("presentation choke points personalize once the name is set", () => {
    expect(pick("english", "x", "Adam in Paris", "Adam à Paris")).toBe("Adam in Paris");
    setPersonalName("Yassine");
    expect(pick("english", "x", "Adam in Paris", "Adam à Paris")).toBe("Yassine in Paris");
    expect(pick("francais", "x", "Adam in Paris", "Adam à Paris")).toBe("Yassine à Paris");
    expect(pick("darija", "Adam f Paris m3a Lina", "x")).toContain("Yassine");
    expect(pick("darija", "Adam f Paris m3a Lina", "x")).not.toContain("Adam");
    expect(darijaAr("Adam kaychreb 9ahwa")).toContain("Yassine");
    expect(tri("english", { darija: "آدم", english: "Adam", francais: "Adam" })).toBe("Yassine");
    expect(personalize("Bonjour, je m'appelle Adam.")).toBe("Bonjour, je m'appelle Yassine.");
    setPersonalName(null);
    expect(personalize("Adam")).toBe("Adam");
  });

  it("scripts/entretien {prenom} default to the signed-in name", () => {
    expect(fillSlots("Bonjour, je suis {prenom}.", {})).toBe("Bonjour, je suis Adam.");
    setPersonalName("Yassine");
    expect(fillSlots("Bonjour, je suis {prenom}.", {})).toBe("Bonjour, je suis Yassine.");
    expect(fillSlots("Bonjour, je suis {prenom}.", { prenom: "Sara" })).toBe("Bonjour, je suis Sara.");
    expect(slotValues(undefined, { visaStatus: "", disponibilites: "" }).prenom).toBe("Yassine");
  });

  it("home greeting addresses the user by name; Nounou is not the identity", () => {
    const s = { ...emptyProgress };
    const named = companionGreeting(s, "2026-12-21", 15, 0, "x", "ياسين");
    expect(named.line.darija).toContain("سلام ياسين");
    const morning = companionGreeting(s, "2026-12-21", 9, 0, "x", "Yassine");
    expect(morning.line.darija).toContain("صباح الخير Yassine");
    expect(morning.line.english).toContain("Good morning Yassine");
    const anon = companionGreeting(s, "2026-12-21", 15, 0, "x");
    expect(anon.line.darija).toContain("سلام!");
    expect(anon.line.darija).not.toContain("Adam");
    // presenter mission personalizes through the presentation layer
    setPersonalName("Yassine");
    const presenter = missionForDay("2026-12-21");
    expect(personalize(presenter.phrase)).not.toContain("Adam");
  });

  it("identity fields persist junk-safe and are never fictionalized away", () => {
    const own = ["Ya", "ssine"].join("");
    const merged = mergeProgress({
      customName: " ياسين ", accountName: `${own} Benali`, accountEmail: "y@example.com",
    });
    expect(merged.customName).toBe("ياسين");
    expect(merged.accountName).toBe(`${own} Benali`);
    expect(merged.accountEmail).toBe("y@example.com");
    const junk = mergeProgress({ customName: 42, accountName: null, accountEmail: ["x"] });
    expect(junk.customName).toBe("");
    expect(junk.accountName).toBe("");
    expect(junk.accountEmail).toBe("");
    // cloud merge: local custom wins, blanks fill from cloud
    const local = { ...emptyProgress, customName: "", accountName: "", accountEmail: "" };
    const cloud = { ...emptyProgress, customName: "ياسين", accountName: `${own} B`, accountEmail: "y@example.com" };
    const out = mergeProgressStates(local, cloud);
    expect(out.customName).toBe("ياسين");
    expect(out.accountName).toBe(`${own} B`);
    const out2 = mergeProgressStates({ ...local, customName: "سارة" }, cloud);
    expect(out2.customName).toBe("سارة");
  });

  it("home/header/account UI is name-based (source check)", () => {
    const guided = readFileSync("components/Guided.tsx", "utf8");
    expect(guided).toContain("identityFromState(state)");
    expect(guided).toContain("nameInitial(identity.name)");
    expect(guided).toContain("سلام ${identity.name}");
    const page = readFileSync("app/page.tsx", "utf8");
    expect(page).toContain("setPersonalName(identity.isPersonal ? identity.name : null)");
    expect(page).toContain("nameInitial(identity.name)");
    const account = readFileSync("components/Account.tsx", "utf8");
    expect(account).toContain("الاسم ديالي");
  });
});

describe("oral landing — pure Darija titles/descriptions", () => {
  const FRENCH_TOPIC = /\b(Contractions|Réactions|Argot|Verlan|Expressions|Connecteurs|Quantité|intensité|Accord|désaccord|oral|les Français|les natifs|patron|jamais)\b/;

  it("every oral lesson title/goal is pure Darija, French only quoted", () => {
    for (const lesson of oralLessons) {
      for (const text of [lesson.titleDarija, lesson.goalDarija]) {
        const rendered = pick("darija", text, lesson.titleEn);
        // strip quoted French examples being taught
        const unquoted = rendered.replace(/«[^»]+»/g, "");
        expect(unquoted, `${lesson.id}: ${rendered}`).not.toMatch(FRENCH_TOPIC);
        expect(unquoted, `${lesson.id}: ${rendered}`).not.toMatch(/[A-Za-zÀ-ÿ]{3,}/);
      }
    }
    const titles = oralLessons.map((l) => pick("darija", l.titleDarija, l.titleEn));
    expect(titles[0]).toContain("الاختصارات");
    expect(titles.join(" ")).toContain("ردود الفعل");
    expect(titles.join(" ")).toContain("كلمات الشارع المهذبة");
    expect(titles.join(" ")).toContain("قلب الكلمات");
    expect(titles.join(" ")).toContain("روابط الهضرة");
    expect(titles.join(" ")).toContain("الكمية والقوة");
    // last row (screenshot garble) reads cleanly, time topic in Darija
    expect(titles[titles.length - 1]).toContain("الوقت في الهضرة");
    expect(titles[titles.length - 1]).not.toContain("oral");
  });

  it("oral section labels are pure Darija in Darija mode", () => {
    for (const section of oralSections) {
      const rendered = pick("darija", section.darija, section.english);
      expect(rendered, section.id).not.toMatch(FRENCH_TOPIC);
      expect(rendered, section.id).not.toMatch(/[A-Za-zÀ-ÿ]{3,}/);
    }
  });

  it("converter translates topic words in other landings too", () => {
    expect(darijaAr("Doros dyal oral")).toContain("دروس الهضرة");
    expect(darijaAr("Tfhem les Français w les natifs")).toContain("الفرنسيين");
    expect(darijaAr("Tfhem les Français w les natifs")).toContain("الناطقين الأصليين");
    expect(darijaAr("Accord w désaccord")).toContain("الاتفاق والاختلاف");
    expect(darijaAr("Quantité w intensité")).toContain("الكمية والقوة");
    expect(darijaAr("Lwa9t f l'oral")).toContain("الوقت في الهضرة");
    // Row titles get bidi isolation so mixed titles never garble
    expect(readFileSync("components/ui.tsx", "utf8")).toContain('dir="auto"');
  });
});
