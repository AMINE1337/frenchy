"use client";

import { useEffect, useMemo, useState } from "react";
import type { HelpLang } from "../lib/types";
import type { ProgressState } from "../lib/storage";
import { dayKey } from "../lib/storage";
import { pick as L } from "../lib/i18n";
import {
  analyzeSpeaking, dueEntries, forecast, forgotten,
  gradeEntry, gradeSameDayRecall, gradeSpeakingLine, levelProgress as guidedLevels, meaningFor,
  masteredCounts, migratedSrs, recommendNext, reviewQuestion, sameDayRecallQueue,
  seedPool, speakingDailySet, type Grade, type SpeakingAnalysis, type SpeakingItem,
} from "../lib/guided";
import { Btn, Confetti, CountPill, Empty, Figure, Heading, Meta, Panel, PanelTitle, Pill, Progress, Row } from "./ui";
import { basicsProgress, hud, sessionStars } from "../lib/game";
import { dueCount as guidedDueCount } from "../lib/guided";
import {
  coffeeAvailable, companionGreeting, currentTitle, latestCallback, missionDoneToday,
  missionForDay, tri as soulTri, withCoffeeTaken, withMissionComplete,
} from "../lib/soul";
import { CompanionBubble, CompanionReaction, StreakPlant } from "./Soul";
import { identityFromState, nameInitial, personalize } from "../lib/identity";
import { LEVEL_META, currentLevel, difficultyFor, type LearnerLevel } from "../lib/level";
import { HOME_IMPORTANT } from "../lib/home-important";
/**
 * Language separation: reviewQuestion already returns language-tagged text —
 * French prompts/choices raw, Darija meanings converted, English only in EN
 * mode. The UI must render them as-is (dir="auto"), never re-convert.
 */


type Open = (view: string, id?: string) => void;

