"use client";

import { useMemo, useState } from "react";
import type { HelpLang } from "../lib/types";
import { darijaAr, pick as L } from "../lib/i18n";
import { checkTyped, normalizeFr, shuffle } from "../lib/evaluate";
import {
  adjectives,
  adjectiveById,
  adjectiveGroups,
  adjectiveRules,
  comparativeItems,
  type Adjective,
  type AdjectiveGroupId,
} from "../data/adjectives";
import { Btn, Card, CountPill, Empty, FeedbackBanner, Field, Figure, Heading, Panel, PanelTitle, Pill, Progress, Row } from "./ui";
import { SessionResult } from "./PhraseBank";
import type { ProgressState } from "../lib/storage";
import { AddToDictionaryButton } from "./Dictionary";

export interface AdjectiveProgressEntry {
  box: number;
  seen: number;
  correct: number;
  wrong: number;
  dueAt?: number;
}

export interface AdjectiveMasterProps {
  lang: HelpLang;
  progress: Record<string, AdjectiveProgressEntry>;
  onAdjectiveResult: (id: string, correct: boolean) => void;
  onFinish: (r: { pct: number; xp: number }) => void;
  onExit: () => void;
  onMistake?: (m: { prompt: string; yourAnswer: string; correct: string }) => void;
  dictionaryState?: ProgressState;
  onDictionaryUpdate?: (fn: (s: ProgressState) => ProgressState) => void;
}

type Mode = "flashcards" | "quiz" | "placement" | "opposite" | "describe" | "comparative";
type View = "hub" | "detail" | Mode;

interface McQuestion {
  key: string;
  adjId?: string;
  prompt: string;
  sub?: string;
  options: string[];
  answer: string;
  explanation: string;
}

function meaning(lang: HelpLang, adj: Adjective): string {
  return L(lang, adj.darija, adj.english, adj.francais);
}

export function adjectiveDictionaryInput(adj: Adjective) {
  return {
    fr: adj.masc, pos: "adjectif", darija: darijaAr(adj.darija),
    english: adj.english, defFr: adj.francais, example: adj.example,
    source: "Adjective Master",
  };
}

function placementLabel(lang: HelpLang, adj: Adjective): string {
  if (adj.placement === "avant") return L(lang, "⬅️ 9bel l'ism", "⬅️ before the noun", "⬅️ avant le nom");
  if (adj.placement === "apres") return L(lang, "➡️ ba3d l'ism", "➡️ after the noun", "➡️ après le nom");
  return L(lang, "↔️ les deux", "↔️ both places", "↔️ les deux");
}

/** Correct singular form for a noun (handles bel / nouvel / vieil before a vowel). */
function formFor(adj: Adjective, gender: "m" | "f", noun: string): string {
  if (gender === "f") return adj.fem;
  if (adj.mascBeforeVowel && /^[aeiouyàâéèêëîïôöùûüh]/i.test(noun)) return adj.mascBeforeVowel;
  return adj.masc;
}

function phraseFor(adj: Adjective): string {
  const { noun, gender } = adj.nounExample;
  const article = gender === "f" ? "une" : "un";
  const form = formFor(adj, gender, noun);
  return adj.placement === "apres" ? `${article} ${noun} ${form}` : `${article} ${form} ${noun}`;
}

/** Session pool: due first, then weak, then unseen, then the rest — shuffled inside each tier. */
function sessionPool(
  pool: Adjective[],
  progress: Record<string, AdjectiveProgressEntry>,
  n: number,
): Adjective[] {
  const now = Date.now();
  const tier = (adj: Adjective): number => {
    const p = progress[adj.id];
    if (p?.dueAt && p.dueAt <= now) return 0;
    if (p && p.seen > 0 && p.box <= 2) return 1;
    if (!p || p.seen === 0) return 2;
    return 3;
  };
  return [0, 1, 2, 3]
    .flatMap((t) => shuffle(pool.filter((adj) => tier(adj) === t)))
    .slice(0, n);
}

function uniqueOptions(answer: string, candidates: string[]): string[] {
  const seen = new Set([normalizeFr(answer)]);
  const out = [answer];
  for (const c of candidates) {
    const key = normalizeFr(c);
    if (!c || seen.has(key)) continue;
    seen.add(key);
    out.push(c);
    if (out.length >= 4) break;
  }
  return shuffle(out);
}

/* ---------------- question builders ---------------- */

