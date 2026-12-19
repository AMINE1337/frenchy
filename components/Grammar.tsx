"use client";

import { useState } from "react";
import type { GrammarLesson, HelpLang, VerbTable } from "../lib/types";
import { t } from "../lib/i18n";
import { ChunkyButton, Confetti, FeedbackBanner, GhostButton, Mascot, ProgressBar, Stars } from "./ui";
import { starsForScore } from "../lib/storage";

const PRONOUNS = ["je", "tu", "il / elle", "nous", "vous", "ils / elles"];

export function GrammarList({
  lessons,
  verbTables,
  lang,
  progress,
  onOpen,
}: {
  lessons: GrammarLesson[];
  verbTables: VerbTable[];
  lang: HelpLang;
  progress: Record<string, { best: number; done: boolean }>;
  onOpen: (l: GrammarLesson) => void;
}) {
  const [openVerb, setOpenVerb] = useState<string | null>(null);
  return (
    <div>
      <h2 className="text-3xl font-black">📐 {t(lang, "grammar")}</h2>
      <p className="font-semibold text-ink/70 mt-1">
        {lang === "darija"
          ? "Dourous sghar w sahlin, b amtila w tamarin sghar."
          : "Short, friendly lessons with examples and quick practice."}
      </p>
      <div className="grid sm:grid-cols-2 gap-3 mt-5">
        {lessons.map((l, i) => {
          const p = progress[l.id];
          return (
            <button
              key={l.id}
              type="button"
              onClick={() => onOpen(l)}
              className="btn-chunky text-left bg-white rounded-3xl p-4 shadow-card"
            >
              <div className="flex items-start justify-between">
                <span className="text-4xl">{l.emoji}</span>
                {p?.done ? (
                  <Stars n={starsForScore(p.best)} size="text-base" />
                ) : (
                  <span className="font-black text-ink/30">#{i + 1}</span>
                )}
              </div>
              <div className="font-black text-lg mt-2">{l.titleFr}</div>
              <div className="font-semibold text-ink/60">{lang === "darija" ? l.titleDarija : l.titleEn}</div>
            </button>
          );
        })}
      </div>

      <h3 className="font-black text-2xl mt-8">🔤 {t(lang, "verbTables")}</h3>
      <div className="grid gap-2 mt-3 pb-4">
        {verbTables.map((v) => {
          const open = openVerb === v.verb;
          return (
            <div key={v.verb} className="bg-white rounded-3xl shadow-card overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenVerb(open ? null : v.verb)}
                className="w-full flex items-center gap-3 px-4 py-3 text-left"
              >
                <span className="font-black text-xl">{v.verb}</span>
                <span className="font-semibold text-ink/60">{lang === "darija" ? v.darija : v.english}</span>
                <span className="ml-auto font-black text-ink/40">{open ? "▲" : "▼"}</span>
              </button>
              {open && (
                <div className="px-4 pb-4 grid grid-cols-2 sm:grid-cols-3 gap-2 anim-slide-up">
                  {v.forms.map((form, i) => (
                    <div key={i} className="bg-bubble rounded-2xl px-3 py-2 text-center">
                      <div className="text-xs font-extrabold uppercase tracking-wide text-ink/50">{PRONOUNS[i]}</div>
                      <div className="font-black text-lg">{form}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function GrammarPlayer({
  lesson,
  lang,
  onFinish,
  onExit,
}: {
  lesson: GrammarLesson;
  lang: HelpLang;
  onFinish: (r: { pct: number; xp: number }) => void;
  onExit: () => void;
}) {
  const [phase, setPhase] = useState<"lesson" | "practice" | "done">("lesson");
  const [qIdx, setQIdx] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; detail: string } | null>(null);

  const total = lesson.questions.length;
  const pct = total ? Math.round((correct / total) * 100) : 100;
  const xp = correct * 10 + 10;

  if (phase === "done") {
    return (
      <div className="anim-pop text-center py-6">
        {pct >= 70 && <Confetti />}
        <div className="text-8xl anim-bounce-soft">{lesson.emoji}</div>
        <h2 className="text-3xl font-black mt-4">{t(lang, "sessionDone")}</h2>
        <div className="mt-2"><Stars n={starsForScore(pct)} size="text-3xl" /></div>
        <p className="font-bold text-ink/80 mt-2">{correct}/{total} ({pct}%)</p>
        <div className="inline-block mt-4 bg-sun/30 border-2 border-sun rounded-3xl px-6 py-3 text-2xl font-black">
          +{xp} XP ⭐
        </div>
        <div className="mt-7 flex flex-col sm:flex-row gap-3 justify-center">
          <GhostButton
            onClick={() => {
              setPhase("lesson");
              setQIdx(0);
              setCorrect(0);
              setSelected(null);
              setFeedback(null);
            }}
          >
            🔁 {t(lang, "playAgain")}
          </GhostButton>
          <ChunkyButton onClick={() => onFinish({ pct, xp })}>{t(lang, "continue")} →</ChunkyButton>
        </div>
      </div>
    );
  }

  if (phase === "practice") {
    const q = lesson.questions[qIdx];
    return (
      <div className="pb-28">
        <div className="flex items-center gap-3 mb-5">
          <button onClick={onExit} className="text-2xl font-black text-ink/50" aria-label="Exit">✕</button>
          <div className="flex-1"><ProgressBar value={qIdx / total} color="#7C5CBF" /></div>
          <span className="font-extrabold text-ink/60">{qIdx + 1}/{total}</span>
        </div>
        <p className="font-extrabold text-ink/60 uppercase tracking-wide text-sm">
          {lesson.emoji} {lesson.titleFr}
        </p>
        <h3 className="text-2xl sm:text-3xl font-black mt-2 leading-snug">{q.q}</h3>
        <div className="grid gap-3 mt-6">
          {q.options.map((opt, i) => {
            const isAnswer = i === q.answer;
            const cls = !feedback
              ? "border-ink/10 bg-white hover:border-grape"
              : isAnswer
                ? "border-leaf bg-[#D9F7E3]"
                : i === selected
                  ? "border-coral bg-[#FFE0E0] anim-shake"
                  : "border-ink/10 bg-white opacity-60";
            return (
              <button
                key={i}
                type="button"
                disabled={!!feedback}
                onClick={() => {
                  setSelected(i);
                  const ok = isAnswer;
                  if (ok) setCorrect((c) => c + 1);
                  setFeedback({ ok, detail: lang === "darija" ? q.whyDarija : q.whyEn });
                }}
                className={`text-left rounded-2xl border-[3px] px-5 py-4 font-extrabold text-lg transition ${cls}`}
              >
                {opt}
              </button>
            );
          })}
        </div>
        {feedback && (
          <FeedbackBanner
            ok={feedback.ok}
            title={feedback.ok ? t(lang, "correct") : t(lang, "wrong")}
            detail={feedback.detail}
            continueLabel={t(lang, "continue")}
            onContinue={() => {
              setFeedback(null);
              setSelected(null);
              if (qIdx + 1 >= total) setPhase("done");
              else setQIdx(qIdx + 1);
            }}
          />
        )}
      </div>
    );
  }

  return (
    <div className="pb-10">
      <div className="flex items-center gap-3 mb-4">
        <button onClick={onExit} className="text-2xl font-black text-ink/50" aria-label="Exit">✕</button>
        <span className="text-4xl">{lesson.emoji}</span>
        <div>
          <h2 className="font-black text-2xl leading-tight">{lesson.titleFr}</h2>
          <div className="font-semibold text-ink/60">{lang === "darija" ? lesson.titleDarija : lesson.titleEn}</div>
        </div>
      </div>

      <Mascot lang={lang} line={lang === "darija" ? lesson.introDarija : lesson.introEn} size="text-5xl" />

      {lesson.blocks.map((block, i) => (
        <section key={i} className="bg-white rounded-3xl shadow-card p-5 mt-4 anim-slide-up" style={{ animationDelay: `${i * 0.07}s` }}>
          <h3 className="font-black text-lg">{block.heading}</h3>
          <ul className="mt-2 space-y-1.5">
            {block.lines.map((line, j) => (
              <li key={j} className="font-semibold text-ink/85 text-[17px] leading-snug">
                {line}
              </li>
            ))}
          </ul>
        </section>
      ))}

      {lesson.table && (
        <section className="bg-white rounded-3xl shadow-card p-5 mt-4">
          <h3 className="font-black text-lg">{lesson.table.caption}</h3>
          <div className="mt-3 overflow-hidden rounded-2xl border-2 border-ink/10">
            {lesson.table.rows.map((row, i) => (
              <div key={i} className={`flex ${i % 2 ? "bg-bubble/60" : "bg-white"}`}>
                <div className="flex-1 px-4 py-2.5 font-black">{row[0]}</div>
                <div className="flex-1 px-4 py-2.5 font-semibold text-ink/80">{row[1]}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      <ChunkyButton className="mt-6 w-full text-xl py-4" color="#7C5CBF" onClick={() => setPhase("practice")}>
        ✏️ {lang === "darija" ? "Daba tamarin sghar!" : "Now quick practice!"} ({total})
      </ChunkyButton>
    </div>
  );
}
