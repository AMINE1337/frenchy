"use client";

import { useState } from "react";
import type { GrammarLesson, HelpLang, VerbTable } from "../lib/types";
import { difficultyFor, grammarLevel, sortByLevel, type LearnerLevel } from "../lib/level";
import { LevelEmpty } from "./LevelPicker";
import { conjugateExtended, masterVerbs, EXTENDED_TENSE_LABELS, type ExtendedTense } from "../data/verb-master";
import { verbConjugations } from "../data/verbs";
import { darijaAr, pick as L, t } from "../lib/i18n";
import { grammarFr } from "../data/fr-explain";
import { definitionsFr } from "../data/definitions-fr";
import { Btn, Confetti, FeedbackBanner, Figure, Heading, Meta, Panel, PanelTitle, Pill, Progress, Row, Segmented, Stars } from "./ui";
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
      <Heading title={`${t(lang, "grammar")}`} />
      <div className="flex items-center gap-2 mt-4 flex-wrap">
        <Pill>{level}</Pill>
        <Meta className="flex-1">{visible.length}/{lessons.length} {L(lang, "leçons", "lessons", "leçons")}</Meta>
        <Btn variant={showAll ? "primary" : "secondary"} onClick={() => setShowAll(!showAll)}>
          {showAll ? L(lang, `Ghir ${level}`, `Only ${level}`, `Seulement ${level}`) : L(lang, "Kol niveaux", "All levels", "Tous les niveaux")}
        </Btn>
      </div>
      {visible.length === 0 && <LevelEmpty lang={lang} level={level} items={lessons} levelOf={grammarLevel} what="grammaire" onShowAll={() => setShowAll(true)} />}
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
                <span className="flex-1 min-w-0">
                  <span className="block font-semibold text-lg leading-tight break-words">
                    {L(lang, g.titleDarija, g.titleEn, g.titleFr)}
                  </span>
                  <Meta>{g.items.length} {L(lang, "doros", "lessons", "leçons")} · ✓ {doneCount}</Meta>
                </span>
                <span className="text-lg shrink-0 text-muted" aria-hidden>{open ? "▾" : "›"}</span>
              </button>
              {open && (
                <div className="divide-y divide-line mt-2">
                  {g.items.map((l, li) => {
                    const p = progress[l.id];
                    const isNext = !p?.done && g.items.slice(0, li).every((x) => progress[x.id]?.done);
                    return (
                      <Row
                        key={l.id}
                        onClick={() => onOpen(l)}
                        className={isNext ? "bg-surface2 rounded-xl px-2 -mx-2" : undefined}
                        leading={<span className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm shrink-0 ${p?.done ? "bg-good text-good" : isNext ? "bg-primary text-onPrimary" : "bg-surface2 text-muted"}`}>{p?.done ? "✓" : li + 1}</span>}
                        title={<>{l.titleFr} <Pill>{grammarLevel(l)}</Pill>{isNext && <Pill tone="accent">{L(lang, "Bda hna", "Start here", "Commence ici")}</Pill>}</>}
                        meta={L(lang, l.titleDarija, l.titleEn, grammarFr[l.id] ?? l.titleEn)}
                        trailing={p?.done ? <Stars n={starsForScore(p.best)} size="text-sm" /> : <span aria-hidden className="text-muted">›</span>}
                      />
                    );
                  })}
                </div>
              )}
            </Panel>
          );
        })}
      </div>

      <Panel className="mt-6" bodyClassName="divide-y divide-line">
        <Row onClick={() => onExtra("verbs")} title="Top 30 verbes — 4 temps" meta={L(lang, "5 f nhar × 6 iyam + kol les verbes (131)", "5 a day × 6 days + all 131 verbs", "5 par jour × 6 jours + les 131 verbes")} trailing={<span aria-hidden className="text-muted">›</span>} />
        <Row onClick={() => onExtra("drill")} title={L(lang, "Drill conjugaison", "Conjugation drill", "Exercices de conjugaison")} trailing={<span aria-hidden className="text-muted">›</span>} />
        <Row onClick={() => onExtra("oral")} title="Français oral" trailing={<span aria-hidden className="text-muted">›</span>} />
        <Row onClick={() => onExtra("pronunciation")} title="Prononciation" trailing={<span aria-hidden className="text-muted">›</span>} />
        <Row onClick={() => onExtra("adjectives")} title={L(lang, "Adjectifs (162)", "Adjectives (162)", "Adjectifs (162)")} trailing={<span aria-hidden className="text-muted">›</span>} />
        <Row onClick={() => onExtra("reading")} title={L(lang, "Apprendre à lire", "Learn to read French", "Apprendre à lire")} meta={L(lang, "Sons, décodeur, mots pièges", "Sounds, decoder, tricky words", "Sons, décodeur, mots pièges")} trailing={<span aria-hidden className="text-muted">›</span>} />
      </Panel>
      <Panel className="mt-8">
        <PanelTitle>{L(lang, `Les verbes (${verbConjugations.length}) — temps dyal ${level}`, `Most-used verbs (${verbConjugations.length}) — ${level} tenses`, `Les verbes les plus utilisés (${verbConjugations.length}) — temps ${level}`)}</PanelTitle>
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


/** Split an authored block line "French — Darija / English" into its parts. */
export function parseLessonLine(line: string): { fr: string; darija: string; english: string } {
  const dash = line.indexOf(" — ");
  if (dash < 0) return { fr: line, darija: "", english: "" };
  const fr = line.slice(0, dash).trim();
  const rest = line.slice(dash + 3).trim();
  const parts = rest.split(" / ");
  if (parts.length < 2) return { fr, darija: rest, english: "" };
  const last = parts[parts.length - 1];
  // English tail is a phrase; a Darija alternative is usually one short word.
  if (last.trim().split(/\s+/).length >= 2 || /^(my|your|his|her|the|a|an|to|in|on|I|you|he|she|we|they)\b/i.test(last.trim())) {
    return { fr, darija: parts.slice(0, -1).join(" / "), english: last.trim() };
  }
  return { fr, darija: rest, english: "" };
}

function cleanHeading(heading: string, lang: HelpLang): string {
  const clean = heading.replace(/^[\u{1F300}-\u{1FAFF}\u2600-\u27BF\uFE0F\s]+/u, "").trim();
  return lang === "darija" ? darijaAr(clean) : clean;
}

/**
 * French column: pure French renders raw (never converted). Only when the
 * authored left side also contains Arabizi explanation do we convert — the
 * converter protects the French example runs inside it.
 */
function frColumn(text: string, lang: HelpLang): string {
  if (lang !== "darija") return text;
  return /[a-z][379]\b|\b(dyal|dyali|machi|kayn|bzaf|khass\w*|ghadi|bach|kifach|chno|kay\w+|kat\w+)\b/i.test(text)
    ? darijaAr(text) : text;
}

function LessonLine({ line, lang }: { line: string; lang: HelpLang }) {
  const { fr, darija, english } = parseLessonLine(line);
  const meaning = lang === "darija" ? darija : lang === "english" ? english : "";
  if (!meaning) {
    return (
      <li className="py-3 text-[17px] leading-relaxed font-medium text-ink2 break-words" dir={lang === "darija" ? "rtl" : undefined} lang={lang === "darija" ? "ar" : undefined}>
        {lang === "darija" ? darijaAr(line) : line}
      </li>
    );
  }
  return (
    <li className="grid sm:grid-cols-2 gap-x-6 gap-y-1 py-3">
      <span className="text-[17px] leading-relaxed font-semibold break-words" dir="auto">{frColumn(fr, lang)}</span>
      <span
        className="text-[17px] leading-relaxed text-ink2 break-words"
        dir={lang === "darija" ? "rtl" : undefined}
        lang={lang === "darija" ? "ar" : undefined}
      >
        {lang === "darija" ? darijaAr(meaning) : meaning}
      </span>
    </li>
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
  const [step, setStep] = useState(0);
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
        <h2 className="text-3xl font-semibold mt-4">{t(lang, "sessionDone")}</h2>
        <div className="mt-2"><Stars n={starsForScore(pct)} size="text-3xl" /></div>
        <p className="font-semibold text-ink2 mt-2">{correct}/{total} ({pct}%)</p>
        <div className="mt-4"><Figure value={`+${xp} XP ⭐`} /></div>
        <div className="mt-7 flex flex-col sm:flex-row gap-3 justify-center">
          <Btn variant="secondary"
            onClick={() => {
              setPhase("lesson");
              setStep(0);
              setQIdx(0);
              setCorrect(0);
              setSelected(null);
              setFeedback(null);
            }}
          >
            {t(lang, "playAgain")}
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
          {lesson.titleFr}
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

  const steps = 1 + lesson.blocks.length + (lesson.table ? 1 : 0);
  const cur = Math.min(step, steps - 1);
  const block = cur >= 1 && cur <= lesson.blocks.length ? lesson.blocks[cur - 1] : null;
  const isTable = !!lesson.table && cur === steps - 1;
  return (
    <div className="pb-10 max-w-3xl mx-auto">
      <div className="flex items-center gap-3 mb-2">
        <Btn variant="icon" onClick={onExit} aria-label="Exit">✕</Btn>
        <div className="flex-1 min-w-0">
          <h2 className="font-semibold text-2xl leading-tight break-words">{lesson.titleFr}</h2>
          <div className="font-semibold text-muted break-words" dir={lang === "darija" ? "rtl" : undefined} lang={lang === "darija" ? "ar" : undefined}>
            {L(lang, lesson.titleDarija, lesson.titleEn, "Expliqué en français facile")}
          </div>
        </div>
        <span className="font-semibold text-muted shrink-0">{cur + 1}/{steps}</span>
      </div>
      <Progress value={(cur + 1) / steps} />
      <div className="flex gap-1.5 mt-3" aria-hidden>
        {Array.from({ length: steps }).map((_, i) => (
          <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= cur ? "bg-primary" : "bg-control"}`} />
        ))}
      </div>

      <div key={cur} className="anim-slide-up mt-6">
        {cur === 0 && (
          <div className="rounded-xl border border-line bg-surface2 px-5 py-5">
            <p className="text-sm font-semibold text-muted mb-2">{L(lang, "Lfikra lmohimma", "The key idea", "L'idée importante")}</p>
            <p className="text-lg leading-relaxed font-medium break-words" dir={lang === "darija" ? "rtl" : undefined} lang={lang === "darija" ? "ar" : undefined}>
              {L(lang, lesson.introDarija, lesson.introEn, grammarFr[lesson.id] ?? lesson.introEn)}
            </p>
          </div>
        )}
        {block && (
          <section>
            <h3 className="text-xl font-semibold break-words" dir={lang === "darija" ? "rtl" : undefined} lang={lang === "darija" ? "ar" : undefined}>
              {cleanHeading(block.heading, lang)}
            </h3>
            <ul className="divide-y divide-line mt-2">
              {block.lines.map((line, j) => <LessonLine key={j} line={line} lang={lang} />)}
            </ul>
          </section>
        )}
        {isTable && lesson.table && (
          <section>
            <h3 className="text-xl font-semibold break-words">{cleanHeading(lesson.table.caption, lang)}</h3>
            <div className="mt-3 overflow-hidden rounded-xl border border-line divide-y divide-line">
              {lesson.table.rows.map((row, i) => (
                <div key={i} className={`grid sm:grid-cols-2 ${i % 2 ? "bg-surface2" : "bg-surface"}`}>
                  <div className="min-w-0 break-words px-4 py-3 font-semibold text-[17px]" dir="auto">{frColumn(row[0], lang)}</div>
                  <div className="min-w-0 break-words px-4 py-3 font-medium text-ink2 text-[17px]">{lang === "darija" ? darijaAr(row[1]) : row[1]}</div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      <div className="flex gap-3 mt-8">
        <Btn variant="secondary" disabled={cur === 0} onClick={() => setStep(Math.max(0, cur - 1))} className="min-w-[120px]">
          {L(lang, "Lli 9bel", "Previous", "Précédent")}
        </Btn>
        {cur < steps - 1 ? (
          <Btn variant="primary" className="flex-1 text-lg py-3.5" onClick={() => setStep(cur + 1)}>
            {L(lang, "Lli jay", "Next", "Suivant")} →
          </Btn>
        ) : (
          <Btn variant="primary" className="flex-1 text-lg py-3.5" onClick={() => setPhase("practice")}>
            {L(lang, "Daba tamarin sghar", "Now quick practice", "Maintenant, des petits exercices")} ({total})
          </Btn>
        )}
      </div>
    </div>
  );
}