/* ---------------- Guided home: one next step, nothing else ---------------- */
export function GuidedHome({ lang, state, today, onOpen, update }: {
  lang: HelpLang; state: ProgressState; today: string; onOpen: Open; onExplore?: () => void;
  onPickLevel?: (l: LearnerLevel) => void; // level lives in header only
  update?: (fn: (s: ProgressState) => ProgressState) => void;
}) {
  const level = currentLevel(state);
  const rec = recommendNext(state);
  const nextTitle = rec.title.replace(/^[\u{1F300}-\u{1FAFF}\u2600-\u27BF\uFE0F\s]+/u, "");
  const session = state.guidedSession?.day === today && state.guidedSession.phase !== "done"
    ? state.guidedSession : null;
  const doneUnits = Object.entries(state.unitProgress ?? {})
    .filter(([id, u]) => id.startsWith(level.toLowerCase() + "-") && u.done).length;
  const remaining = Math.max(0, 8 - doneUnits);
  const game = hud(state, today);
  const basics = basicsProgress(state);
  const ring = 2 * Math.PI * 9;
  const hour = new Date().getHours();
  const identity = identityFromState(state);
  const greeting = companionGreeting(state, today, hour, guidedDueCount(state), nextTitle,
    identity.isPersonal ? identity.name : null);
  const mission = missionForDay(today);
  const missionDone = missionDoneToday(state, today);
  const coffee = coffeeAvailable(state, today, hour);
  const callback = latestCallback(state);

  return (
    <div className="pt-6 sm:pt-10">
      {identity.isPersonal && (
        <div className="flex items-center gap-3 mb-4" dir={lang === "darija" ? "rtl" : undefined}>
          <span aria-hidden className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary text-onPrimary text-xl font-semibold">
            {nameInitial(identity.name)}
          </span>
          <p className="text-2xl sm:text-3xl font-semibold break-words">
            {L(lang, `سلام ${identity.name}`, `Hi ${identity.name}`, `Salut ${identity.name}`)}
          </p>
        </div>
      )}
      <CompanionBubble lang={lang} mood={greeting.mood} size={identity.isPersonal ? 52 : 72}
        line={soulTri(lang, greeting.line)} sub={soulTri(lang, greeting.next)} />
      {callback && (
        <p className="mt-3 text-ink2 break-words" dir={lang === "darija" ? "rtl" : undefined} lang={lang === "darija" ? "ar" : undefined}>
          <span className="font-semibold">{callback.character}</span>
          {L(lang, " باقي كيتذكر: ", " still remembers: ", " se souvient encore : ")}{callback.line}
        </p>
      )}

      {/* Game HUD: one compact line, no cards */}
      <div className="mt-4 flex items-center gap-4 text-sm font-semibold tabular-nums" aria-label="XP, streak, daily goal">
        <span>{game.xp} XP</span>
        <Pill tone="accent">{soulTri(lang, currentTitle(state).label)}</Pill>
        <span className="inline-flex items-center gap-1.5">
          <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden className="-rotate-90">
            <circle cx="11" cy="11" r="9" fill="none" strokeWidth="3" className="stroke-[rgb(var(--control))]" />
            <circle cx="11" cy="11" r="9" fill="none" strokeWidth="3" strokeLinecap="round"
              className="stroke-[rgb(var(--accent))]"
              strokeDasharray={ring} strokeDashoffset={ring * (1 - game.goalPct)} />
          </svg>
          {game.xpToday}/{game.dailyGoal}
        </span>
      </div>
      <div className="mt-4">
        <StreakPlant lang={lang} state={state} today={today} />
      </div>

      <div className="lg:grid lg:grid-cols-[1.15fr_.85fr] lg:gap-14 lg:items-start"><div className="mt-10 sm:mt-14 lg:mt-12">
        <Meta>{L(lang, "اقرأ دابا", "Read now", "À lire maintenant")} · {level}</Meta>
        <h1 className="mt-2 text-3xl sm:text-4xl font-semibold leading-tight break-words">{nextTitle}</h1>
        <p className="mt-3 text-ink2">
          {L(lang, "مراجعة 5د · درس 10د · هضرة 5د", "Review 5 min · Lesson 10 min · Speaking 5 min", "Révision 5 min · Leçon 10 min · Oral 5 min")}
        </p>
        <Btn variant="primary" className="w-full mt-8 min-h-[64px] text-lg" onClick={() => onOpen("session")}>
          {session
            ? L(lang, "كمّل", "Continue", "Continuer")
            : L(lang, "ابدأ", "Start", "Commencer")}
        </Btn>
      </div>

      <div className="mt-12 lg:mt-12">
      {/* مهم دابا: important features pinned on home, one tap to the
          exact script/mode — above الأساسيات, below today's quest. */}
      <section aria-label={L(lang, "مهم دابا", "Important now", "Important maintenant")}
        className="rounded-[var(--r-xl)] border border-line bg-surface px-4 py-3">
        <h2 className="flex items-center gap-2 text-sm font-semibold">
          <span aria-hidden className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-onPrimary">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.4L12 17.4l-5.8 3-1.1-6.4L.4 9.4l6.5-.9z" /></svg>
          </span>
          {L(lang, "مهم دابا", "Important now", "Important maintenant")}
        </h2>
        <div className="mt-1 divide-y divide-line">
          {HOME_IMPORTANT.map((entry) => (
            <Row key={entry.id} onClick={() => onOpen(entry.view, entry.targetId)}
              title={entry.title(lang)} meta={entry.meta(lang)}
              trailing={<span aria-hidden className="text-muted">›</span>} />
          ))}
        </div>
      </section>

      <section className="mt-12" aria-label={L(lang, "الأساسيات", "Basics", "Les bases")}>
        <h2 className="text-sm font-semibold text-muted">{L(lang, "الأساسيات", "Basics", "Les bases")}</h2>
        <div className="mt-1 divide-y divide-line">
          {([
            ["verbs", L(lang, "أفعال Top 30", "Top 30 verbs", "Top 30 verbes")],
            ["reading", L(lang, "قراءة", "Reading", "Lecture")],
            ["ana", L(lang, "أنا اللي كنهضر", "I am the one speaking", "C'est moi qui parle")],
            ["stories", L(lang, "قصص", "Stories", "Histoires")],
          ] as const).map(([view, title]) => {
            const b = basics[view];
            return (
              <Row key={view} onClick={() => onOpen(view)} title={title}
                trailing={(
                  <span className="flex items-center gap-2">
                    <span className="block w-16 sm:w-20"><Progress value={b.pct} height={5} /></span>
                    <Meta>{b.done}/{b.total}</Meta>
                    <span aria-hidden className="text-muted">›</span>
                  </span>
                )} />
            );
          })}
        </div>
      </section>
      </div>
      </div>

      {(
        <section className="mt-12" aria-label={L(lang, "طقوس اليوم", "Today's ritual", "Rituel du jour")}>
          <h2 className="text-sm font-semibold text-muted">{L(lang, "طقوس اليوم", "Today's ritual", "Rituel du jour")}</h2>
          <div className="mt-1 divide-y divide-line">
            {coffee && (
              <Row
                onClick={() => { update?.((st) => withCoffeeTaken(st, today)); onOpen("guided-review"); }}
                title={L(lang, "قهوة الصباح", "Morning coffee", "Café du matin")}
                meta={L(lang, "مراجعة خفيفة، خمس دقائق", "A light review, five minutes", "Révision légère, cinq minutes")}
                trailing={<span aria-hidden className="text-muted">›</span>}
              />
            )}
            <div className="py-3">
              <p className="t-row">{L(lang, "مهمة اليوم الحقيقية", "Today's real-life mission", "Mission réelle du jour")}</p>
              <p className="mt-1 text-ink2 break-words" dir={lang === "darija" ? "rtl" : undefined} lang={lang === "darija" ? "ar" : undefined}>
                {soulTri(lang, mission.text)}
              </p>
              <p className="mt-1 font-semibold">« {personalize(mission.phrase)} »</p>
              {missionDone ? (
                <div className="mt-3">
                  <CompanionReaction lang={lang} event="finish" quiet />
                </div>
              ) : (
                <Btn variant="secondary" className="mt-3 min-h-[48px]"
                  onClick={() => update?.((st) => withMissionComplete(st, today))}>
                  {L(lang, `درتها +${mission.xp} XP`, `I did it +${mission.xp} XP`, `Je l'ai fait +${mission.xp} XP`)}
                </Btn>
              )}
            </div>
          </div>
        </section>
      )}

      <div className="mt-10">
        <Progress value={doneUnits / 8} />
        <Meta className="mt-2">
          {remaining > 0
            ? L(lang, `باقي ${remaining} وحدات في ${level}`, `${remaining} units left in ${level}`, `Plus que ${remaining} unités en ${level}`)
            : L(lang, `ساليتي وحدات ${level}`, `${level} units done`, `Unités ${level} terminées`)}
        </Meta>
      </div>
    </div>
  );
}