function buildQuizQuestions(lang: HelpLang, items: Adjective[]): McQuestion[] {
  const frames: { label: string; form: (a: Adjective) => string }[] = [
    { label: "Il est ___ .", form: (a) => a.masc },
    { label: "Elle est ___ .", form: (a) => a.fem },
    { label: "Ils sont ___ .", form: (a) => a.mascPlural },
    { label: "Elles sont ___ .", form: (a) => a.femPlural },
  ];
  return items.map((adj, i) => {
    const useExample = i % 2 === 1 || adj.group === "quantite";
    let prompt: string;
    let answer: string;
    const exampleForm = formFor(adj, adj.nounExample.gender, adj.nounExample.noun);
    const blanked = adj.example.replace(
      new RegExp(
        `(?<![\\p{L}])${exampleForm.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}])`,
        "iu",
      ),
      "___",
    );
    if (useExample && blanked !== adj.example) {
      answer = exampleForm;
      prompt = blanked;
    } else {
      const frame = frames[i % frames.length];
      prompt = frame.label;
      answer = frame.form(adj);
    }
    const options = uniqueOptions(answer, [
      adj.masc,
      adj.fem,
      adj.mascPlural,
      adj.femPlural,
      adj.mascBeforeVowel ?? "",
      `${adj.masc}e`,
      `${adj.masc}s`,
      `${adj.fem}s`,
      `${adj.masc}es`,
    ]);
    return {
      key: `quiz-${adj.id}-${i}`,
      adjId: adj.id,
      prompt,
      sub: `${adj.emoji} ${adj.masc} — ${meaning(lang, adj)}`,
      options,
      answer,
      explanation: `${adj.masc} / ${adj.fem} / ${adj.mascPlural} / ${adj.femPlural} — ${adj.example}`,
    };
  });
}

function buildPlacementQuestions(lang: HelpLang, items: Adjective[]): McQuestion[] {
  return items.map((adj, i) => {
    const { noun, gender } = adj.nounExample;
    const article = gender === "f" ? "une" : "un";
    const form = formFor(adj, gender, noun);
    const wrongForm = gender === "f" ? adj.masc : adj.fem;
    const correct =
      adj.placement === "apres" ? `${article} ${noun} ${form}` : `${article} ${form} ${noun}`;
    const reversed =
      adj.placement === "apres" ? `${article} ${form} ${noun}` : `${article} ${noun} ${form}`;
    const wrongAgreement =
      adj.placement === "apres"
        ? `${article} ${noun} ${wrongForm}`
        : `${article} ${wrongForm} ${noun}`;
    const wrongBoth =
      adj.placement === "apres"
        ? `${article} ${wrongForm} ${noun}`
        : `${article} ${noun} ${wrongForm}`;
    return {
      key: `place-${adj.id}-${i}`,
      adjId: adj.id,
      prompt: `${adj.emoji} ${noun} + ${adj.masc}`,
      sub: L(
        lang,
        `Kifach katgolha? (${meaning(lang, adj)})`,
        `How do you say it? (${meaning(lang, adj)})`,
        `Comment on le dit ? (${meaning(lang, adj)})`,
      ),
      options: uniqueOptions(correct, [
        reversed,
        wrongAgreement,
        wrongBoth,
        adj.placement === "apres"
          ? `${article} ${noun} ${adj.mascPlural}`
          : `${article} ${adj.mascPlural} ${noun}`,
        `${gender === "f" ? "un" : "une"} ${noun} ${form}`,
      ]),
      answer: correct,
      explanation: `${placementLabel(lang, adj)} — ${correct}`,
    };
  });
}

function buildOppositeQuestions(lang: HelpLang, items: Adjective[]): McQuestion[] {
  return items.map((adj, i) => {
    const opposite = adjectiveById[adj.oppositeId!];
    const distractors = shuffle(
      adjectives.filter((a) => a.id !== adj.id && a.id !== opposite.id),
    )
      .slice(0, 6)
      .map((a) => a.masc);
    return {
      key: `opp-${adj.id}-${i}`,
      adjId: adj.id,
      prompt: `${adj.emoji} ${adj.masc}`,
      sub: L(
        lang,
        `Chno howa l3aks dyalha? (${meaning(lang, adj)})`,
        `What is the opposite? (${meaning(lang, adj)})`,
        `Quel est le contraire ? (${meaning(lang, adj)})`,
      ),
      options: uniqueOptions(opposite.masc, distractors),
      answer: opposite.masc,
      explanation: `${adj.masc} (${meaning(lang, adj)}) ↔ ${opposite.masc} (${meaning(lang, opposite)})`,
    };
  });
}

function buildComparativeQuestions(lang: HelpLang): McQuestion[] {
  return shuffle(comparativeItems)
    .slice(0, 10)
    .map((item, i) => ({
      key: `comp-${item.id}-${i}`,
      adjId: item.adjectiveId,
      prompt: item.prompt,
      sub: L(lang, "Comparatif / superlatif", "Comparative / superlative", "Comparatif / superlatif"),
      options: shuffle(item.options),
      answer: item.answer,
      explanation: L(lang, item.darija, item.english, item.francais),
    }));
}

/* ---------------- generic MC session ---------------- */

