"use client";

import { useState } from "react";
import type { GrammarLesson, HelpLang, VerbTable } from "../lib/types";
import { LEVEL_META, difficultyFor, grammarLevel, sortByLevel, type LearnerLevel } from "../lib/level";
import { conjugateExtended, masterVerbs, EXTENDED_TENSE_LABELS, type ExtendedTense } from "../data/verb-master";
import { verbConjugations } from "../data/verbs";
import { pick as L, t } from "../lib/i18n";
import { grammarFr } from "../data/fr-explain";
import { definitionsFr } from "../data/definitions-fr";
import { ChunkyButton, Confetti, FeedbackBanner, GhostButton, Mascot, ProgressBar, Stars } from "./ui";
import { starsForScore } from "../lib/storage";

const PRONOUNS = ["je", "tu", "il / elle", "nous", "vous", "ils / elles"];

export function GrammarList({
  lessons,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  verbTables: _verbTables, // legacy present-tense tables, superseded by verbConjugations
  lang,
  level = "A1",
  progress,
  onOpen,
  onExtra,
}: {
  lessons: GrammarLesson[];
  verbTables: VerbTable[];
  lang: HelpLang;
  level?: LearnerLevel;
  progress: Record<string, { best: number; done: boolean }>;
  onOpen: (l: GrammarLesson) => void;
  onExtra: (name: string) => void;
}) {
  const [openVerb, setOpenVerb] = useState<string | null>(null);
  const [tense, setTense] = useState<ExtendedTense>("present");
  const [showAll, setShowAll] = useState(false);
  const TENSES = (difficultyFor(level).tenses as ExtendedTense[]).map((id) => ({
    id, label: `${EXTENDED_TENSE_LABELS[id].fr} · ${EXTENDED_TENSE_LABELS[id].level}`,
  }));
  const ordered = sortByLevel(lessons, grammarLevel, level);
  const band = ordered.filter((l) => grammarLevel(l) === level);
  const visible = showAll ? ordered : band;
  return (
    <div>
      <h2 className="text-3xl font-black">📐 {t(lang, "grammar")}</h2>
      <p className="font-semibold text-ink/70 mt-1">
        {L(lang, "Dourous sghar w sahlin, b amtila w tamarin sghar.", "Short, friendly lessons with examples and quick practice.", "Des leçons courtes et simples, avec des exemples et des petits exercices.")}
      </p>
      <div className="flex items-center gap-2 mt-4 flex-wrap">
        <span className="rounded-full text-white font-black px-3 py-1.5" style={{ backgroundColor: LEVEL_META[level].color }}>{level}</span>
        <span className="font-bold text-ink/70 flex-1">{visible.length}/{lessons.length} {L(lang, "leçons", "lessons", "leçons")}</span>
        <button type="button" aria-pressed={showAll} onClick={() => setShowAll(!showAll)}
          className={`pressable rounded-full px-4 py-2 min-h-[44px] font-extrabold text-sm ${showAll ? "bg-ink text-cream" : "bg-paper shadow-card"}`}>
          {showAll ? L(lang, `Ghir ${level}`, `Only ${level}`, `Seulement ${level}`) : L(lang, "Kol niveaux", "All levels", "Tous les niveaux")}
        </button>
      </div>
      {visible.length === 0 && <p className="font-bold text-ink/70 text-center py-8">🦊 {L(lang, `Walo grammaire ${level} daba — chouf kol niveaux.`, `No ${level} grammar yet — show all levels.`, `Pas encore de grammaire ${level} — tous les niveaux.`)}</p>}
      <div className="grid sm:grid-cols-2 gap-3 mt-4">
        {visible.map((l, i) => {
          const p = progress[l.id];
          return (
            <button
              key={l.id}
              type="button"
              onClick={() => onOpen(l)}
              className="btn-chunky text-left bg-paper rounded-3xl p-4 shadow-card"
            >
              <div className="flex items-start justify-between">
                <span className="text-4xl">{l.emoji}</span>
                {p?.done ? (
                  <Stars n={starsForScore(p.best)} size="text-base" />
                ) : (
                  <span className="font-black text-ink/70">#{i + 1}</span>
                )}
              </div>
              <div className="font-black text-lg mt-2">{l.titleFr}{" "}
                <span className="text-[11px] rounded-full text-white px-2 py-0.5 align-middle" style={{ backgroundColor: LEVEL_META[grammarLevel(l)].color }}>{grammarLevel(l)}</span>
              </div>
              <div className="font-semibold text-ink/65 break-words">{L(lang, l.titleDarija, l.titleEn, grammarFr[l.id] ?? l.titleEn)}</div>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-3 gap-1.5 sm:gap-2 mt-6">
        <button type="button" onClick={() => onExtra("drill")} className="btn-chunky rounded-3xl bg-[#C62F3B] text-white font-black py-4">🔤<br />{L(lang, "Drill conjugaison", "Conjugation drill", "Exercices de conjugaison")}</button>
        <button type="button" onClick={() => onExtra("oral")} className="btn-chunky rounded-3xl bg-[#C75B12] text-white font-black py-4">🗣️<br />Français oral</button>
        <button type="button" onClick={() => onExtra("pronunciation")} className="btn-chunky rounded-3xl bg-sky2 text-white font-black py-4">👄<br />Prononciation</button>
      </div>

      <div className="grid grid-cols-2 gap-2 mt-3">
        <button type="button" onClick={() => onExtra("verbs")} className="btn-chunky rounded-3xl bg-[#C62F3B] text-white font-black py-4 px-2 break-words">⭐<br />Top 30 verbes — 3 temps<br /><span className="text-sm font-bold text-white/85">{L(lang, "5 f nhar × 6 iyam + kol les verbes (131)", "5 a day × 6 days + all 131 verbs", "5 par jour × 6 jours + les 131 verbes")}</span></button>
        <button type="button" onClick={() => onExtra("adjectives")} className="btn-chunky rounded-3xl bg-[#7C5CBF] text-white font-black py-4 px-2 break-words">🎨<br />{L(lang, "Adjectifs (100+)", "Adjectives (100+)", "Adjectifs (100+)")}</button>
      </div>

      <button type="button" onClick={() => onExtra("reading")} className="btn-chunky w-full mt-3 rounded-3xl bg-[#118AB2] text-white font-black py-4 px-3 break-words">
        📖 {L(lang, "Apprendre à lire · Nt3allem n9ra (sons, décodeur, mots pièges)", "Learn to read French (sounds, decoder, tricky words)", "Apprendre à lire (sons, décodeur, mots pièges)")}
      </button>
      <h3 className="font-black text-2xl mt-8">🔤 {L(lang, `Les verbes (${verbConjugations.length}) — temps dyal ${level}`, `Most-used verbs (${verbConjugations.length}) — ${level} tenses`, `Les verbes les plus utilisés (${verbConjugations.length}) — temps ${level}`)}</h3>
      <div className="flex gap-2 mt-3 overflow-x-auto no-scrollbar pb-1">
        {TENSES.map((tn) => (
          <button key={tn.id} type="button" onClick={() => setTense(tn.id)} className={`shrink-0 rounded-full px-4 py-2 font-extrabold ${tense === tn.id ? "bg-ink text-cream" : "bg-paper text-ink/70 shadow-card"}`}>
            {tn.label}
          </button>
        ))}
      </div>
      <div className="grid gap-2 mt-3 pb-4">
        {verbConjugations.map((v) => {
          const open = openVerb === v.verb;
          return (
            <div key={v.verb} className="bg-paper rounded-3xl shadow-card overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenVerb(open ? null : v.verb)}
                className="w-full flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3 text-left min-h-[52px]"
              >
                <span className="font-black text-xl">{v.verb}</span>
                <span className="font-semibold text-ink/65 min-w-0 break-words">{L(lang, v.darija, v.english, definitionsFr[v.verb] ?? v.english)}</span>
                <span className="text-xs font-black bg-bubble rounded-full px-2 py-0.5">{v.auxiliary} + {v.participle}</span>
                <span className="ml-auto font-black text-ink/70">{open ? "▲" : "▼"}</span>
              </button>
              {open && (
                <div className="px-4 pb-4 grid grid-cols-2 sm:grid-cols-3 gap-2 anim-slide-up">
                  {((tense === 'conditionnel' || tense === 'subjonctif') ? conjugateExtended(masterVerbs.find((m) => m.infinitive === v.verb) ?? masterVerbs[0], tense) : v.forms[tense]).map((form: string, i: number) => (
                    <div key={i} className="bg-bubble rounded-2xl px-3 py-2 text-center">
                      <div className="text-xs font-extrabold uppercase tracking-wide text-ink/70">{PRONOUNS[i]}</div>
                      <div className="font-black text-base sm:text-lg break-words">{form}</div>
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
          <button onClick={onExit} className="text-2xl font-black text-ink/70 min-w-[44px] min-h-[44px]" aria-label="Exit">✕</button>
          <div className="flex-1"><ProgressBar value={qIdx / total} color="#7C5CBF" /></div>
          <span className="font-extrabold text-ink/70">{qIdx + 1}/{total}</span>
        </div>
        <p className="font-extrabold text-ink/70 uppercase tracking-wide text-sm">
          {lesson.emoji} {lesson.titleFr}
        </p>
        <h3 className="text-2xl sm:text-3xl font-black mt-2 leading-snug">{q.q}</h3>
        <div className="grid gap-3 mt-6">
          {q.options.map((opt, i) => {
            const isAnswer = i === q.answer;
            const cls = !feedback
              ? "border-ink/10 bg-paper hover:border-grape"
              : isAnswer
                ? "border-leaf bg-good"
                : i === selected
                  ? "border-coral bg-bad anim-shake"
                  : "border-ink/10 bg-paper opacity-60";
            return (
              <button
                key={i}
                type="button"
                disabled={!!feedback}
                onClick={() => {
                  setSelected(i);
                  const ok = isAnswer;
                  if (ok) setCorrect((c) => c + 1);
                  setFeedback({ ok, detail: L(lang, q.whyDarija, q.whyEn, `La bonne réponse : « ${q.options[q.answer]} ». ${grammarFr[lesson.id] ?? ""}`) });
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
        <button onClick={onExit} className="text-2xl font-black text-ink/70 min-w-[44px] min-h-[44px]" aria-label="Exit">✕</button>
        <span className="text-4xl">{lesson.emoji}</span>
        <div>
          <h2 className="font-black text-2xl leading-tight">{lesson.titleFr}</h2>
          <div className="font-semibold text-ink/65">{L(lang, lesson.titleDarija, lesson.titleEn, "Expliqué en français facile 🇫🇷")}</div>
        </div>
      </div>

      <Mascot lang={lang} line={L(lang, lesson.introDarija, lesson.introEn, grammarFr[lesson.id] ?? lesson.introEn)} size="text-5xl" />

      {lesson.blocks.map((block, i) => (
        <section key={i} className="bg-paper rounded-3xl shadow-card p-4 sm:p-5 mt-4 anim-slide-up" style={{ animationDelay: `${i * 0.07}s` }}>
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
        <section className="bg-paper rounded-3xl shadow-card p-5 mt-4">
          <h3 className="font-black text-lg">{lesson.table.caption}</h3>
          <div className="mt-3 overflow-hidden rounded-2xl border-2 border-ink/10">
            {lesson.table.rows.map((row, i) => (
              <div key={i} className={`flex ${i % 2 ? "bg-bubble/60" : "bg-paper"}`}>
                <div className="flex-1 min-w-0 break-words px-3 sm:px-4 py-2.5 font-black">{row[0]}</div>
                <div className="flex-1 min-w-0 break-words px-3 sm:px-4 py-2.5 font-semibold text-ink/80">{row[1]}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      <ChunkyButton className="mt-6 w-full text-xl py-4" color="#7C5CBF" onClick={() => setPhase("practice")}>
        ✏️ {L(lang, "Daba tamarin sghar!", "Now quick practice!", "Maintenant, des petits exercices !")} ({total})
      </ChunkyButton>
    </div>
  );
}
