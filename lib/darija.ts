/**
 * 🇲🇦🇫🇷 Français f Darija dyalek — engine.
 * Moroccans already speak hundreds of French words daily. This turns that
 * into a head start: guess-the-origin quiz, Darija→French transform game,
 * SRS enrollment (guided review), mastered counter.
 */
import { loanVerbs, loanwords, type LoanVerb, type Loanword } from "../data/darija-loanwords";
import { loanDialogues } from "../data/darija-dialogues";
import type { ProgressState } from "./storage";
import { currentLevel, levelIndex, type LearnerLevel } from "./level";

export { loanwords, loanVerbs, loanDialogues };
export type { Loanword, LoanVerb };

type Rng = () => number;
function shuffle<T>(arr: T[], rng: Rng): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Level-aware pool: your band first, faux amis/nuance unlock at B levels. */
export function loanPool(level: LearnerLevel): Loanword[] {
  const li = levelIndex(level);
  return loanwords.filter((w) => levelIndex(w.level) <= li + 1);
}

export interface LoanQuizQuestion {
  kind: "origin" | "transform" | "faux-ami";
  prompt: string;
  sub: string;
  options: string[];
  answer: string;
  whyDarija: string;
  whyEn: string;
  wordId: string;
}

/** "Ch7al kat3raf deja?" — 10 questions, mixed kinds, level-aware. */
export function genLoanQuiz(state: ProgressState, count = 10, rng: Rng = Math.random): LoanQuizQuestion[] {
  const level = currentLevel(state);
  const pool = loanPool(level);
  const faux = pool.filter((w) => w.shift !== "same");
  const picked = shuffle(pool, rng).slice(0, count);
  return picked.map((w, i) => {
    const others = shuffle(pool.filter((x) => x.id !== w.id), rng);
    // B levels: every 3rd question is a faux-ami/nuance trap
    if ((level === "B1" || level === "B2") && i % 3 === 2 && faux.length > 3) {
      const f = faux[Math.floor(rng() * faux.length)];
      const fo = shuffle(pool.filter((x) => x.id !== f.id), rng);
      return {
        kind: "faux-ami" as const,
        prompt: `⚠️ « ${f.darija} » f Darija — chnou kay3ni b français l7a9i9i?`,
        sub: f.exampleDarija,
        options: shuffle([f.french, ...fo.slice(0, 3).map((x) => x.french)], rng),
        answer: f.french,
        whyDarija: f.noteDarija,
        whyEn: f.noteEn,
        wordId: f.id,
      };
    }
    if (i % 2 === 1) {
      // Darija → French transform: pick the French version of the sentence
      return {
        kind: "transform" as const,
        prompt: `🔁 Goulha b français: « ${w.exampleDarija} »`,
        sub: `${w.darija} ${w.arabic} → ${w.french}`,
        options: shuffle([w.exampleFr, ...others.slice(0, 3).map((x) => x.exampleFr)], rng),
        answer: w.exampleFr,
        whyDarija: `« ${w.darija} » jaya mn français « ${w.french} ». ${w.noteDarija}`,
        whyEn: `“${w.darija}” comes from French “${w.french}”. ${w.noteEn}`,
        wordId: w.id,
      };
    }
    return {
      kind: "origin" as const,
      prompt: `🇲🇦 « ${w.darija} » ${w.arabic} — mnin jaya? Chnou hiya b français?`,
      sub: w.exampleDarija,
      options: shuffle([w.french, ...others.slice(0, 3).map((x) => x.french)], rng),
      answer: w.french,
      whyDarija: `Katgolha kol nhar! B français: ${w.french} (katnta9: ${w.pronFr}). ${w.noteDarija}`,
      whyEn: `You say it every day! In French: ${w.french} (pronounced ${w.pronFr}). ${w.noteEn}`,
      wordId: w.id,
    };
  });
}

export const loanSrsId = (wordId: string) => `loan:${wordId}`;
export const loanVerbSrsId = (verbId: string) => `loanverb:${verbId}`;

/** How many loanwords/verbs are in the SRS queue / mastered (box ≥ 3). */
export function loanProgress(state: ProgressState): { enrolled: number; mastered: number; total: number } {
  let enrolled = 0;
  let mastered = 0;
  for (const e of Object.values(state.srs ?? {})) {
    if (e.id.startsWith("loan:") || e.id.startsWith("loanverb:")) {
      enrolled += 1;
      if (e.box >= 3) mastered += 1;
    }
  }
  return { enrolled, mastered, total: loanwords.length + loanVerbs.length };
}

/** Find the loanword entry for a highlighted Darija form in a dialogue. */
export function loanwordByDarija(form: string): Loanword | undefined {
  const f = form.toLowerCase().replace(/^l/, "");
  return loanwords.find(
    (w) => w.darija.toLowerCase() === form.toLowerCase() || w.darija.toLowerCase().replace(/^l/, "") === f,
  );
}
