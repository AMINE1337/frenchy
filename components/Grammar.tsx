"use client";

import { useState } from "react";
import type { GrammarLesson, HelpLang, VerbTable } from "../lib/types";
import { difficultyFor, grammarLevel, sortByLevel, type LearnerLevel } from "../lib/level";
import { conjugateExtended, masterVerbs, EXTENDED_TENSE_LABELS, type ExtendedTense } from "../data/verb-master";
import { verbConjugations } from "../data/verbs";
import { pick as L, t } from "../lib/i18n";
import { grammarFr } from "../data/fr-explain";
import { definitionsFr } from "../data/definitions-fr";
import { Btn, Card, Confetti, Empty, FeedbackBanner, Figure, Heading, Mascot, Meta, Panel, PanelTitle, Pill, Progress, Row, Segmented, Stars } from "./ui";
import { starsForScore } from "../lib/storage";
import { grammarCategories } from "../data/lessons-expand";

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
  const [openCat, setOpenCat] = useState<string | null>(null);
  const byId = new Map(lessons.map((l) => [l.id, l]));
  const groups = grammarCategories
    .map((g) => ({ ...g, items: g.lessonIds.map((id) => byId.get(id)).filter((l): l is GrammarLesson => !!l && (showAll || grammarLevel(l) === level)) }))
    .filter((g) => g.items.length > 0);
  return (
    <div>
      <Heading title={`📐 ${t(lang, "grammar")}`} subtitle={L(lang, "Dourous sghar w sahlin, b amtila w tamarin sghar.", "Short, friendly lessons with examples and quick practice.", "Des leçons courtes et simples, avec des exemples et des petits exercices.")} />
      <div className="flex items-center gap-2 mt-4 flex-wrap">
        <Pill>{level}</Pill>
        <Meta className="flex-1">{visible.length}/{lessons.length} {L(lang, "leçons", "lessons", "leçons")}</Meta>
        <Btn variant={showAll ? "primary" : "secondary"} onClick={() => setShowAll(!showAll)}>
          {showAll ? L(lang, `Ghir ${level}`, `Only ${level}`, `Seulement ${level}`) : L(lang, "Kol niveaux", "All levels", "Tous les niveaux")}
        </Btn>
      </div>
      {visible.length === 0 && <Empty title={L(lang, `Walo grammaire ${level} daba — chouf kol niveaux.`, `No ${level} grammar yet — show all levels.`, `Pas encore de grammaire ${level} — tous les niveaux.`)} />}
      <div className="grid gap-3 mt-4">
        {groups.map((g) => {
          const open = openCat === g.id || groups.length <= 2;
          const doneCount = g.items.filter((l) => progress[l.id]?.done).length;
          return (
            <Panel key={g.id} className="overflow-hidden">
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setOpenCat(open ? null : g.id)}
                className="w-full text-left flex items-center gap-3 min-w-0"
              >
                <span className="text-3xl shrink-0" aria-hidden>{g.emoji}</span>
                <span className="flex-1 min-w-0">
                  <span className="block font-semibold text-lg leading-tight break-words">
                    {L(lang, g.titleDarija, g.titleEn, g.titleFr)}
                  </span>
                  <Meta>{g.items.length} {L(lang, "doros", "lessons", "leçons")} · ✓ {doneCount}</Meta>
                </span>
                <span className="text-2xl shrink-0" aria-hidden>{open ? "▾" : "▶️"}</span>
              </button>
              {open && (
                <div className="divide-y divide-line mt-2">
                  {g.items.map((l) => {
                    const p = progress[l.id];
                    return (
                      <Row
                        key={l.id}
                        onClick={() => onOpen(l)}
                        leading={<span className="text-2xl">{l.emoji}</span>}
                        title={<>{l.titleFr} <Pill>{grammarLevel(l)}</Pill></>}
                        meta={L(lang, l.titleDarija, l.titleEn, grammarFr[l.id] ?? l.titleEn)}
                        trailing={p?.done ? <Stars n={starsForScore(p.best)} size="text-base" /> : <span aria-hidden className="text-muted">›</span>}
                      />
                    );
                  })}
                </div>
              )}
            </Panel>
          );
        })}
      </div>

      <div className="grid grid-cols-3 gap-1.5 sm:gap-2 mt-6">
        <Card onClick={() => onExtra("drill")} className="text-center font-semibold py-4">🔤<br />{L(lang, "Drill conjugaison", "Conjugation drill", "Exercices de conjugaison")}</Card>
        <Card onClick={() => onExtra("oral")} className="text-center font-semibold py-4">🗣️<br />Français oral</Card>
        <Card onClick={() => onExtra("pronunciation")} className="text-center font-semibold py-4">👄<br />Prononciation</Card>
      </div>

      <div className="grid grid-cols-2 gap-2 mt-3">
        <Card onClick={() => onExtra("verbs")} className="text-center font-semibold py-4 px-2 break-words">⭐<br />Top 30 verbes — 3 temps<br /><span className="text-sm font-semibold text-muted">{L(lang, "5 f nhar × 6 iyam + kol les verbes (131)", "5 a day × 6 days + all 131 verbs", "5 par jour × 6 jours + les 131 verbes")}</span></Card>
        <Card onClick={() => onExtra("adjectives")} className="text-center font-semibold py-4 px-2 break-words">🎨<br />{L(lang, "Adjectifs (100+)", "Adjectives (100+)", "Adjectifs (100+)")}</Card>
      </div>

      <Card onClick={() => onExtra("reading")} className="w-full mt-3 text-center font-semibold break-words">
        📖 {L(lang, "Apprendre à lire · Nt3allem n9ra (sons, décodeur, mots pièges)", "Learn to read French (sounds, decoder, tricky words)", "Apprendre à lire (sons, décodeur, mots pièges)")}
      </Card>
      <Panel className="mt-8">
        <PanelTitle>🔤 {L(lang, `Les verbes (${verbConjugations.length}) — temps dyal ${level}`, `Most-used verbs (${verbConjugations.length}) — ${level} tenses`, `Les verbes les plus utilisés (${verbConjugations.length}) — temps ${level}`)}</PanelTitle>
        <Segmented options={TENSES.map((tn) => ({ value: tn.id, label: tn.label }))} value={tense} onChange={(v) => setTense(v as ExtendedTense)} />
      </Panel>
      <div className="grid gap-2 mt-3 pb-4">
        {verbConjugations.map((v) => {
          const open = openVerb === v.verb;
          return (
            <Row key={v.verb} className="bg-surface rounded-2xl overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenVerb(open ? null : v.verb)}
                className="w-full flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3 text-left min-h-[52px]"
              >
                <span className="font-semibold text-xl">{v.verb}</span>
                <span className="font-semibold text-muted min-w-0 break-words">{L(lang, v.darija, v.english, definitionsFr[v.verb] ?? v.english)}</span>
                <Pill>{v.auxiliary} + {v.participle}</Pill>
                <span className="ml-auto font-semibold text-muted">{open ? "▲" : "▼"}</span>
              </button>
              {open && (
                <div className="px-4 pb-4 grid grid-cols-2 sm:grid-cols-3 gap-2 anim-slide-up">
                  {((tense === 'conditionnel' || tense === 'subjonctif') ? conjugateExtended(masterVerbs.find((m) => m.infinitive === v.verb) ?? masterVerbs[0], tense) : v.forms[tense]).map((form: string, i: number) => (
                    <div key={i} className="bg-surface2 rounded-2xl px-3 py-2 text-center">
                      <div className="text-xs font-semibold tracking-wide text-muted">{PRONOUNS[i]}</div>
                      <div className="font-semibold text-base sm:text-lg break-words">{form}</div>
                    </div>
                  ))}
                </div>
              )}
            </Row>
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
        <h2 className="text-3xl font-semibold mt-4">{t(lang, "sessionDone")}</h2>
        <div className="mt-2"><Stars n={starsForScore(pct)} size="text-3xl" /></div>
        <p className="font-semibold text-ink2 mt-2">{correct}/{total} ({pct}%)</p>
        <div className="mt-4"><Figure value={`+${xp} XP ⭐`} /></div>
        <div className="mt-7 flex flex-col sm:flex-row gap-3 justify-center">
          <Btn variant="secondary"
            onClick={() => {
              setPhase("lesson");
              setQIdx(0);
              setCorrect(0);
              setSelected(null);
              setFeedback(null);
            }}
          >
            🔁 {t(lang, "playAgain")}
          </Btn>
          <Btn variant="primary" onClick={() => onFinish({ pct, xp })}>{t(lang, "continue")} →</Btn>
        </div>
      </div>
    );
  }

  if (phase === "practice") {
    const q = lesson.questions[qIdx];
    return (
      <div className="pb-28">
        <div className="flex items-center gap-3 mb-5">
          <Btn variant="icon" onClick={onExit} aria-label="Exit">✕</Btn>
          <div className="flex-1"><Progress value={qIdx / total} /></div>
          <span className="font-semibold text-muted">{qIdx + 1}/{total}</span>
        </div>
        <p className="font-semibold text-muted tracking-wide text-sm">
          {lesson.emoji} {lesson.titleFr}
        </p>
        <h3 className="text-2xl sm:text-3xl font-semibold mt-2 leading-snug">{q.q}</h3>
        <div className="grid gap-3 mt-6">
          {q.options.map((opt, i) => {
            const isAnswer = i === q.answer;
            const cls = !feedback
              ? "border-line bg-surface2 hover:border-muted"
              : isAnswer
                ? "border-leaf bg-good"
                : i === selected
                  ? "border-coral bg-bad anim-shake"
                  : "border-line bg-surface2 opacity-60";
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
                className={`text-left rounded-2xl border px-5 py-4 font-semibold text-lg transition ${cls}`}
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
        <Btn variant="icon" onClick={onExit} aria-label="Exit">✕</Btn>
        <span className="text-4xl">{lesson.emoji}</span>
        <div>
          <h2 className="font-semibold text-2xl leading-tight">{lesson.titleFr}</h2>
          <div className="font-semibold text-muted">{L(lang, lesson.titleDarija, lesson.titleEn, "Expliqué en français facile 🇫🇷")}</div>
        </div>
      </div>

      <Mascot lang={lang} line={L(lang, lesson.introDarija, lesson.introEn, grammarFr[lesson.id] ?? lesson.introEn)} size="text-5xl" />

      {lesson.blocks.map((block, i) => (
        <Panel key={i} className="mt-4 anim-slide-up">
          <PanelTitle>{block.heading}</PanelTitle>
          <ul className="mt-2 space-y-1.5">
            {block.lines.map((line, j) => (
              <li key={j} className="font-semibold text-ink2 text-[17px] leading-snug">
                {line}
              </li>
            ))}
          </ul>
        </Panel>
      ))}

      {lesson.table && (
        <Panel className="mt-4">
          <PanelTitle>{lesson.table.caption}</PanelTitle>
          <div className="mt-3 overflow-hidden rounded-2xl border-line">
            {lesson.table.rows.map((row, i) => (
              <div key={i} className={`flex ${i % 2 ? "bg-surface2" : "bg-surface"}`}>
                <div className="flex-1 min-w-0 break-words px-3 sm:px-4 py-2.5 font-semibold">{row[0]}</div>
                <div className="flex-1 min-w-0 break-words px-3 sm:px-4 py-2.5 font-semibold text-ink2">{row[1]}</div>
              </div>
            ))}
          </div>
        </Panel>
      )}

      <Btn variant="primary" className="mt-6 w-full text-xl py-4" onClick={() => setPhase("practice")}>
        ✏️ {L(lang, "Daba tamarin sghar!", "Now quick practice!", "Maintenant, des petits exercices !")} ({total})
      </Btn>
    </div>
  );
}
