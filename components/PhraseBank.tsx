"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { HelpLang, Word } from "../lib/types";
import type { Question } from "../lib/evaluate";
import { checkTyped, meaningOf, normalizeFr, sample, shuffle } from "../lib/evaluate";
import { pick as L, t } from "../lib/i18n";
import { ChunkyButton, Confetti, FeedbackBanner, GhostButton, Mascot, ProgressBar } from "./ui";

/* ---------------- shared result ---------------- */

export function SessionResult({
  lang,
  emoji,
  title,
  lines,
  xp,
  celebrate,
  onDone,
  onAgain,
}: {
  lang: HelpLang;
  emoji: string;
  title: string;
  lines: string[];
  xp: number;
  celebrate?: boolean;
  onDone: () => void;
  onAgain?: () => void;
}) {
  return (
    <div className="anim-pop text-center py-6">
      {celebrate && <Confetti />}
      <div className="text-8xl anim-bounce-soft">{emoji}</div>
      <h2 className="text-3xl font-black mt-4">{title}</h2>
      <div className="mt-4 space-y-1 text-lg font-bold text-ink/80">
        {lines.map((l, i) => (
          <p key={i}>{l}</p>
        ))}
      </div>
      <div className="inline-block mt-5 bg-sun/30 border-2 border-sun rounded-3xl px-6 py-3 text-2xl font-black">
        +{xp} XP ⭐
      </div>
      <div className="mt-7 flex flex-col sm:flex-row gap-3 justify-center">
        {onAgain && <GhostButton onClick={onAgain}>🔁 {t(lang, "playAgain")}</GhostButton>}
        <ChunkyButton onClick={onDone}>{t(lang, "continue")} →</ChunkyButton>
      </div>
    </div>
  );
}

/* ---------------- flashcards ---------------- */

export function Flashcards({
  words,
  lang,
  color,
  onWord,
  onFinish,
  onExit,
}: {
  words: Word[];
  lang: HelpLang;
  color: string;
  onWord: (word: Word, known: boolean) => void;
  onFinish: (r: { known: number; total: number; xp: number }) => void;
  onExit: () => void;
}) {
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState(0);
  const [done, setDone] = useState(false);
  const word = words[idx];

  if (done) {
    const xp = known * 2 + (words.length - known);
    return (
      <SessionResult
        lang={lang}
        emoji="🃏"
        title={t(lang, "sessionDone")}
        lines={[
          `${known}/${words.length} ${L(lang, "kalemat 3reftihom", "words you knew", "mots que tu connais")}`,
          L(lang, "Li ma 3reftich ghadi yrj3ou f Moraja3a ↺", "The tricky ones will come back in Review ↺", "Les mots difficiles reviennent en Révision ↺"),
        ]}
        xp={xp}
        celebrate={known >= words.length * 0.7}
        onDone={() => onFinish({ known, total: words.length, xp })}
      />
    );
  }
  if (!word) return null;

  const answer = (isKnown: boolean) => {
    onWord(word, isKnown);
    if (isKnown) setKnown((k) => k + 1);
    setFlipped(false);
    if (idx + 1 >= words.length) setDone(true);
    else setIdx(idx + 1);
  };

  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <button onClick={onExit} className="text-2xl font-black text-ink/70 min-w-[44px] min-h-[44px]" aria-label="Exit">✕</button>
        <div className="flex-1"><ProgressBar value={idx / words.length} color={color} /></div>
        <span className="font-extrabold text-ink/70">{idx + 1}/{words.length}</span>
      </div>

      <div className="flip-wrap h-80 max-h-[70dvh] cursor-pointer select-none" role="button" tabIndex={0} aria-label={t(lang, "tapToFlip")} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setFlipped((f) => !f); } }} onClick={() => setFlipped((f) => !f)}>
        <div className={`flip-inner h-full ${flipped ? "flipped" : ""}`}>
          <div
            className="flip-face rounded-4xl shadow-card flex flex-col items-center justify-center p-6 text-white"
            style={{ backgroundColor: color }}
          >
            <div className="text-sm font-extrabold uppercase tracking-widest opacity-80">Français</div>
            <div className="text-3xl sm:text-5xl font-black text-center mt-3 break-words max-w-full">{word.fr}</div>
            <div className="mt-6 bg-white/25 rounded-full px-4 py-1 font-bold">👆 {t(lang, "tapToFlip")}</div>
          </div>
          <div className="flip-face flip-back rounded-4xl shadow-card bg-paper flex flex-col items-center justify-center p-6 text-center border-4" style={{ borderColor: color }}>
            <div className="text-2xl sm:text-3xl font-black break-words">{meaningOf(word, lang)}</div>
            <div className="text-ink/65 font-bold mt-1 break-words">{lang === "francais" ? "🇫🇷 en français facile" : lang === "darija" ? word.english : word.darija}</div>
            <div className="mt-5 bg-bubble rounded-2xl px-4 py-3">
              <div className="font-extrabold text-lg">🇫🇷 {word.exampleFr}</div>
              <div className="text-ink/70 font-semibold">{word.exampleEn}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 mt-5">
        <ChunkyButton color="#D63A3A" onClick={() => answer(false)}>{t(lang, "reviewAgain")}</ChunkyButton>
        <ChunkyButton color="#178A4C" onClick={() => answer(true)}>{t(lang, "iKnow")}</ChunkyButton>
      </div>
    </div>
  );
}