/* ---------------- Unified review ---------------- */
export function GuidedReview({ lang, state, update, onDone, onExit }: {
  lang: HelpLang; state: ProgressState;
  update: (fn: (s: ProgressState) => ProgressState) => void;
  onDone: (r: { reviewed: number; correct: number; forgotten: number }) => void;
  onExit: () => void;
}) {
  const queue = useMemo(() => {
    const due = dueEntries(state);
    return due.length ? due : seedPool(state).slice(0, 8);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const pool = useMemo(() => seedPool(state), [state]);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [stats, setStats] = useState({ reviewed: 0, correct: 0, forgotten: 0 });
  const entry = queue[idx];
  const reviewLevel = currentLevel(state);
  const question = useMemo(
    () => (entry ? reviewQuestion(entry, pool, () => 0.42, reviewLevel, lang) : null),
    [entry, pool, reviewLevel, lang],
  );

  if (!entry || !question) {
    return (
      <Empty icon="🦊🎉" title={L(lang, "Safi! Walo due daba.", "Done! Nothing due now.", "Terminé ! Rien à réviser.")}
        action={<Btn variant="primary" onClick={() => onDone(stats)}>✓ {L(lang, "Kammel", "Continue", "Continuer")}</Btn>} />
    );
  }
  const grade = (g: Grade) => {
    update((s) => ({ ...s, srs: { ...migratedSrs(s), [entry.id]: gradeEntry(entry, g) } }));
    const next = {
      reviewed: stats.reviewed + 1,
      correct: stats.correct + (g === "good" || g === "easy" ? 1 : 0),
      forgotten: stats.forgotten + (g === "again" ? 1 : 0),
    };
    setStats(next); setPicked(null);
    if (idx + 1 >= queue.length) onDone(next); else setIdx(idx + 1);
  };
  return (
    <div>
      <div className="flex items-center gap-3">
        <Btn variant="icon" onClick={onExit} aria-label="✕">✕</Btn>
        <Heading className="flex-1" title={L(lang, "المراجعة", "Review", "Révision")} />
        <CountPill>{idx + 1}/{queue.length}</CountPill>
      </div>
      <div className="mt-3"><Progress value={idx / queue.length} /></div>
      <Panel className="mt-4">
        <Pill>{L(lang,
          ({ "fr-en": "المعنى", "en-fr": "قولها بالفرنسية", cloze: "كمل الجملة", tense: "الزمن", "formal-oral": "الشفوي", accord: "المطابقة", read: "القراءة", roleplay: "تمثيل" } as Record<string, string>)[question.type] ?? question.type,
          question.type,
          ({ "fr-en": "Sens", "en-fr": "Dis-le en français", cloze: "Complète", tense: "Temps", "formal-oral": "Oral", accord: "Accord", read: "Lecture", roleplay: "Jeu de rôle" } as Record<string, string>)[question.type] ?? question.type)}</Pill>
        {question.source && <Meta className="inline ml-2">{question.source}</Meta>}
        <p className="font-semibold text-xl mt-3 break-words" dir="auto">{question.prompt}</p>
        {question.hint && <p className="text-ink2 mt-2 break-words" dir="auto">{question.hint}</p>}
        <div className="grid gap-2 mt-4">
          {question.choices.map((c) => (
            <button key={c} type="button" disabled={picked !== null} onClick={() => setPicked(c)}
              className={`pressable text-left rounded-[var(--r)] border px-4 py-3.5 font-medium min-h-[52px] break-words ${
                picked === null ? "border-line bg-surface2"
                 : c === question.answer ? "border-line bg-good"
                : c === picked ? "border-line bg-bad" : "border-line bg-surface2 opacity-60"}`}>
              {c}
            </button>
          ))}
        </div>
        {picked !== null && (
          <div className="mt-4">
            <CompanionReaction lang={lang} event={picked === question.answer ? "correct" : "wrong"} seed={idx} />
            <p className="font-semibold mt-3">{picked === question.answer ? "✓ Bravo!" : `✗ ${L(lang, "الجواب", "Answer", "Réponse")} : ${question.answer}`}</p>
            <p className="text-ink2 mt-1">{L(lang, "كيفاش كانت؟ جوابك كيبدل وقت المراجعة الجاية (1/3/7/14/30 يوم).",
              "How was it? Your answer sets the next review (1/3/7/14/30 days).",
              "C'était comment ? Ta réponse fixe la prochaine révision (1/3/7/14/30 jours).")}</p>
            <div className="grid grid-cols-4 gap-2 mt-3">
              {([["again", L(lang, "↺ عاود", "↺ Again", "↺ Encore")], ["hard", L(lang, "صعيبة", "Hard", "Difficile")], ["good", L(lang, "✓ مزيان", "✓ Good", "✓ Bien")], ["easy", L(lang, "ساهلة", "Easy", "Facile")]] as [Grade, string][]).map(([g, label]) => (
                <Btn key={g} variant={g === "again" ? "danger" : g === "hard" ? "outline" : "secondary"}
                  onClick={() => grade(g)} className="min-h-[52px] text-sm sm:text-base">
                  {label}
                </Btn>
              ))}
            </div>
          </div>
        )}
      </Panel>
    </div>
  );
}

/* ---------------- Speaking practice: Ana scripts, with teeth ---------------- */
type SpeakStage = "chunks" | "speak" | "answer" | "result" | "summary";
export function SpeakingPractice({ lang, state, update, onDone, onExit }: {
  lang: HelpLang; state: ProgressState;
  update: (fn: (s: ProgressState) => ProgressState) => void;
  onDone: (r?: { correct: number; total: number }) => void; onExit: () => void;
}) {
  const today = dayKey(new Date());
  const [queue, setQueue] = useState<(SpeakingItem & { retry?: boolean })[]>(
    () => speakingDailySet(state, today));
  const [idx, setIdx] = useState(0);
  const [stage, setStage] = useState<SpeakStage>("chunks");
  const [revealed, setRevealed] = useState(0);
  const [seconds, setSeconds] = useState(10);
  const [mode, setMode] = useState<"typed" | "self">("typed");
  const [text, setText] = useState("");
  const [analysis, setAnalysis] = useState<SpeakingAnalysis | null>(null);
  const [results, setResults] = useState<{ item: SpeakingItem; ok: boolean; errors: string[] }[]>([]);
  const item = queue[idx];

  useEffect(() => {
    if (stage !== "speak" || seconds <= 0) return;
    const t = setTimeout(() => setSeconds((v) => v - 1), 1000);
    return () => clearTimeout(t);
  }, [stage, seconds]);

  if (!item && stage !== "summary") return null;
  const mainTotal = queue.filter((q) => !q.retry).length;
  const failed = results.filter((r) => !r.ok && !queue.find((q) => q.id === r.item.id && q.retry));

  const next = () => {
    setText(""); setAnalysis(null); setRevealed(0); setSeconds(10); setStage("chunks");
    if (idx + 1 >= queue.length) setStage("summary"); else setIdx(idx + 1);
  };
  const grade = (a: SpeakingAnalysis, typed: string) => {
    setAnalysis(a); setStage("result");
    setResults((r) => [...r, { item, ok: a.ok, errors: a.errors }]);
    update((s) => gradeSpeakingLine(s, item, a, typed));
  };

  if (stage === "summary") {
    const correct = results.filter((r) => r.ok).length;
    return (
      <div>
        <Heading title={L(lang, "الهضرة — الخلاصة", "Speaking — summary", "Oral — résumé")} />
        <Panel className="mt-4 text-center">
          <Figure className="justify-center">{correct}/{results.length}</Figure>
          <Meta className="justify-center mt-1">{L(lang,
            "Lignes s7a7. Li ghlatti fihom dkhlou SRS + notebook, w ghadi yrj3ou.",
            "Lines correct. Mistakes joined SRS + your notebook and will return.",
            "Lignes correctes. Les erreurs sont dans la SRS + ton carnet.")}</Meta>
          {failed.length > 0 && (
            <div className="text-left mt-4">
              <p className="font-semibold">🔁 {L(lang, "3awed daba", "Retry now", "À refaire maintenant")} :</p>
              {failed.map((r) => (
                <p key={r.item.id} className="mt-1 break-words">• « {r.item.formal} »
                  <span className="text-ink2"> ({r.errors.join(", ") || "recall"})</span></p>
              ))}
              <Btn variant="primary" className="w-full mt-3" onClick={() => {
                setQueue((q) => [...q, ...failed.map((r) => ({ ...r.item, retry: true }))]);
                setIdx(queue.length); setStage("chunks"); setRevealed(0);
              }}>🔁 {L(lang, `3awed ${failed.length} lignes`, `Retry ${failed.length} lines`, `Refaire ${failed.length} lignes`)}</Btn>
            </div>
          )}
          <Btn variant={failed.length ? "secondary" : "primary"} className="w-full mt-3"
            onClick={() => onDone({ correct, total: results.length })}>
            ✓ {L(lang, "Sali speaking", "Finish speaking", "Terminer")}</Btn>
        </Panel>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center gap-3">
        <Btn variant="icon" onClick={onExit} aria-label="✕">✕</Btn>
        <Heading className="flex-1" title={L(lang, "الهضرة", "Speaking", "Oral")} />
        <CountPill>{Math.min(idx + 1, queue.length)}/{queue.length}{item.retry ? " 🔁" : ""}</CountPill>
      </div>
      <div className="mt-3"><Progress value={idx / Math.max(1, mainTotal)} /></div>
      <p className="text-ink2 mt-2">{item.script.emoji} {L(lang, item.script.titleDarija, item.script.titleEn, item.script.titleFr)} · {item.script.level}</p>
      <Panel className="mt-3">
        {item.line.npc && <p className="font-semibold text-lg break-words">🎧 « {item.line.npc} »</p>}
        <Meta className="mt-1">{L(lang, item.line.darija, item.line.en, item.line.frFacile)}</Meta>

        {stage === "chunks" && (
          <div className="mt-4">
            <p className="font-semibold">{L(lang, "1️⃣ 9ra b chunks, b soutek:", "1️⃣ Read in chunks, aloud:", "1️⃣ Lis par groupes, à voix haute :")}</p>
            <div className="flex flex-wrap gap-2 mt-3">
              {item.line.chunks.map((c, i) => (
                <span key={i} className={`rounded-[var(--r)] border px-3 py-2 font-semibold ${i < revealed ? "border-line bg-surface2" : "border-line text-muted"}`}>
                  {i < revealed ? c : "•••"}
                </span>
              ))}
            </div>
            {revealed < item.line.chunks.length ? (
              <Btn variant="primary" className="w-full mt-4" onClick={() => setRevealed(revealed + 1)}>
                👁️ {L(lang, "Bayyen chunk jay", "Reveal next chunk", "Montrer le groupe suivant")} ({revealed}/{item.line.chunks.length})</Btn>
            ) : (
              <Btn variant="primary" className="w-full mt-4" onClick={() => { setStage("speak"); setSeconds(10); }}>
                🙈 {L(lang, "Khabbi w dwi mn rassek", "Hide it — say it from memory", "Cache et dis-le de mémoire")}</Btn>
            )}
          </div>
        )}

        {stage === "speak" && (
          <div className="mt-4 text-center">
            <p className="font-semibold text-lg">2️⃣ 🎤 {L(lang, "Golha b soutek daba!", "Say it aloud now!", "Dis-la à voix haute !")}</p>
            <Figure className="justify-center mt-2">{seconds}s</Figure>
            <Meta className="justify-center">{L(lang, "Bla micro, bla audio — nta howa sout.", "No mic, no audio — you are the voice.", "Sans micro, sans audio — c'est toi la voix.")}</Meta>
            <Btn variant="primary" className="w-full mt-4" onClick={() => setStage("answer")}>
              ✓ {L(lang, "Golt-ha — kteb wla grade rassek", "Said it — type or self-grade", "Dit ! Écris ou auto-évalue")}</Btn>
          </div>
        )}

        {stage === "answer" && (
          <div className="mt-4">
            <div className="flex gap-2">
              <Btn variant={mode === "typed" ? "primary" : "secondary"} className="flex-1" onClick={() => setMode("typed")}>⌨️ {L(lang, "Kteb mn rassek", "Type from memory", "Écris de mémoire")}</Btn>
              <Btn variant={mode === "self" ? "primary" : "secondary"} className="flex-1" onClick={() => setMode("self")}>🪞 {L(lang, "Grade rassi", "Self-grade", "Auto-évaluation")}</Btn>
            </div>
            {mode === "typed" ? (
              <>
                <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} autoFocus
                  placeholder={L(lang, "Kteb jawabek b français…", "Type your answer in French…", "Écris ta réponse…")}
                  className="mt-3 w-full rounded-[var(--r)] border border-line bg-surface2 px-4 py-3 outline-none focus:border-ink" />
                <Btn variant="primary" className="w-full mt-3" onClick={() => grade(analyzeSpeaking(item, text), text)}>
                  {L(lang, "Checki", "Check", "Vérifier")}</Btn>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2 mt-3">
                <Btn variant="secondary" className="min-h-[56px]" onClick={() => grade(
                  { ok: true, score: 1, missing: [], errors: [], notes: ["Self-grade: golt-ha s7i7a."] }, "(spoken)")}>
                  ✅ {L(lang, "Golt-ha s7i7a", "I said it right", "Je l'ai bien dite")}</Btn>
                <Btn variant="danger" className="min-h-[56px]" onClick={() => grade(
                  { ok: false, score: 0, missing: item.line.keywords, errors: ["missing-keywords"], notes: ["Self-grade: ba9i ma 7afedhach."] }, "(spoken)")}>
                  🔁 {L(lang, "Ba9i s3iba", "Still hard", "Encore difficile")}</Btn>
              </div>
            )}
          </div>
        )}

        {stage === "result" && analysis && (
          <div className="mt-4">
            <CompanionReaction lang={lang} event={analysis.ok ? "correct" : "wrong"} seed={idx} />
            <p className="font-semibold text-lg mt-3">{analysis.ok ? "✅ Bravo!" : "💡 " + L(lang, "9rib — chouf modèle w 3awedha b soutek.", "Close — see the model and say it again.", "Presque — regarde le modèle et redis-la.")}</p>
            {analysis.notes.map((n, i) => <p key={i} className="text-ink2 mt-1 break-words">{n}</p>)}
            <p className="mt-3 break-words">🎩 {L(lang, "Formel", "Formal", "Formel")} : « <span className="font-semibold">{item.formal}</span> »</p>
            <p className="mt-1 break-words">🗣️ Oral : « <span className="font-semibold">{item.oral}</span> »</p>
            <Btn variant="primary" className="w-full mt-4" onClick={next}>
              {idx + 1 >= queue.length ? "✓ " + L(lang, "Résumé", "Summary", "Résumé") : "→ " + L(lang, "Ligne jaya", "Next line", "Ligne suivante")}</Btn>
          </div>
        )}
      </Panel>
    </div>
  );
}

/* ---------------- Same-day recall: learned today, recalled today ---------------- */
export function SameDayRecall({ lang, state, today, update, onDone, onExit }: {
  lang: HelpLang; state: ProgressState; today: string;
  update: (fn: (s: ProgressState) => ProgressState) => void;
  onDone: (r: { correct: number; total: number }) => void; onExit: () => void;
}) {
  const queue = useMemo(
    () => sameDayRecallQueue(state, today).filter((e) => !e.id.startsWith("phrase:script:")),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []);
  const pool = useMemo(() => seedPool(state), [state]);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [stats, setStats] = useState({ correct: 0, total: 0 });
  const entry = queue[idx];
  const question = useMemo(
    () => (entry ? reviewQuestion(entry, pool, () => 0.42, currentLevel(state), lang) : null),
    [entry, pool, state, lang]);
  if (!entry || !question) {
    return (
      <Empty icon="🔁🎉" title={L(lang, "تذكر اليوم سالا!", "Today's recall is done!", "Rappel du jour terminé !")}
        action={<Btn variant="primary" onClick={() => onDone(stats)}>✓ {L(lang, "Kammel", "Continue", "Continuer")}</Btn>} />
    );
  }
  const answer = (choice: string) => {
    if (picked !== null) return;
    setPicked(choice);
    const correct = choice === question.answer;
    setStats((st) => ({ correct: st.correct + (correct ? 1 : 0), total: st.total + 1 }));
    update((s) => gradeSameDayRecall(s, entry, correct, today));
  };
  return (
    <div>
      <div className="flex items-center gap-3">
        <Btn variant="icon" onClick={onExit} aria-label="✕">✕</Btn>
        <Heading className="flex-1" title={L(lang, "تذكر اليوم", "Today's recall", "Rappel du jour")} />
        <CountPill>{idx + 1}/{queue.length}</CountPill>
      </div>
      <p className="text-ink2 mt-2">{L(lang,
        "Dakchi li t3allemti lyoum, raje3ou daba (~3 min) 9bel SRS dyal ghedda.",
        "What you learned today, recall it now (~3 min) before tomorrow's SRS.",
        "Ce que tu as appris aujourd'hui, rappelle-le maintenant (~3 min).")}</p>
      <Panel className="mt-3">
        <Pill>{L(lang, "التذكر", "Recall", "Rappel")}</Pill>
        <p className="font-semibold text-xl mt-3 break-words" dir="auto">{question.prompt}</p>
        {question.hint && <p className="text-ink2 mt-2 break-words" dir="auto">{question.hint}</p>}
        <div className="grid gap-2 mt-4">
          {question.choices.map((c) => (
            <button key={c} type="button" disabled={picked !== null} onClick={() => answer(c)}
              className={`pressable text-left rounded-[var(--r)] border px-4 py-3.5 font-medium min-h-[52px] break-words ${
                picked === null ? "border-line bg-surface2"
                : c === question.answer ? "border-line bg-good"
                : c === picked ? "border-line bg-bad" : "border-line bg-surface2 opacity-60"}`}>{c}</button>
          ))}
        </div>
        {picked !== null && (
          <Btn variant="primary" className="w-full mt-4" onClick={() => {
            setPicked(null);
            if (idx + 1 >= queue.length) onDone(stats); else setIdx(idx + 1);
          }}>{idx + 1 >= queue.length ? "✓ " + L(lang, "Sali", "Finish", "Terminer") : "→ " + L(lang, "Jay", "Next", "Suivant")}</Btn>
        )}
      </Panel>
    </div>
  );
}

/* ---------------- Today's session orchestration ---------------- */
export function TodaySession({ lang, state, today, update, onOpen, onExit }: {
  lang: HelpLang; state: ProgressState; today: string;
  update: (fn: (s: ProgressState) => ProgressState) => void;
  onOpen: Open; onExit: () => void;
}) {
  const session = state.guidedSession?.day === today
    ? state.guidedSession
    : { day: today, phase: "review" as const, reviewed: 0, correct: 0, forgotten: 0, xp: 0, startedAt: Date.now() };
  const setPhase = (phase: typeof session.phase, extra: Partial<typeof session> = {}) =>
    update((s) => ({ ...s, guidedSession: { ...session, ...extra, phase } }));
  const rec = recommendNext(state);
  const last = state.lastActivity && !state.lastActivity.done ? state.lastActivity : null;
  const phases = ["review", "continue", "speaking", "recall"] as const;
  const phaseIdx = session.phase === "done" ? 4 : phases.indexOf(session.phase);

  const header = (
    <div>
      <div className="flex items-center gap-3">
        <Btn variant="icon" onClick={onExit} aria-label="✕">✕</Btn>
        <Heading className="flex-1" title={<>{L(lang, "Session dyal lyoum", "Today's Session", "Session du jour")}</>} />
      </div>
      <div className="flex gap-2 mt-3 flex-wrap">
        {phases.map((p, i) => (
          <Pill key={p} tone={i < phaseIdx ? "ok" : i === phaseIdx ? "accent" : "neutral"}>
            {i < phaseIdx ? "✓" : i + 1} {L(lang,
              ({ review: "المراجعة", continue: "كمّل", speaking: "الهضرة", recall: "التذكر" } as Record<string, string>)[p],
              ({ review: "Review", continue: "Continue", speaking: "Speaking", recall: "Recall" } as Record<string, string>)[p],
              ({ review: "Révision", continue: "Continue", speaking: "Oral", recall: "Rappel" } as Record<string, string>)[p])}
          </Pill>
        ))}
      </div>
    </div>
  );

  if (session.phase === "review") {
    return (<div>{header}
      <div className="mt-4"><GuidedReview lang={lang} state={state} update={update} onExit={onExit}
        onDone={(r) => setPhase("continue", { reviewed: r.reviewed, correct: r.correct, forgotten: r.forgotten, xp: session.xp + Math.round(r.correct * 5 * difficultyFor(currentLevel(state)).xpMultiplier) })} /></div>
      <Btn variant="link" className="w-full mt-3" onClick={() => setPhase("continue")}>
        {L(lang, "تخطى المراجعة", "Skip review →", "Passer la révision →")}</Btn>
    </div>);
  }
  if (session.phase === "continue") {
    return (<div>{header}
      <Panel className="mt-4">
        <p className="text-xl font-semibold break-words">{last ? last.title : rec.title}</p>
        <Meta className="truncate mt-1">{last
          ? L(lang, "Kammel fin wa9afti · 5–10 min", "Continue where you left off · 5–10 min", "Continue où tu t'es arrêté · 5–10 min")
          : `${L(lang, rec.reasonDarija, rec.reasonEn, rec.reasonFr)} · 5–10 min`}</Meta>
        <Btn variant="primary" className="w-full mt-4" onClick={() => last ? onOpen(last.view, last.id) : onOpen(rec.view, rec.id)}>
          ▶️ {L(lang, "Bda", "Start", "Commencer")}
        </Btn>
        <Btn variant="link" className="w-full mt-2" onClick={() => setPhase("speaking")}>
          {L(lang, "ساليت / تخطى للهضرة", "Done / Skip → Speaking", "Terminé / Passer à l'oral")}</Btn>
      </Panel>
    </div>);
  }
  if (session.phase === "speaking") {
    return (<div>{header}
      <div className="mt-4"><SpeakingPractice lang={lang} state={state} update={update} onExit={onExit}
        onDone={(r) => setPhase("recall", {
          xp: session.xp + Math.round(15 * difficultyFor(currentLevel(state)).xpMultiplier),
          speakingCorrect: r?.correct ?? 0, speakingTotal: r?.total ?? 0,
        })} /></div>
    </div>);
  }
  if (session.phase === "recall") {
    return (<div>{header}
      <div className="mt-4"><SameDayRecall lang={lang} state={state} today={today} update={update} onExit={onExit}
        onDone={(r) => setPhase("done", { recallCorrect: r.correct, recallTotal: r.total })} /></div>
      <Btn variant="link" className="w-full mt-3" onClick={() => setPhase("done")}>
        {L(lang, "تخطى التذكر", "Skip recall →", "Passer le rappel →")}</Btn>
    </div>);
  }
  const tomorrow = forecast(state)[1] ?? 0;
  const totalAnswered = session.reviewed + (session.speakingTotal ?? 0) + (session.recallTotal ?? 0);
  const totalCorrect = session.correct + (session.speakingCorrect ?? 0) + (session.recallCorrect ?? 0);
  const stars = sessionStars(totalCorrect, totalAnswered);
  const game = hud(state, today);
  return (
    <div>{header}
      <Confetti pieces={24} />
      <Panel className="text-center mt-4">
        <div className="text-5xl tracking-[0.2em] anim-pop" aria-label={`${stars} stars`}>
          {[0, 1, 2].map((i) => (
            <span key={i} className={i < stars ? "text-[rgb(var(--warn))]" : "text-control"}>★</span>
          ))}
        </div>
        <h3 className="font-semibold text-2xl mt-3">{L(lang, "ساليتي session اليوم", "Today's session done", "Session du jour terminée")}</h3>
        <div className="mt-4 text-left"><CompanionReaction lang={lang} event="finish" /></div>
        <p className="mt-3 text-lg font-semibold tabular-nums">+{session.xp} XP · {game.xp} XP</p>
        <p className="mt-1 text-ink2 tabular-nums">
          {L(lang, `أيام متتالية: ${game.streak}`, `Streak: ${game.streak} days`, `Série : ${game.streak} jours`)}
          {" · "}{L(lang, `غدا: ${tomorrow} مراجعة`, `Tomorrow: ${tomorrow} reviews`, `Demain : ${tomorrow} révisions`)}
        </p>
        {(session.speakingTotal ?? 0) > 0 && (
          <Meta className="mt-2">
            {L(lang, "هضرة", "Speaking", "Oral")} {session.speakingCorrect}/{session.speakingTotal}
            {(session.recallTotal ?? 0) > 0 ? ` · ${L(lang, "التذكر", "Recall", "Rappel")} ${session.recallCorrect}/${session.recallTotal}` : ""}
          </Meta>
        )}
        <Meta className="mt-4">
          {L(lang, "اللي جاي", "Next unlock", "Prochain déblocage")} : {rec.title.replace(/^[\u{1F300}-\u{1FAFF}\u2600-\u27BF\uFE0F\s]+/u, "")}
        </Meta>
        <Btn variant="primary" className="w-full mt-4 min-h-[56px]" onClick={onExit}>
          {L(lang, "رجع لليوم", "Back to today", "Retour à aujourd'hui")}
        </Btn>
        <Btn variant="link" className="w-full mt-1" onClick={() => onOpen("curriculum")}>
          {L(lang, "شوف الطريق", "See the path", "Voir le parcours")}
        </Btn>
      </Panel>
    </div>
  );
}

/* ---------------- Real progress block (Taqaddom) ---------------- */
export function GuidedProgress({ lang, state, today }: { lang: HelpLang; state: ProgressState; today: string }) {
  const fc = forecast(state);
  const forgot = forgotten(state).slice(0, 8);
  const mastered = masteredCounts(state);
  const learnedToday = state.learnedLog.filter((e) => e.day === today);
  return (
    <Panel className="mt-4">
      <PanelTitle>{L(lang, "Progress ha9i9i", "Real progress", "Progrès réel")}</PanelTitle>
      <p className="mt-2">{L(lang, "Lyoum t3allemti", "Learned today", "Appris aujourd'hui")} : {learnedToday.length
        ? learnedToday.map((e) => e.label).join(" · ") : L(lang, "ba9i walo — bda session!", "nothing yet — start a session!", "rien encore — commence une session !")}</p>
      <div className="flex items-center gap-2 mt-2 flex-wrap"><span>{L(lang, "Due lyoum", "Due today", "À réviser aujourd'hui")} :</span>{fc[0] > 0 ? <Pill tone="warning">{fc[0]}</Pill> : <CountPill>{fc[0]}</CountPill>}<Meta>· {L(lang, "ghedda", "tomorrow", "demain")} : {fc[1]}</Meta></div>
      <div className="flex items-end gap-1.5 mt-3" aria-label="Review forecast 7 days">
        {fc.map((n, i) => (
          <div key={i} className="flex-1 text-center">
            <div className={`rounded-t-lg mx-auto ${i === 0 && n > 0 ? "bg-primary" : "bg-control"}`} style={{ height: `${8 + Math.min(48, n * 4)}px`, width: "70%" }} />
            <div className="font-medium text-xs mt-1 tabular-nums">{n}</div>
            <div className="text-muted text-[11px]">{i === 0 ? L(lang, "lyoum", "today", "auj.") : `+${i}j`}</div>
          </div>
        ))}
      </div>
      {forgot.length > 0 && (
        <div className="mt-4">
          <PanelTitle>{L(lang, "Expressions li katnsa bzaf", "Expressions you keep forgetting", "Expressions que tu oublies souvent")}</PanelTitle>
          <div className="divide-y divide-line">
            {forgot.map((e) => (
              <Row key={e.id} className="py-2" title={e.front}
                meta={<>({meaningFor(e, lang)}){e.source ? ` · ${e.source}` : ""}</>}
                trailing={<Pill tone="warning">↺{e.lapses}</Pill>} />
            ))}
          </div>
        </div>
      )}
      <Meta className="truncate mt-3">{mastered.chapters} {L(lang, "chapitres", "chapters", "chapitres")} · {mastered.lessons} {L(lang, "leçons", "lessons", "leçons")} · {mastered.stories} {L(lang, "histoires", "stories", "histoires")} · {mastered.words} {L(lang, "kalemat mastered", "words mastered", "mots maîtrisés")}</Meta>
      <div className="mt-3 space-y-2">
        {guidedLevels(state).map(({ level, pct }) => (
          <div key={level} className="flex items-center gap-2">
            {/* level color lives only in this small dot */}
            <span aria-hidden className="inline-block w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: LEVEL_META[level as LearnerLevel].color }} />
            <span className="font-medium w-8">{level}</span>
            <div className="flex-1"><Progress value={pct / 100} /></div>
            <span className="font-medium w-12 text-right tabular-nums">{pct}%</span>
          </div>
        ))}
      </div>
      <Meta className="mt-2">{L(lang,
        "Estimation 3la hsab contenu mastered — B1/B2 ghir extensions daba, machi cours kamel.",
        "Estimate from mastered content — B1/B2 are extensions only for now, not a full course.",
        "Estimation selon le contenu maîtrisé — B1/B2 sont des extensions pour l'instant.")}</Meta>
      <p className="hidden">{dayKey(new Date())}</p>
    </Panel>
  );
}