function McSession({
  lang,
  title,
  questions,
  onAdjectiveResult,
  onMistake,
  onFinish,
  onHub,
  onAgain,
}: {
  lang: HelpLang;
  title: string;
  questions: McQuestion[];
  onAdjectiveResult: (id: string, correct: boolean) => void;
  onMistake?: AdjectiveMasterProps["onMistake"];
  onFinish: (r: { pct: number; xp: number }) => void;
  onHub: () => void;
  onAgain: () => void;
}) {
  const [idx, setIdx] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const q = questions[idx];
  const total = questions.length;
  const pct = total ? Math.round((correctCount / total) * 100) : 0;
  const xp = correctCount * 10 + (total > 0 && correctCount === total ? 20 : 0);

  if (done || !q) {
    return (
      <div className="min-w-0">
        <SessionResult
          lang={lang}
          emoji={pct >= 80 ? "🏆" : pct >= 50 ? "🎉" : "🦊"}
          title={title}
          lines={[
            `${correctCount}/${total} ${L(lang, "jawb s7i7", "correct", "bonnes réponses")} (${pct}%)`,
            pct === 100
              ? L(lang, "Perfect! +20 XP bonus 🌟", "Perfect! +20 XP bonus 🌟", "Parfait ! +20 XP 🌟")
              : L(lang, "Kammel, rak ghadi mzyan!", "Keep going, you're doing great!", "Continue, tu avances bien !"),
          ]}
          xp={xp}
          celebrate={pct >= 70}
          onDone={() => onFinish({ pct, xp })}
          onAgain={onAgain}
        />
        <div className="text-center">
          <Btn variant="secondary" onClick={onHub}>
            {L(lang, "Rje3 l Adjectifs", "Back to Adjectives", "Retour aux adjectifs")}
          </Btn>
        </div>
      </div>
    );
  }

  const answered = selected !== null;
  const wasCorrect = selected === q.answer;

  const choose = (option: string) => {
    if (answered) return;
    const ok = option === q.answer;
    setSelected(option);
    if (ok) setCorrectCount((c) => c + 1);
    if (q.adjId) onAdjectiveResult(q.adjId, ok);
    if (!ok) onMistake?.({ prompt: q.prompt, yourAnswer: option, correct: q.answer });
  };

  const next = () => {
    setSelected(null);
    if (idx + 1 >= total) setDone(true);
    else setIdx(idx + 1);
  };

  return (
    <div className="min-w-0">
      <div className="flex items-center gap-3 mb-4">
        <button
          type="button"
          onClick={onHub}
          className="text-2xl font-semibold text-muted min-w-[44px] min-h-[44px] shrink-0"
          aria-label={L(lang, "Khrej", "Exit", "Quitter")}
        >
          ✕
        </button>
        <div className="flex-1 min-w-0">
          <Progress value={idx / total} />
        </div>
        <span className="font-semibold text-muted shrink-0">
          {idx + 1}/{total}
        </span>
      </div>

      <div className="bg-surface text-ink rounded-2xl p-5 sm:p-6 text-center">
        <div className="text-sm font-semibold text-muted break-words">{title}</div>
        <div className="text-2xl sm:text-4xl font-black mt-3 break-words">{q.prompt}</div>
        {q.sub && <div className="mt-2 font-bold text-muted break-words">{q.sub}</div>}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
        {q.options.map((option) => {
          const isAnswer = option === q.answer;
          const isSelected = option === selected;
          const cls = !answered
            ? "border-line bg-surface text-ink hover:border-ink2"
            : isAnswer
              ? "border-leaf bg-good text-ink"
              : isSelected
                ? "border-coral bg-bad text-ink"
                : "border-line bg-surface text-ink opacity-60";
          return (
            <button
              key={option}
              type="button"
              onClick={() => choose(option)}
              className={`rounded-2xl border-2 px-4 py-3 min-h-[52px] font-semibold text-base break-words min-w-0 ${cls}`}
            >
              {option}
              {answered && isAnswer ? " ✓" : answered && isSelected ? " ✗" : ""}
            </button>
          );
        })}
      </div>

      {answered && (
        <>
          <div className="h-36" aria-hidden />
          <FeedbackBanner
            ok={wasCorrect}
            title={
              wasCorrect
                ? L(lang, "S7i7! Bravo 🎉", "Correct! Bravo 🎉", "Correct ! Bravo 🎉")
                : `${L(lang, "Ljawb s7i7", "Correct answer", "La bonne réponse")} : ${q.answer}`
            }
            detail={q.explanation}
            onContinue={next}
            continueLabel={L(lang, "Kammel", "Continue", "Continuer")}
          />
        </>
      )}
    </div>
  );
}

/* ---------------- flashcards ---------------- */