/* ---------------- quiz ---------------- */

interface Feedback {
  ok: boolean;
  detail: string;
}

export function QuizSession({
  questions,
  lang,
  color,
  bonusXp = 0,
  onWord,
  onMistake,
  onFinish,
  onExit,
}: {
  questions: Question[];
  lang: HelpLang;
  color: string;
  bonusXp?: number;
  onWord: (word: Word, correct: boolean) => void;
  onMistake?: (m: { prompt: string; yourAnswer: string; correct: string; wordId: string; categoryId: string }) => void;
  onFinish: (r: { correct: number; total: number; xp: number }) => void;
  onExit: () => void;
}) {
  const [idx, setIdx] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [typed, setTyped] = useState("");
  const [built, setBuilt] = useState<string[]>([]);
  const [done, setDone] = useState(false);
  const q = questions[idx];

  const total = questions.length;
  const xp = correct * 10 + (correct === total && total > 0 ? 20 : 0) + bonusXp;

  if (done) {
    const pct = total ? Math.round((correct / total) * 100) : 0;
    return (
      <SessionResult
        lang={lang}
        emoji={pct >= 80 ? "🏆" : pct >= 50 ? "🎉" : "🦊"}
        title={t(lang, "sessionDone")}
        lines={[
          `${correct}/${total} ${L(lang, "jawb s7i7", "correct", "bonnes réponses")} (${pct}%)`,
          pct === 100
            ? L(lang, "Perfect! +20 XP bonus 🌟", "Perfect! +20 XP bonus 🌟", "Parfait ! +20 XP 🌟")
            : L(lang, "Kammel, rak ghadi mzyan!", "Keep going, you're doing great!", "Continue, tu avances bien !"),
        ]}
        xp={xp}
        celebrate={pct >= 70}
        onDone={() => onFinish({ correct, total, xp })}
      />
    );
  }
  if (!q) return null;

  const submit = (ok: boolean, detail: string, yourAnswer = "") => {
    if (feedback) return;
    onWord(q.word, ok);
    if (!ok && onMistake) {
      const prompt = q.kind === "mc" ? (q.promptFr ?? q.promptMeaning ?? q.word.fr) : q.kind === "typing" ? q.promptMeaning : q.kind === "blank" ? q.sentence : q.hintEn;
      const correct = q.kind === "typing" ? q.word.fr : q.answer;
      onMistake({ prompt, yourAnswer, correct, wordId: q.word.id, categoryId: q.word.categoryId });
    }
    if (ok) setCorrect((c) => c + 1);
    setFeedback({ ok, detail });
  };

  const next = () => {
    setFeedback(null);
    setSelected(null);
    setTyped("");
    setBuilt([]);
    if (idx + 1 >= total) setDone(true);
    else setIdx(idx + 1);
  };

  const optionClass = (opt: string, answer: string) => {
    if (!feedback) return selected === opt ? "border-sky2 bg-sky2/10" : "border-ink/10 bg-paper hover:border-sky2";
    if (opt === answer) return "border-leaf bg-good";
    if (opt === selected) return "border-coral bg-bad anim-shake";
    return "border-ink/10 bg-paper opacity-60";
  };

  return (
    <div className="pb-28">
      <div className="flex items-center gap-3 mb-5">
        <button onClick={onExit} className="text-2xl font-black text-ink/70 min-w-[44px] min-h-[44px]" aria-label="Exit">✕</button>
        <div className="flex-1"><ProgressBar value={idx / total} color={color} /></div>
        <span className="font-extrabold">❤️ {Math.max(0, 3 - (idx - correct))}</span>
        <span className="font-extrabold text-ink/70">{idx + 1}/{total}</span>
      </div>

      <div key={idx} className="anim-slide-up">
        {q.kind === "mc" && (
          <>
            <p className="font-extrabold text-ink/70 uppercase tracking-wide text-sm">
              {q.promptFr ? t(lang, "whatMeans") : t(lang, "howSay")}
            </p>
            <h3 className="text-2xl sm:text-4xl font-black mt-2 break-words">{q.promptFr ?? q.promptMeaning}</h3>
            <div className="grid gap-3 mt-6">
              {q.options.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  disabled={!!feedback}
                  onClick={() => {
                    setSelected(opt);
                    submit(opt === q.answer, opt === q.answer ? "" : `${t(lang, "correctAnswer")}: ${q.answer}`, opt);
                  }}
                  className={`text-left rounded-2xl border-[3px] px-5 py-4 font-extrabold text-lg transition ${optionClass(opt, q.answer)}`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </>
        )}

        {q.kind === "typing" && (
          <>
            <p className="font-extrabold text-ink/70 uppercase tracking-wide text-sm">{t(lang, "howSay")}</p>
            <h3 className="text-2xl sm:text-4xl font-black mt-2 break-words">{q.promptMeaning}</h3>
            <p className="mt-2 font-semibold text-ink/70">
              {L(lang, "Bla accents? Ma chi mouchkil, ghadi nwerrik lktaba s7i7a.", "No accents? No problem, we'll show the correct spelling.", "Sans accents ? Pas de problème, on te montre la bonne écriture.")}
            </p>
            <input
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && typed.trim() && !feedback) {
                  const r = checkTyped(typed, q.word.fr);
                  submit(r.correct, r.correct && !r.exact ? `✍️ ${q.word.fr}` : r.correct ? "" : `${t(lang, "correctAnswer")}: ${q.word.fr}`, typed);
                }
              }}
              placeholder={t(lang, "typeFrench")}
              autoCapitalize="none"
              autoCorrect="off"
              className="mt-6 w-full rounded-2xl border-[3px] border-ink/15 bg-paper px-5 py-4 text-xl font-extrabold outline-none focus:border-sky2"
            />
            {!feedback && (
              <ChunkyButton
                className="mt-4 w-full"
                color={color}
                disabled={!typed.trim()}
                onClick={() => {
                  const r = checkTyped(typed, q.word.fr);
                  submit(r.correct, r.correct && !r.exact ? `✍️ ${q.word.fr}` : r.correct ? "" : `${t(lang, "correctAnswer")}: ${q.word.fr}`, typed);
                }}
              >
                {t(lang, "check")}
              </ChunkyButton>
            )}
          </>
        )}

        {q.kind === "blank" && (
          <>
            <p className="font-extrabold text-ink/70 uppercase tracking-wide text-sm">{t(lang, "fillBlank")}</p>
            <h3 className="text-2xl sm:text-3xl font-black mt-3 leading-snug">{q.sentence}</h3>
            <p className="mt-2 font-semibold text-ink/65">{lang === "francais" ? q.word.definitionFr : q.word.exampleEn}</p>
            <div className="grid grid-cols-2 gap-3 mt-6">
              {q.options.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  disabled={!!feedback}
                  onClick={() => {
                    setSelected(opt);
                    submit(opt === q.answer, opt === q.answer ? q.word.exampleFr : `${t(lang, "correctAnswer")}: ${q.word.exampleFr}`, opt);
                  }}
                  className={`rounded-2xl border-[3px] px-4 py-4 font-extrabold text-lg transition ${optionClass(opt, q.answer)}`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </>
        )}

        {q.kind === "build" && (
          <>
            <p className="font-extrabold text-ink/70 uppercase tracking-wide text-sm">{t(lang, "buildSentence")}</p>
            <h3 className="text-2xl font-black mt-2">“{q.hintEn}”</h3>
            <div className="mt-5 min-h-[64px] rounded-2xl border-[3px] border-dashed border-ink/20 bg-paper/60 p-3 flex flex-wrap gap-2 items-start">
              {built.map((tile, i) => (
                <button
                  key={`${tile}-${i}`}
                  type="button"
                  disabled={!!feedback}
                  onClick={() => setBuilt(built.filter((_, j) => j !== i))}
                  className="btn-chunky bg-sky2 text-white font-extrabold rounded-xl px-3 py-2"
                >
                  {tile}
                </button>
              ))}
              {built.length === 0 && (
                <span className="text-ink/70 font-bold px-2 py-2">
                  {L(lang, "9iss lkalemat b tartib…", "Tap the words in order…", "Touche les mots dans l'ordre…")}
                </span>
              )}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {q.tiles.map((tile, i) => {
                const usedCount = built.filter((b) => b === tile).length;
                const totalCount = q.tiles.filter((x) => x === tile).length;
                const occurrence = q.tiles.slice(0, i + 1).filter((x) => x === tile).length;
                const used = occurrence <= usedCount && usedCount <= totalCount;
                return (
                  <button
                    key={`${tile}-${i}`}
                    type="button"
                    disabled={used || !!feedback}
                    onClick={() => setBuilt([...built, tile])}
                    className={`btn-chunky font-extrabold rounded-xl px-3 py-2 border-2 ${
                      used ? "bg-ink/10 text-transparent border-transparent" : "bg-paper border-ink/15"
                    }`}
                  >
                    {tile}
                  </button>
                );
              })}
            </div>
            {!feedback && (
              <ChunkyButton
                className="mt-5 w-full"
                color={color}
                disabled={built.length === 0}
                onClick={() => {
                  const ok = normalizeFr(built.join(" ")) === normalizeFr(q.answer);
                  submit(ok, ok ? "" : `${t(lang, "correctAnswer")}: ${q.answer}`, built.join(" "));
                }}
              >
                {t(lang, "check")}
              </ChunkyButton>
            )}
          </>
        )}
      </div>

      {feedback && (
        <FeedbackBanner
          ok={feedback.ok}
          title={feedback.ok ? t(lang, "correct") : t(lang, "wrong")}
          detail={feedback.detail || undefined}
          onContinue={next}
          continueLabel={t(lang, "continue")}
        />
      )}
    </div>
  );
}

/* ---------------- match game ---------------- */

interface Tile {
  key: string;
  wordId: string;
  label: string;
  side: "fr" | "meaning";
}

export function MatchGame({
  words,
  lang,
  color,
  best,
  onWord,
  onFinish,
  onExit,
}: {
  words: Word[];
  lang: HelpLang;
  color: string;
  best?: number;
  onWord: (word: Word, correct: boolean) => void;
  onFinish: (r: { seconds: number; xp: number }) => void;
  onExit: () => void;
}) {
  const pairs = useMemo(() => sample(words, Math.min(6, words.length)), [words]);
  const [tiles] = useState<Tile[]>(() =>
    shuffle([
      ...pairs.map((w) => ({ key: `fr-${w.id}`, wordId: w.id, label: w.fr, side: "fr" as const })),
      ...pairs.map((w) => ({ key: `m-${w.id}`, wordId: w.id, label: meaningOf(w, lang), side: "meaning" as const })),
    ]),
  );
  const [selected, setSelected] = useState<Tile | null>(null);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [wrongKey, setWrongKey] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [done, setDone] = useState(false);
  const startRef = useRef(Date.now());

  useEffect(() => {
    if (done) return;
    const id = setInterval(() => setSeconds(Math.floor((Date.now() - startRef.current) / 1000)), 500);
    return () => clearInterval(id);
  }, [done]);

  const xp = Math.max(10, 40 - Math.floor(seconds / 3) - mistakes * 2);

  if (done) {
    const isBest = best === undefined || seconds < best;
    return (
      <SessionResult
        lang={lang}
        emoji="⚡"
        title={t(lang, "sessionDone")}
        lines={[
          `⏱️ ${seconds}s${isBest ? (L(lang, " — a7sen wa9t jdid! 🏅", " — new best time! 🏅", " — nouveau meilleur temps ! 🏅")) : ` · ${t(lang, "bestTime")}: ${best}s`}`,
          `${mistakes} ${L(lang, "ghalat", "mistakes", "erreurs")}`,
        ]}
        xp={xp}
        celebrate
        onDone={() => onFinish({ seconds, xp })}
      />
    );
  }

  const tap = (tile: Tile) => {
    if (matched.has(tile.wordId)) return;
    if (!selected) {
      setSelected(tile);
      return;
    }
    if (selected.key === tile.key) {
      setSelected(null);
      return;
    }
    const word = pairs.find((w) => w.id === tile.wordId)!;
    if (selected.wordId === tile.wordId && selected.side !== tile.side) {
      onWord(word, true);
      const nextMatched = new Set(matched);
      nextMatched.add(tile.wordId);
      setMatched(nextMatched);
      setSelected(null);
      if (nextMatched.size >= pairs.length) {
        setSeconds(Math.floor((Date.now() - startRef.current) / 1000));
        setDone(true);
      }
    } else {
      onWord(word, false);
      setMistakes((m) => m + 1);
      setWrongKey(tile.key);
      setTimeout(() => setWrongKey(null), 500);
      setSelected(null);
    }
  };

  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <button onClick={onExit} className="text-2xl font-black text-ink/70 min-w-[44px] min-h-[44px]" aria-label="Exit">✕</button>
        <div className="flex-1"><ProgressBar value={matched.size / pairs.length} color={color} /></div>
        <span className="font-extrabold">⏱️ {seconds}s</span>
        {best !== undefined && <span className="font-bold text-ink/70">{t(lang, "bestTime")} {best}s</span>}
      </div>
      <Mascot lang={lang} line={L(lang, "L9a lkalma w tarjamatha! ⚡", "Match each word with its meaning! ⚡", "Trouve le mot et son explication simple ! ⚡")} size="text-5xl" />
      <div className="grid grid-cols-2 min-[420px]:grid-cols-3 gap-2 sm:gap-2.5 mt-5">
        {tiles.map((tile) => {
          const isMatched = matched.has(tile.wordId);
          const isSelected = selected?.key === tile.key;
          return (
            <button
              key={tile.key}
              type="button"
              disabled={isMatched}
              onClick={() => tap(tile)}
              style={isSelected ? { backgroundColor: color } : undefined}
              className={`min-h-[76px] rounded-2xl border-[3px] px-2 py-3 font-extrabold text-sm sm:text-base leading-tight transition ${
                isMatched
                  ? "bg-good border-leaf text-leafdark opacity-70 scale-95"
                  : isSelected
                    ? "text-white border-transparent"
                    : tile.side === "fr"
                      ? "bg-paper border-ink/15"
                      : "bg-bubble border-sun/60"
              } ${wrongKey === tile.key ? "anim-shake border-coral bg-bad" : ""}`}
            >
              {isMatched ? "✓ " : ""}{tile.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
