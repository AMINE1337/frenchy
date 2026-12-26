import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { HOME_IMPORTANT, streetTargetForDeepLinkMode } from "../lib/home-important";
import { parseDeepLinkWithMode } from "../lib/notifications";
import { STORY_CHAPTERS, handsFreePlaylist } from "../lib/hands-free";
import {
  STORY_TOPIC, chapterAt, chaptersOf, recordingForLine, scriptForTopic, youLines,
} from "../lib/shadowing";

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

describe("story shadowing: interview day, home to signing to home", () => {
  const script = scriptForTopic(STORY_TOPIC)!;

  it("7 chapters in story order, long dialogue throughout", () => {
    expect(script).toBeTruthy();
    expect(script.titleDarija).toBe("قصة نهار المقابلة");
    expect(chaptersOf(script).map((c) => c.id)).toEqual([
      "leaving-home", "train-road", "gate-reception", "warehouse-tour",
      "interview", "contract", "finish-home",
    ]);
    expect(chaptersOf(script).map((c) => c.titleDarija)).toEqual([
      "الخروج من الدار", "القطار والطريق", "الباب والاستقبال", "جولة المستودع",
      "أسئلة المقابلة", "توقيع العقد", "الختام والرجوع للدار",
    ]);
    const lines = youLines(script);
    expect(lines.length).toBeGreaterThanOrEqual(42);
    expect(chaptersOf(script).reduce((a, c) => a + c.lineCount, 0)).toBe(lines.length);
    // every reply knows its chapter, chapters never go backwards
    const order = chaptersOf(script).map((c) => c.id);
    const seen = lines.map((l) => order.indexOf(l.chapterId!));
    expect(seen.every((i) => i >= 0)).toBe(true);
    expect(seen).toEqual([...seen].sort((a, b) => a - b));
    // chapterAt agrees with the line's own chapter
    lines.forEach((line, i) => {
      expect(chapterAt(script, i)!.chapter.id).toBe(line.chapterId);
    });
    // dialogue: they speak, he replies, alternating all story long
    expect(script.lines.length).toBe(lines.length * 2);
    script.lines.forEach((l, i) => {
      expect(l.speaker).toBe(i % 2 === 0 ? "other" : "you");
    });
  });

  it("story beats: documents, transport, tour, contract 15 days, home", () => {
    const all = script.lines.map((l) => l.fr).join(" ").toLowerCase();
    for (const beat of [
      "documents", "train", "retard", "rendez-vous", "candidate",
      "chaussures de sécurité", "gilet", "réception", "allée", "scanner",
      "code-barres", "transpalette", "genoux", "passages piétons",
      "présentez-vous", "expérience", "disponible", "point faible",
      "quinze jours", "contrat de mission", "salaire", "renouvelée",
      "je signe", "premier jour", "à demain", "maison",
    ]) {
      expect(all, `missing ${beat}`).toContain(beat);
    }
    // generic documents only, never invented status
    expect(all).not.toMatch(/\bvisa\b|titre de séjour|\bVLS\b/i);
    expect(script.contextDarija).not.toMatch(/[A-Za-z]/);
  });

  it("verbs in 4 tenses + parce que reasons + interview Q&A embedded", () => {
    const mine = youLines(script).map((l) => l.fr);
    const all = mine.join(" ");
    // présent story verbs
    for (const v of ["je pars", "je prends", "j'arrive", "je montre", "je signe",
      "je vérifie", "je scanne", "je marche", "j'attends"]) {
      expect(all.toLowerCase(), v).toContain(v);
    }
    // passé composé, imparfait, futur
    expect(all).toContain("j'ai préparé");
    expect(all).toContain("je travaillais");
    expect(all.toLowerCase()).toContain("je commencerai");
    expect(all.toLowerCase()).toContain("j'arriverai");
    // reasons: most replies say why
    const withReason = mine.filter((fr) => /parce qu/i.test(fr));
    expect(withReason.length).toBeGreaterThanOrEqual(25);
    // interview chapter is real Q&A: their questions, his answers
    const interview = script.lines.filter((l) => l.chapterId === "interview");
    const questions = interview.filter((l) => l.speaker === "other").map((l) => l.fr).join(" ");
    for (const q of ["Présentez-vous", "expérience", "Pourquoi ce poste",
      "disponibilités", "point faible", "commencer quand"]) {
      expect(questions).toContain(q);
    }
  });

  it("short memorizable replies, keywords, pure-Darija notes", () => {
    for (const line of youLines(script)) {
      expect(line.fr.split(/\s+/).length, line.fr).toBeLessThanOrEqual(26);
      expect(line.keywords.length, line.fr).toBeGreaterThanOrEqual(3);
      expect(line.noteDarija).not.toMatch(/[A-Za-z]/);
      expect(line.noteEn.length).toBeGreaterThan(5);
      expect(line.chapterDarija).not.toMatch(/[A-Za-z]/);
    }
  });

  it("real audio only where exact exists, honest otherwise", () => {
    let withAudio = 0;
    for (const line of youLines(script)) {
      const rec = recordingForLine(line);
      if (rec) {
        withAudio++;
        expect(rec.text.toLowerCase()).toContain(line.fr.toLowerCase().slice(0, 10));
      }
    }
    expect(withAudio).toBeGreaterThanOrEqual(3);
    const ui = read("components/StreetShadowing.tsx");
    expect(ui).toContain("chapterAt(script, idx)");
    expect(ui).toContain("الفصل");
    expect(ui).toContain("سمع وعاود");
    expect(ui).not.toMatch(/speechSynthesis|SpeechSynthesisUtterance|SpeechRecognition/);
    expect(ui).not.toMatch(/<textarea|<input|<form/);
  });

  it("home مهم دابا story row + deep link open the story", () => {
    const first = HOME_IMPORTANT.find((e) => e.id === STORY_TOPIC)!;
    expect(first.id).toBe(STORY_TOPIC);
    expect(first.title("darija")).toBe("قصة نهار المقابلة");
    expect(first.meta("darija")).not.toMatch(/[A-Za-z]/);
    expect(first.view).toBe("street-shadow-script");
    expect(first.targetId).toBe(STORY_TOPIC);
    const parsed = parseDeepLinkWithMode(`?go=oral&mode=${STORY_TOPIC}`);
    expect(parsed?.mode).toBe(STORY_TOPIC);
    expect(streetTargetForDeepLinkMode(parsed?.mode))
      .toEqual({ name: "shadowing", topic: STORY_TOPIC });
  });

  it("hands-free story playlist follows the same 7 chapters, all audible", () => {
    expect(STORY_CHAPTERS.map((c) => c.id)).toEqual(
      chaptersOf(script).map((c) => c.id),
    );
    const story = handsFreePlaylist("story");
    expect(story.withAudio).toBe(story.items.length);
    const chapters = story.items.map((it) => it.chapterIndex);
    expect(chapters).toEqual([...chapters].sort((a, b) => a - b));
    expect(new Set(chapters).size).toBe(7);
    for (const it of story.items) {
      expect(it.fr).toBe(it.recording.text);
      expect(it.chapterDarija).toBe(STORY_CHAPTERS[it.chapterIndex].titleDarija);
    }
    expect(read("components/HandsFree.tsx")).toContain("item.chapterDarija");
  });
});