function FlashcardsSession({
  lang,
  items,
  onAdjectiveResult,
  onFinish,
  onHub,
  onAgain,
}: {
  lang: HelpLang;
  items: Adjective[];
  onAdjectiveResult: (id: string, correct: boolean) => void;
  onFinish: (r: { pct: number; xp: number }) => void;
  onHub: () => void;
  onAgain: () => void;
}) {
  const [idx, setIdx] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [known, setKnown] = useState(0);
  const [done, setDone] = useState(false);
  const adj = items[idx];
  const total = items.length;
  const pct = total ? Math.round((known / total) * 100) : 0;
  const xp = known * 5 + (total - known) * 2;

  if (done || !adj) {
    return (
      <div className="min-w-0">
        <SessionResult
          lang={lang}
          emoji="🃏"
          title={L(lang, "Saliti! 🎉", "Session complete! 🎉", "Terminé ! 🎉")}
          lines={[
            `${known}/${total} ${L(lang, "adjectifs 3reftihom", "adjectives you knew", "adjectifs que tu connais")} (${pct}%)`,
            L(lang, "Li ma 3reftich ghadi yrj3ou f Moraja3a ↺", "The tricky ones will come back in Review ↺", "Les difficiles reviennent en Révision ↺"),
          ]}
          xp={xp}
          celebrate={pct >= 70}
          onDone={() => onFinish({ pct, xp })}
          onAgain={onAgain}
        />
        <div className="text-center">
          <Btn variant="secondary" onClick={onHub}>
            {L(lang, "Rje3 l Adjectifs", "Back to Adjectives", "Retour aux adjectifs")}
          </Btn>
        </div>
      </div>
    );
  }

  const answer = (isKnown: boolean) => {
    onAdjectiveResult(adj.id, isKnown);
    if (isKnown) setKnown((k) => k + 1);
    setRevealed(false);
    if (idx + 1 >= total) setDone(true);
    else setIdx(idx + 1);
  };

  const opposite = adj.oppositeId ? adjectiveById[adj.oppositeId] : undefined;

  return (
    <div className="min-w-0">
      <div className="flex items-center gap-3 mb-4">
        <button
          type="button"
          onClick={onHub}
          className="text-2xl font-semibold text-muted min-w-[44px] min-h-[44px] shrink-0"
          aria-label={L(lang, "Khrej", "Exit", "Quitter")}
        >
          ✕
        </button>
        <div className="flex-1 min-w-0">
          <Progress value={idx / total} />
        </div>
        <span className="font-semibold text-muted shrink-0">
          {idx + 1}/{total}
        </span>
      </div>

      <div className="bg-surface text-ink rounded-2xl p-5 sm:p-6 text-center">
        <div className="text-6xl" aria-hidden>{adj.emoji}</div>
        <div className="text-3xl sm:text-5xl font-black mt-3 break-words">{adj.masc}</div>
        <div className="mt-2 font-bold text-muted break-words">{meaning(lang, adj)}</div>
        <div className="mt-4 font-semibold break-words">
          {L(
            lang,
            "Chno howa féminin w pluriel dyalha? 🤔",
            "What are its feminine and plural forms? 🤔",
            "Quel est son féminin et son pluriel ? 🤔",
          )}
        </div>

        {revealed ? (
          <div className="mt-5 text-left">
            <div className="grid grid-cols-2 gap-2">
              {[
                [L(lang, "Masculin", "Masculine", "Masculin"), adj.mascBeforeVowel ? `${adj.masc} (${adj.mascBeforeVowel} + voyelle)` : adj.masc],
                [L(lang, "Féminin", "Feminine", "Féminin"), adj.fem],
                [L(lang, "Masculin pluriel", "Masculine plural", "Masculin pluriel"), adj.mascPlural],
                [L(lang, "Féminin pluriel", "Feminine plural", "Féminin pluriel"), adj.femPlural],
              ].map(([label, form]) => (
                <div key={label} className="bg-surface2 rounded-2xl px-3 py-2 min-w-0">
                  <div className="text-xs font-semibold text-muted break-words">{label}</div>
                  <div className="font-semibold break-words">{form}</div>
                </div>
              ))}
            </div>
            <div className="mt-3 bg-surface2 rounded-2xl px-4 py-3 font-bold break-words">
              🇫🇷 {adj.example}
              <span className="block text-muted">
                {placementLabel(lang, adj)}
                {opposite ? ` · ↔ ${opposite.masc}` : ""}
              </span>
              {adj.note && (
                <span className="block text-muted mt-1">
                  {L(lang, adj.note.darija, adj.note.english, adj.note.francais)}
                </span>
              )}
            </div>
          </div>
        ) : (
          <div className="mt-5">
            <Btn variant="primary" onClick={() => setRevealed(true)}>
              {L(lang, "Chouf ljawb", "Reveal", "Voir la réponse")}
            </Btn>
          </div>
        )}
      </div>

      {revealed && (
        <div className="grid grid-cols-2 gap-3 mt-4">
          <Btn color="#D63A3A" onClick={() => answer(false)}>
            {L(lang, "À revoir ↺", "Review again ↺", "À revoir ↺")}
          </Btn>
          <Btn color="#178A4C" onClick={() => answer(true)}>
            {L(lang, "Kan3refha ✓", "I know it ✓", "Je connais ✓")}
          </Btn>
        </div>
      )}
    </div>
  );
}

/* ---------------- décrire (typing) ---------------- */

