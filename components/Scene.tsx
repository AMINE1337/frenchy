"use client";

import { useEffect, useRef, useState } from "react";
import type { Dialogue, HelpLang } from "../lib/types";
import { normalizeFr } from "../lib/evaluate";
import { t } from "../lib/i18n";
import { ChunkyButton, Confetti, GhostButton, ProgressBar, Stars } from "./ui";
import { starsForScore } from "../lib/storage";

export function DialogueList({
  dialogues,
  lang,
  progress,
  onOpen,
}: {
  dialogues: Dialogue[];
  lang: HelpLang;
  progress: Record<string, { best: number; done: boolean }>;
  onOpen: (d: Dialogue) => void;
}) {
  return (
    <div>
      <h2 className="text-3xl font-black">💬 {t(lang, "dialogues")}</h2>
      <p className="font-semibold text-ink/70 mt-1">
        {lang === "darija"
          ? "Mohadatat 7a9i9iya: khtar ljawb s7i7 w kamel lhiwar!"
          : "Real conversations: pick the right reply and keep the chat going!"}
      </p>
      <div className="grid sm:grid-cols-2 gap-3 mt-5">
        {dialogues.map((d) => {
          const p = progress[d.id];
          return (
            <button
              key={d.id}
              type="button"
              onClick={() => onOpen(d)}
              className="btn-chunky text-left bg-white rounded-3xl p-4 shadow-card border-b-8"
              style={{ borderBottomColor: d.color }}
            >
              <div className="flex items-start justify-between">
                <span className="text-4xl">{d.emoji}</span>
                {p?.done && <Stars n={starsForScore(p.best)} size="text-base" />}
              </div>
              <div className="font-black text-lg mt-2">{d.titleFr}</div>
              <div className="font-semibold text-ink/60">{lang === "darija" ? d.titleDarija : d.titleEn}</div>
              {p?.done && (
                <div className="mt-1 font-extrabold text-leafdark">
                  ✓ {p.best}% {lang === "darija" ? "a7sen natija" : "best"}
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

interface Bubble {
  from: "npc" | "me";
  speaker?: string;
  fr: string;
  translation?: string;
}

export function DialoguePlayer({
  dialogue,
  lang,
  onFinish,
  onExit,
}: {
  dialogue: Dialogue;
  lang: HelpLang;
  onFinish: (r: { pct: number; xp: number }) => void;
  onExit: () => void;
}) {
  const [turnIdx, setTurnIdx] = useState(0);
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [showTranslation, setShowTranslation] = useState<Set<number>>(new Set());
  const [wrongPick, setWrongPick] = useState<number | null>(null);
  const [explanation, setExplanation] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [scoredTurns, setScoredTurns] = useState(0);
  const [attempted, setAttempted] = useState(false);
  const [built, setBuilt] = useState<string[]>([]);
  const [done, setDone] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const turn = dialogue.turns[turnIdx];
  const totalScored = dialogue.turns.filter((x) => x.kind !== "npc").length;

  // Auto-add npc bubbles and advance past them
  useEffect(() => {
    if (!turn || done) return;
    if (turn.kind === "npc") {
      const timer = setTimeout(() => {
        setBubbles((b) => [
          ...b,
          { from: "npc", speaker: turn.speaker, fr: turn.fr, translation: lang === "darija" ? turn.darija : turn.english },
        ]);
        setTurnIdx((i) => i + 1);
      }, 650);
      return () => clearTimeout(timer);
    }
  }, [turn, done, lang]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [bubbles, turnIdx, done]);

  useEffect(() => {
    if (turnIdx >= dialogue.turns.length && !done) setDone(true);
  }, [turnIdx, dialogue.turns.length, done]);

  const pct = scoredTurns > 0 ? Math.round((score / scoredTurns) * 100) : 100;
  const xp = Math.round((pct / 100) * 50) + 10;

  if (done) {
    return (
      <div className="anim-pop">
        {pct >= 70 && <Confetti />}
        <div className="text-center py-4">
          <div className="text-8xl anim-bounce-soft">{dialogue.emoji}</div>
          <h2 className="text-3xl font-black mt-3">{t(lang, "sessionDone")}</h2>
          <div className="mt-2"><Stars n={starsForScore(pct)} size="text-3xl" /></div>
          <p className="font-bold text-ink/80 mt-2">
            {pct}% · +{xp} XP ⭐
          </p>
        </div>

        <h3 className="font-black text-xl mt-4">📌 {t(lang, "keyPhrases")}</h3>
        <div className="grid gap-2 mt-3">
          {dialogue.keyPhrases.map((kp) => (
            <div key={kp.fr} className="bg-white rounded-2xl shadow-card px-4 py-3 flex flex-wrap gap-x-3 items-baseline">
              <span className="font-black">🇫🇷 {kp.fr}</span>
              <span className="font-semibold text-ink/70">{lang === "darija" ? kp.darija : kp.english}</span>
              <span className="font-semibold text-ink/40 text-sm">{lang === "darija" ? kp.english : kp.darija}</span>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center pb-8">
          <GhostButton
            onClick={() => {
              setTurnIdx(0);
              setBubbles([]);
              setScore(0);
              setScoredTurns(0);
              setBuilt([]);
              setExplanation(null);
              setDone(false);
            }}
          >
            🔁 {t(lang, "playAgain")}
          </GhostButton>
          <ChunkyButton color={dialogue.color} onClick={() => onFinish({ pct, xp })}>
            {t(lang, "continue")} →
          </ChunkyButton>
        </div>
      </div>
    );
  }

  const pickOption = (optIdx: number) => {
    if (!turn || turn.kind !== "choice") return;
    const opt = turn.options[optIdx];
    if (opt.correct) {
      if (!attempted) setScore((s) => s + 1);
      setScoredTurns((s) => s + 1);
      setBubbles((b) => [...b, { from: "me", fr: opt.text }]);
      setExplanation(null);
      setWrongPick(null);
      setAttempted(false);
      setTurnIdx((i) => i + 1);
    } else {
      setWrongPick(optIdx);
      setAttempted(true);
      setExplanation(lang === "darija" ? opt.whyDarija : opt.whyEn);
    }
  };

  const checkBuild = () => {
    if (!turn || turn.kind !== "build") return;
    const ok = normalizeFr(built.join(" ")) === normalizeFr(turn.answer);
    if (ok) {
      if (!attempted) setScore((s) => s + 1);
      setScoredTurns((s) => s + 1);
      setBubbles((b) => [...b, { from: "me", fr: turn.answer }]);
      setBuilt([]);
      setExplanation(null);
      setAttempted(false);
      setTurnIdx((i) => i + 1);
    } else {
      setAttempted(true);
      setExplanation(
        lang === "darija" ? "9rib! Jarreb tartib akhor 🦊" : "Close! Try a different order 🦊",
      );
    }
  };

  return (
    <div className="pb-10">
      <div className="flex items-center gap-3 mb-3">
        <button onClick={onExit} className="text-2xl font-black text-ink/50" aria-label="Exit">✕</button>
        <span className="text-3xl">{dialogue.emoji}</span>
        <div className="flex-1">
          <div className="font-black text-lg leading-tight">{dialogue.titleFr}</div>
          <div className="text-sm font-semibold text-ink/60">{lang === "darija" ? dialogue.introDarija : dialogue.introEn}</div>
        </div>
      </div>
      <ProgressBar value={totalScored ? scoredTurns / totalScored : 0} color={dialogue.color} />
      <p className="text-xs font-bold text-ink/40 mt-2">👆 {t(lang, "tapBubble")}</p>

      <div className="mt-4 space-y-3">
        {bubbles.map((b, i) => (
          <div key={i} className={`flex ${b.from === "me" ? "justify-end" : "justify-start"} anim-slide-up`}>
            <button
              type="button"
              onClick={() =>
                setShowTranslation((s) => {
                  const next = new Set(s);
                  if (next.has(i)) next.delete(i);
                  else next.add(i);
                  return next;
                })
              }
              className={`max-w-[82%] text-left rounded-3xl px-4 py-3 shadow-card ${
                b.from === "me"
                  ? "text-white rounded-br-md"
                  : "bg-white rounded-bl-md"
              }`}
              style={b.from === "me" ? { backgroundColor: dialogue.color } : undefined}
            >
              {b.speaker && <div className="text-xs font-extrabold uppercase tracking-wide opacity-60">{b.speaker}</div>}
              <div className="font-extrabold text-lg leading-snug">{b.fr}</div>
              {showTranslation.has(i) && b.translation && (
                <div className={`font-semibold mt-1 ${b.from === "me" ? "text-white/85" : "text-ink/60"}`}>{b.translation}</div>
              )}
            </button>
          </div>
        ))}
        {turn?.kind === "npc" && (
          <div className="flex justify-start">
            <div className="bg-white rounded-3xl rounded-bl-md px-4 py-3 shadow-card font-black text-ink/40 animate-pulse">•••</div>
          </div>
        )}
      </div>

      {turn?.kind === "choice" && (
        <div className="mt-6 anim-slide-up">
          <p className="font-black text-lg">🦊 {t(lang, "yourTurn")} {lang === "darija" ? turn.promptDarija : turn.promptEn}</p>
          <div className="grid gap-2.5 mt-3">
            {turn.options.map((opt, i) => (
              <button
                key={i}
                type="button"
                onClick={() => pickOption(i)}
                className={`btn-chunky text-left rounded-2xl border-[3px] px-5 py-4 font-extrabold text-lg bg-white ${
                  wrongPick === i ? "border-coral bg-[#FFE0E0] anim-shake" : "border-ink/10 hover:border-sky2"
                }`}
              >
                {opt.text}
              </button>
            ))}
          </div>
          {explanation && (
            <div className="mt-3 bg-[#FFE0E0] rounded-2xl px-4 py-3 font-bold text-[#8A2432] anim-pop">🦊 {explanation}</div>
          )}
        </div>
      )}

      {turn?.kind === "build" && (
        <div className="mt-6 anim-slide-up">
          <p className="font-black text-lg">🦊 {t(lang, "buildSentence")}: {lang === "darija" ? turn.promptDarija : turn.promptEn}</p>
          <div className="mt-3 min-h-[60px] rounded-2xl border-[3px] border-dashed border-ink/20 bg-white/60 p-3 flex flex-wrap gap-2 items-start">
            {built.map((tile, i) => (
              <button
                key={`${tile}-${i}`}
                type="button"
                onClick={() => setBuilt(built.filter((_, j) => j !== i))}
                className="btn-chunky text-white font-extrabold rounded-xl px-3 py-2"
                style={{ backgroundColor: dialogue.color }}
              >
                {tile}
              </button>
            ))}
            {built.length === 0 && <span className="text-ink/40 font-bold px-2 py-2">…</span>}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {turn.tiles.map((tile, i) => {
              const usedCount = built.filter((b) => b === tile).length;
              const occurrence = turn.tiles.slice(0, i + 1).filter((x) => x === tile).length;
              const used = occurrence <= usedCount;
              return (
                <button
                  key={`${tile}-${i}`}
                  type="button"
                  disabled={used}
                  onClick={() => setBuilt([...built, tile])}
                  className={`btn-chunky font-extrabold rounded-xl px-3 py-2 border-2 ${
                    used ? "bg-ink/10 text-transparent border-transparent" : "bg-white border-ink/15"
                  }`}
                >
                  {tile}
                </button>
              );
            })}
          </div>
          {explanation && (
            <div className="mt-3 bg-[#FFE0E0] rounded-2xl px-4 py-3 font-bold text-[#8A2432] anim-pop">{explanation}</div>
          )}
          <ChunkyButton className="mt-4 w-full" color={dialogue.color} disabled={built.length === 0} onClick={checkBuild}>
            {t(lang, "check")}
          </ChunkyButton>
        </div>
      )}
      <div ref={bottomRef} />
    </div>
  );
}