function DescribeSession({
  lang,
  items,
  onAdjectiveResult,
  onMistake,
  onFinish,
  onHub,
  onAgain,
}: {
  lang: HelpLang;
  items: Adjective[];
  onAdjectiveResult: (id: string, correct: boolean) => void;
  onMistake?: AdjectiveMasterProps["onMistake"];
  onFinish: (r: { pct: number; xp: number }) => void;
  onHub: () => void;
  onAgain: () => void;
}) {
  const [idx, setIdx] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [typed, setTyped] = useState("");
  const [feedback, setFeedback] = useState<{ ok: boolean; exact: boolean } | null>(null);
  const [done, setDone] = useState(false);
  const adj = items[idx];
  const total = items.length;
  const pct = total ? Math.round((correctCount / total) * 100) : 0;
  const xp = correctCount * 10 + (total > 0 && correctCount === total ? 20 : 0);

  if (done || !adj) {
    return (
      <div className="min-w-0">
        <SessionResult
          lang={lang}
          emoji={pct >= 80 ? "🏆" : pct >= 50 ? "🎉" : "🦊"}
          title={L(lang, "Saliti! 🎉", "Session complete! 🎉", "Terminé ! 🎉")}
          lines={[
            `${correctCount}/${total} ${L(lang, "jawb s7i7", "correct", "bonnes réponses")} (${pct}%)`,
            L(lang, "Daba kat9der twsef ay 7aja b lfrançais! 🗣️", "Now you can describe anything in French! 🗣️", "Maintenant, tu peux décrire tout en français ! 🗣️"),
          ]}
          xp={xp}
          celebrate={pct >= 70}
          onDone={() => onFinish({ pct, xp })}
          onAgain={onAgain}
        />
        <div className="text-center">
          <Btn variant="secondary" onClick={onHub}>
            {L(lang, "Rje3 l Adjectifs", "Back to Adjectives", "Retour aux adjectifs")}
          </Btn>
        </div>
      </div>
    );
  }

  const { noun, gender } = adj.nounExample;
  const model = /^(un|une|le|la) /.test(adj.example) ? adj.example : phraseFor(adj);
  const expectedForm = formFor(adj, gender, noun);

  const check = () => {
    if (feedback || !typed.trim()) return;
    const tokens = normalizeFr(typed).split(" ").filter(Boolean);
    const hasForm =
      tokens.includes(normalizeFr(expectedForm)) ||
      (adj.mascBeforeVowel ? tokens.includes(normalizeFr(adj.mascBeforeVowel)) : false);
    const hasNoun = tokens.includes(normalizeFr(noun));
    const ok = hasForm && hasNoun;
    const exact = checkTyped(typed, model).exact;
    setFeedback({ ok, exact });
    if (ok) setCorrectCount((c) => c + 1);
    onAdjectiveResult(adj.id, ok);
    if (!ok) {
      onMistake?.({
        prompt: `${adj.emoji} ${noun} + ${adj.masc}`,
        yourAnswer: typed.trim(),
        correct: model,
      });
    }
  };

  const next = () => {
    setFeedback(null);
    setTyped("");
    if (idx + 1 >= total) setDone(true);
    else setIdx(idx + 1);
  };

  return (
    <div className="min-w-0">
      <div className="flex items-center gap-3 mb-4">
        <button
          type="button"
          onClick={onHub}
          className="text-2xl font-semibold text-muted min-w-[44px] min-h-[44px] shrink-0"
          aria-label={L(lang, "Khrej", "Exit", "Quitter")}
        >
          ✕
        </button>
        <div className="flex-1 min-w-0">
          <Progress value={idx / total} />
        </div>
        <span className="font-semibold text-muted shrink-0">
          {idx + 1}/{total}
        </span>
      </div>

      <div className="bg-surface text-ink rounded-2xl p-5 sm:p-6 text-center">
        <div className="text-6xl" aria-hidden>{adj.emoji}</div>
        <div className="text-2xl sm:text-4xl font-black mt-3 break-words">
          {gender === "f" ? "une" : "un"} {noun} + {adj.masc}
        </div>
        <div className="mt-2 font-bold text-muted break-words">
          {meaning(lang, adj)} · {placementLabel(lang, adj)}
        </div>
        <div className="mt-3 font-semibold break-words">
          {L(
            lang,
            "Kteb ljomla kamla, b7al: une grande maison ✍️",
            "Type the full phrase, like: une grande maison ✍️",
            "Écris la phrase complète, comme : une grande maison ✍️",
          )}
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mt-4">
        <input
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") (feedback ? next : check)();
          }}
          disabled={feedback !== null}
          placeholder={L(lang, "Kteb b lfrançais…", "Type in French…", "Écris en français…")}
          aria-label={L(lang, "Ljawb dyalek", "Your answer", "Ta réponse")}
          autoCapitalize="off"
          autoCorrect="off"
          className="flex-1 min-w-0 w-full rounded-2xl border border-line bg-surface text-ink px-4 py-3 text-base font-bold"
        />
        {!feedback && (
          <Btn variant="primary" onClick={check} disabled={!typed.trim()}>
            {L(lang, "T2akked", "Check", "Vérifier")}
          </Btn>
        )}
      </div>

      {feedback && (
        <>
          <div className="h-36" aria-hidden />
          <FeedbackBanner
            ok={feedback.ok}
            title={
              feedback.ok
                ? feedback.exact
                  ? L(lang, "Perfect, b l'accents! ⭐", "Perfect, accents too! ⭐", "Parfait, avec les accents ! ⭐")
                  : L(lang, "S7i7! Bravo 🎉", "Correct! Bravo 🎉", "Correct ! Bravo 🎉")
                : `${L(lang, "Ljawb s7i7", "Correct answer", "La bonne réponse")} : ${model}`
            }
            detail={`${adj.masc} / ${adj.fem} — ${placementLabel(lang, adj)}`}
            onContinue={next}
            continueLabel={L(lang, "Kammel", "Continue", "Continuer")}
          />
        </>
      )}
    </div>
  );
}

/* ---------------- main: hub + detail ---------------- */

export function AdjectiveMaster({
  lang,
  progress,
  onAdjectiveResult,
  onFinish,
  onExit,
  onMistake,
  dictionaryState,
  onDictionaryUpdate,
}: AdjectiveMasterProps) {
  const [view, setView] = useState<View>("hub");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [groupFilter, setGroupFilter] = useState<AdjectiveGroupId | "all">("all");
  const [sessionId, setSessionId] = useState(0);
  const [mcQuestions, setMcQuestions] = useState<McQuestion[]>([]);
  const [sessionItems, setSessionItems] = useState<Adjective[]>([]);

  const mastered = useMemo(
    () => adjectives.filter((adj) => (progress[adj.id]?.box ?? 0) >= 4).length,
    [progress],
  );
  const seen = useMemo(
    () => adjectives.filter((adj) => (progress[adj.id]?.seen ?? 0) > 0).length,
    [progress],
  );

  const filtered = useMemo(() => {
    const q = normalizeFr(search);
    return adjectives.filter((adj) => {
      if (groupFilter !== "all" && adj.group !== groupFilter) return false;
      if (!q) return true;
      const haystack = normalizeFr(
        `${adj.masc} ${adj.fem} ${adj.darija} ${adj.english} ${adj.francais} ${adj.example}`,
      );
      return haystack.includes(q);
    });
  }, [search, groupFilter]);

  const startMode = (mode: Mode) => {
    if (mode === "flashcards") {
      setSessionItems(sessionPool(adjectives, progress, 10));
    } else if (mode === "describe") {
      const pool = adjectives.filter(
        (adj) =>
          adj.group !== "quantite" &&
          !["yeux", "mains", "légumes"].includes(adj.nounExample.noun),
      );
      setSessionItems(sessionPool(pool, progress, 8));
    } else if (mode === "quiz") {
      setMcQuestions(buildQuizQuestions(lang, sessionPool(adjectives, progress, 10)));
    } else if (mode === "placement") {
      const pool = adjectives.filter(
        (adj) => adj.placement !== "les-deux" && adj.group !== "quantite",
      );
      setMcQuestions(buildPlacementQuestions(lang, sessionPool(pool, progress, 10)));
    } else if (mode === "opposite") {
      const pool = adjectives.filter((adj) => adj.oppositeId);
      setMcQuestions(buildOppositeQuestions(lang, sessionPool(pool, progress, 10)));
    } else {
      setMcQuestions(buildComparativeQuestions(lang));
    }
    setSessionId((s) => s + 1);
    setView(mode);
  };

  const goHub = () => setView("hub");

  if (view === "flashcards") {
    return (
      <FlashcardsSession
        key={sessionId}
        lang={lang}
        items={sessionItems}
        onAdjectiveResult={onAdjectiveResult}
        onFinish={onFinish}
        onHub={goHub}
        onAgain={() => startMode("flashcards")}
      />
    );
  }
  if (view === "describe") {
    return (
      <DescribeSession
        key={sessionId}
        lang={lang}
        items={sessionItems}
        onAdjectiveResult={onAdjectiveResult}
        onMistake={onMistake}
        onFinish={onFinish}
        onHub={goHub}
        onAgain={() => startMode("describe")}
      />
    );
  }
  if (view !== "hub" && view !== "detail") {
    const titles: Record<string, string> = {
      quiz: L(lang, "Quiz accord", "Agreement quiz", "Quiz d'accord"),
      placement: L(lang, "Avant wla ba3d?", "Before or after?", "Avant ou après ?"),
      opposite: L(lang, "L3aks dyalha ↔", "Find the opposite ↔", "Trouve le contraire ↔"),
      comparative: L(lang, "Comparatif w superlatif", "Comparative & superlative", "Comparatif et superlatif"),
    };
    return (
      <McSession
        key={sessionId}
        lang={lang}
        title={titles[view]}
        questions={mcQuestions}
        onAdjectiveResult={onAdjectiveResult}
        onMistake={onMistake}
        onFinish={onFinish}
        onHub={goHub}
        onAgain={() => startMode(view)}
      />
    );
  }

  if (view === "detail" && selectedId && adjectiveById[selectedId]) {
    const adj = adjectiveById[selectedId];
    const opposite = adj.oppositeId ? adjectiveById[adj.oppositeId] : undefined;
    const group = adjectiveGroups.find((g) => g.id === adj.group);
    const p = progress[adj.id];
    return (
      <div className="min-w-0">
        <button
          type="button"
          onClick={goHub}
          className="font-semibold text-muted min-h-[44px] break-words"
        >
          ← {L(lang, "Rje3 l Adjectifs", "Back to Adjectives", "Retour aux adjectifs")}
        </button>

        <div className="bg-surface text-ink rounded-2xl p-5 sm:p-6 mt-2">
          <div className="text-center">
            <div className="text-6xl" aria-hidden>{adj.emoji}</div>
            <div className="text-3xl sm:text-5xl font-black mt-3 break-words">
              {adj.masc} <span className="text-muted">/</span> {adj.fem}
            </div>
            <div className="mt-2 grid gap-1 font-semibold break-words">
              <p dir="rtl" lang="ar" className="text-lg">{darijaAr(adj.darija)}</p>
              <p>{adj.english}</p>
              <p className="text-muted">{adj.francais}</p>
              {dictionaryState && onDictionaryUpdate && (
                <div className="mt-1">
                  <AddToDictionaryButton lang={lang} state={dictionaryState} update={onDictionaryUpdate} input={adjectiveDictionaryInput(adj)} />
                </div>
              )}
            </div>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              <span className="bg-surface2 rounded-full px-3 py-1 font-semibold text-sm break-words">
                {placementLabel(lang, adj)}
              </span>
              {group && (
                <span className="bg-surface2 rounded-full px-3 py-1 font-semibold text-sm break-words">
                  {group.emoji} {group.titleFr}
                </span>
              )}
              {p && p.seen > 0 && (
                <span className="bg-surface2 rounded-full px-3 py-1 font-semibold text-sm break-words">
                  {L(lang, "Box", "Box", "Boîte")} {p.box}/5 · ✓ {p.correct} · ✗ {p.wrong}
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 mt-5">
            {[
              [L(lang, "Masculin", "Masculine", "Masculin"), adj.mascBeforeVowel ? `${adj.masc} (${adj.mascBeforeVowel} + voyelle)` : adj.masc],
              [L(lang, "Féminin", "Feminine", "Féminin"), adj.fem],
              [L(lang, "Masculin pluriel", "Masculine plural", "Masculin pluriel"), adj.mascPlural],
              [L(lang, "Féminin pluriel", "Feminine plural", "Féminin pluriel"), adj.femPlural],
            ].map(([label, form]) => (
              <div key={label} className="bg-surface2 rounded-2xl px-3 py-2 min-w-0">
                <div className="text-xs font-semibold text-muted break-words">{label}</div>
                <div className="font-semibold text-lg break-words">{form}</div>
              </div>
            ))}
          </div>

          <div className="mt-4 bg-surface2 rounded-2xl px-4 py-3 font-bold break-words">
            🇫🇷 {adj.example}
            {adj.note && (
              <span className="block text-muted mt-1">
                {L(lang, adj.note.darija, adj.note.english, adj.note.francais)}
              </span>
            )}
          </div>

          {opposite && (
            <button
              type="button"
              onClick={() => setSelectedId(opposite.id)}
              className="mt-4 w-full rounded-2xl border border-line bg-surface text-ink px-4 py-3 min-h-[52px] font-semibold break-words"
            >
              ↔ {L(lang, "L3aks dyalha", "Opposite", "Contraire")} : {opposite.emoji} {opposite.masc} / {opposite.fem}
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 mt-4">
          <Btn variant="primary" onClick={() => startMode("flashcards")}>
            🃏 {L(lang, "Flashcards", "Flashcards", "Cartes")}
          </Btn>
          <Btn variant="secondary" onClick={() => startMode("quiz")}>
            {L(lang, "Quiz accord", "Agreement quiz", "Quiz d'accord")}
          </Btn>
        </div>
      </div>
    );
  }

  const modes: { id: Mode; emoji: string; title: string; desc: string }[] = [
    {
      id: "flashcards",
      emoji: "🃏",
      title: L(lang, "Flashcards accord", "Agreement flashcards", "Cartes d'accord"),
      desc: L(lang, "masculin → féminin w pluriel", "masculine → feminine & plural", "masculin → féminin et pluriel"),
    },
    {
      id: "quiz",
      emoji: "",
      title: L(lang, "Quiz accord", "Agreement quiz", "Quiz d'accord"),
      desc: L(lang, "une maison ___ ? khter s7i7", "une maison ___ ? pick the right form", "une maison ___ ? choisis la bonne forme"),
    },
    {
      id: "placement",
      emoji: "↔️",
      title: L(lang, "Avant wla ba3d?", "Before or after?", "Avant ou après ?"),
      desc: L(lang, "rakkeb ljomla b tartib s7i7", "build the phrase in the right order", "fais la phrase dans le bon ordre"),
    },
    {
      id: "opposite",
      emoji: "",
      title: L(lang, "L3aks dyalha", "Find the opposite", "Trouve le contraire"),
      desc: L(lang, "grand ↔ petit, chaud ↔ froid", "grand ↔ petit, chaud ↔ froid", "grand ↔ petit, chaud ↔ froid"),
    },
    {
      id: "describe",
      emoji: "✍️",
      title: L(lang, "Wsef! (Décrire)", "Describe it!", "Décrire"),
      desc: L(lang, "kteb: une grande maison", "type it: une grande maison", "écris : une grande maison"),
    },
    {
      id: "comparative",
      emoji: "⚖️",
      title: L(lang, "Comparatif", "Comparative", "Comparatif"),
      desc: L(lang, "plus / moins / aussi… que, le plus", "plus / moins / aussi… que, le plus", "plus / moins / aussi… que, le plus"),
    },
  ];

  return (
    <div className="min-w-0">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onExit}
          className="text-2xl font-semibold text-muted min-w-[44px] min-h-[44px] shrink-0"
          aria-label={L(lang, "Khrej", "Exit", "Quitter")}
        >
          ✕
        </button>
        <Heading className="min-w-0" title={<>{L(lang, "Adjectifs", "Adjectives", "Adjectifs")}</>} />
      </div>

      <Panel className="mt-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <Figure value={<>{mastered}/{adjectives.length}</>} label={L(lang, "t7afdou", "mastered", "appris")} />
          <div className="font-bold text-muted break-words">
            {seen}/{adjectives.length} {L(lang, "tchafou", "seen", "vus")}
          </div>
        </div>
        <div className="mt-3">
          <Progress value={adjectives.length ? mastered / adjectives.length : 0} />
        </div>
        <p className="mt-3 font-semibold text-muted break-words">
          {L(
            lang,
            "L'adjectif kaytba3 l'ism f genre w nombre, w kayji 9bel wla ba3d l'ism. Hna ghadi tt3allem kolchi! 💪",
            "Adjectives match the noun in gender and number, and go before or after it. You'll master it all here! 💪",
            "L'adjectif va avec le nom (genre et nombre) et se place avant ou après. Ici, tu vas tout apprendre ! 💪",
          )}
        </p>
      </Panel>

      <div className="grid grid-cols-2 gap-3 mt-4">
        {modes.map((mode) => (
          <Card
            key={mode.id}
            onClick={() => startMode(mode.id)}
            className="min-w-0 min-h-[104px]"
            icon={<span className="text-3xl">{mode.emoji}</span>}
            title={mode.title}
            meta={mode.desc}
          />
        ))}
      </div>

      <PanelTitle className="mt-7">
        {L(lang, "Les règles", "The rules", "Les règles")}
      </PanelTitle>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
        {adjectiveRules.map((rule) => (
          <details key={rule.id} className="bg-surface text-ink border border-line rounded-2xl px-4 py-3 min-w-0">
            <summary className="font-semibold cursor-pointer break-words min-h-[44px]">
              {rule.emoji} {rule.titleFr}
            </summary>
            <p className="mt-2 font-semibold text-ink2 break-words">
              {L(lang, rule.darija, rule.english, rule.francais)}
            </p>
            <ul className="mt-2 space-y-1">
              {rule.examples.map((ex) => (
                <li key={ex} className="bg-surface2 rounded-xl px-3 py-1.5 font-bold break-words">
                  🇫🇷 {ex}
                </li>
              ))}
            </ul>
          </details>
        ))}
      </div>

      <h3 className="text-xl font-semibold mt-7 break-words flex items-center gap-2">
        {L(lang, "Kol l'adjectifs", "All adjectives", "Tous les adjectifs")} <CountPill>{filtered.length}</CountPill>
      </h3>
      <Field className="mt-3">
        <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder={L(lang, "9alleb 3la adjectif…", "Search an adjective…", "Chercher un adjectif…")}
        aria-label={L(lang, "9alleb", "Search", "Chercher")}
        autoCapitalize="off"
        autoCorrect="off"
        className="w-full min-w-0 rounded-xl border border-line bg-surface2 text-ink px-4 py-3 text-base font-bold"
        />
      </Field>
      <div className="flex gap-2 mt-3 overflow-x-auto no-scrollbar max-w-full pb-1">
        <button
          type="button"
          onClick={() => setGroupFilter("all")}
          className={`shrink-0 rounded-full px-3 py-2 min-h-[44px] font-semibold border-2 break-words ${
            groupFilter === "all"
              ? "bg-primary text-onPrimary border-transparent"
              : "bg-surface text-ink border-line"
          }`}
        >
          {L(lang, "Kolchi", "All", "Tout")}
        </button>
        {adjectiveGroups.map((group) => (
          <button
            key={group.id}
            type="button"
            onClick={() => setGroupFilter(group.id)}
            className={`shrink-0 rounded-full px-3 py-2 min-h-[44px] font-semibold border-2 break-words ${
              groupFilter === group.id
                ? "bg-primary text-onPrimary border-transparent"
                : "bg-surface text-ink border-line"
            }`}
          >
            {group.emoji} {group.titleFr}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <Empty className="mt-4">
          {L(lang, "Ma l9ina walo 😅 jarreb kelma okhra", "Nothing found 😅 try another word", "Rien trouvé 😅 essaie un autre mot")}
        </Empty>
      ) : (
        <Panel className="mt-3 py-1">
          <ul>
            {filtered.map((adj) => {
              const opposite = adj.oppositeId ? adjectiveById[adj.oppositeId] : undefined;
              const box = progress[adj.id]?.box ?? 0;
              return (
                <li key={adj.id}>
                  <Row
                    divider
                    onClick={() => {
                      setSelectedId(adj.id);
                      setView("detail");
                    }}
                    leading={<span className="text-2xl">{adj.emoji}</span>}
                    title={<>{adj.masc} / {adj.fem}{box >= 4 ? " ✓" : box > 0 ? ` · ${box}` : ""}</>}
                    meta={<>{adj.mascPlural} / {adj.femPlural} · {meaning(lang, adj)}</>}
                    trailing={
                      <span className="flex flex-col items-end gap-1">
                        <Pill>{placementLabel(lang, adj)}</Pill>
                        {opposite && <Pill>↔ {opposite.masc}</Pill>}
                      </span>
                    }
                  />
                </li>
              );
            })}
          </ul>
        </Panel>
      )}
    </div>
  );
}
