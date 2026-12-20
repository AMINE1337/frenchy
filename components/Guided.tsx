"use client";

import { useMemo, useState } from "react";
import type { HelpLang } from "../lib/types";
import type { ProgressState } from "../lib/storage";
import { currentStreak, dayKey, xpEarnedToday } from "../lib/storage";
import { pick as L } from "../lib/i18n";
import {
  contextVariant, dueCount as guidedDueCount, dueEntries, forecast, forgotten,
  gradeEntry, levelProgress as guidedLevels, masteredCounts, migratedSrs,
  recommendNext, reviewQuestion, seedPool, type Grade,
} from "../lib/guided";
import { Btn, Card, CountPill, Empty, Figure, Heading, Mascot, Meta, Panel, PanelTitle, Pill, Progress, Row } from "./ui";
import { LevelBadge } from "./LevelPicker";
import { LEVEL_FOCUS, LEVEL_META, currentLevel, difficultyFor, levelCounts, type LearnerLevel } from "../lib/level";

type Open = (view: string, id?: string) => void;

/* ---------------- Guided home: exactly 3 cards + 1 button ---------------- */
export function GuidedHome({ lang, state, today, onOpen, onExplore, onPickLevel }: {
  lang: HelpLang; state: ProgressState; today: string; onOpen: Open; onExplore: () => void;
  onPickLevel?: (l: LearnerLevel) => void;
}) {
  const level = currentLevel(state);
  const diff = difficultyFor(level);
  const due = guidedDueCount(state);
  const rec = recommendNext(state);
  const last = state.lastActivity && !state.lastActivity.done ? state.lastActivity : null;
  // Continue follows the CURRENT LEVEL (switching level changes it);
  // exact resume stays available as a secondary link below the card.
  const contTitle = rec.title;
  const contReason = L(lang, rec.reasonDarija, rec.reasonEn, rec.reasonFr);
  const counts = levelCounts()[level];
  const focus = LEVEL_FOCUS[level];
  const learnedToday = state.learnedLog.filter((e) => e.day === today).length;
  const mastered = masteredCounts(state);
  const session = state.guidedSession?.day === today && state.guidedSession.phase !== "done"
    ? state.guidedSession : null;
  const streak = currentStreak(state, today);

  return (
    <div>
      {/* moment: the mascot keeps its greeting */}
      <Mascot lang={lang} line={L(lang,
        "Salam Amine! Ma tfekkerch chnou t9ra lyoum — ana nguidek. 👇",
        "Hi Amine! Don't wonder what to study today — I'll guide you. 👇",
        "Salut ! Ne cherche pas quoi étudier — je te guide. 👇")} />
      <div className="flex items-center gap-2 mt-4 flex-wrap">
        {onPickLevel && <LevelBadge lang={lang} state={state} onPick={onPickLevel} big onOpenCurriculum={() => onOpen("curriculum")} />}
        <Meta className="flex-1 min-w-[180px] truncate">
          {L(lang, LEVEL_META[level].canDarija, LEVEL_META[level].canEn, LEVEL_META[level].canFr)}
        </Meta>
      </div>

      <Panel className="mt-4">
        <Row
          onClick={() => onOpen("curriculum")}
          leading={<span aria-hidden className="inline-block w-2 h-2 rounded-full" style={{ backgroundColor: LEVEL_META[level].color }} />}
          title={<>🗺️ {level} · {L(lang, "Focus dyal lyoum", "Today's focus", "Objectif du jour")}</>}
          meta={<>{L(lang, focus.darija, focus.en, focus.fr)} · 📐 {focus.grammar} · 📚 {counts.words} · 💬 {counts.dialogues} · 🗣️ {counts.oral} → {L(lang, "Parcours par niveau", "Level curriculum", "Parcours par niveau")}</>}
          trailing={<span aria-hidden className="text-muted">›</span>}
        />
        <div className="flex items-center gap-2 mt-3 flex-wrap">
          <CountPill>🔥 {streak}</CountPill>
          <CountPill>⭐ {xpEarnedToday(state, today)}{state.dailyGoalXp ? `/${state.dailyGoalXp}` : ""} XP</CountPill>
          {due > 0
            ? <Pill tone="warning">🔁 {due} due</Pill>
            : <CountPill>🔁 {due} due</CountPill>}
        </div>

        {/* the one primary action of this view */}
        <Btn variant="primary" className="w-full mt-4 min-h-[64px] text-lg" onClick={() => onOpen("session")}>
          ▶️ {session
            ? L(lang, "Kammel session dyal lyoum", "Resume today's session", "Reprendre la session du jour")
            : L(lang, "Bda session dyal lyoum", "Start Today's Session", "Commencer la session du jour")}
        </Btn>
        <Meta className="truncate mt-2 text-center">
          🔁 Review ({diff.reviewCap}) → ▶️ Continue → 🗣️ Speaking ({diff.speakingExpressions}) · ~15 min · ⭐×{diff.xpMultiplier}
        </Meta>
      </Panel>

      <Panel className="mt-4">
        <div className="divide-y divide-line">
          <Row
            onClick={() => onOpen("guided-review")}
            leading={<span className="text-2xl">🔁</span>}
            title={L(lang, "Review — raje3 li ghadi tnsa", "Review — before you forget", "Révision — avant d'oublier")}
            meta={due > 0
              ? L(lang, `${due} haja due daba · ~5 min`, `${due} items due now · ~5 min`, `${due} éléments à réviser · ~5 min`)
              : L(lang, "Walo due daba — bravo! · ~5 min", "Nothing due — well done! · ~5 min", "Rien à réviser — bravo ! · ~5 min")}
            trailing={due > 0 ? <Pill tone="warning">{due}</Pill> : <span aria-hidden className="text-muted">›</span>}
          />
          <Row
            onClick={() => onOpen(rec.view, rec.id)}
            leading={<span className="text-2xl">▶️</span>}
            title={<>{L(lang, "Kammel t3allem", "Continue Learning", "Continuer à apprendre")} · {level} · {contTitle}</>}
            meta={<>{contReason} · 5–10 min</>}
            trailing={<span aria-hidden className="text-muted">›</span>}
          />
          {last && last.title !== contTitle && (
            <Row
              onClick={() => onOpen(last.view, last.id)}
              leading={<span className="text-2xl">↩️</span>}
              title={<>{L(lang, "Kammel fin wa9afti", "Resume where you left off", "Reprendre où tu t'es arrêté")} : {last.title}</>}
              trailing={<span aria-hidden className="text-muted">›</span>}
            />
          )}
          <Row
            onClick={() => onOpen("ana")}
            leading={<span className="text-2xl">🗣️</span>}
            title={L(lang, "Speaking — Ana li kandwi 🗣️", "Speaking — I am the one speaking 🗣️", "Pratique orale — C'est moi qui parle 🗣️")}
            meta={L(lang, "Expressions dyal lyoum f conversation · 3–5 min · kteb w 9ra b soutek (bla audio)",
              "Today's expressions in conversation · 3–5 min · type + read aloud (no audio)",
              "Les expressions du jour en conversation · 3–5 min · écris et lis à voix haute (sans audio)")}
            trailing={<span aria-hidden className="text-muted">›</span>}
          />
          <Row
            onClick={() => onOpen("darija")}
            leading={<span className="text-2xl">🇲🇦</span>}
            title={L(lang, "Nta deja kat3raf français! Tomobil, biro, lconji…", "You already speak French! Tomobil, biro, lconji…", "Tu parles déjà français ! Tomobil, biro, lconji…")}
            trailing={<span aria-hidden className="text-muted">→</span>}
          />
        </div>
      </Panel>

      <div className="grid grid-cols-3 gap-2 sm:gap-3 mt-4">
        <Card className="text-center">
          <Figure className="justify-center">{learnedToday}</Figure>
          <Meta className="truncate">{L(lang, "t3allemti lyoum", "learned today", "appris aujourd'hui")}</Meta>
        </Card>
        <Card className="text-center">
          <Figure className="justify-center">{due}</Figure>
          <Meta className="truncate">{L(lang, "khasshom review", "to review", "à réviser")}</Meta>
        </Card>
        <Card className="text-center">
          <Figure className="justify-center">{mastered.total}</Figure>
          <Meta className="truncate">{L(lang, "lessons mastered", "lessons mastered", "leçons maîtrisées")}</Meta>
        </Card>
      </div>

      <Btn variant="secondary" className="w-full mt-4 min-h-[56px]" onClick={onExplore}>
        🧭 Explore — {L(lang, "bibliothèque kamla", "the full library", "toute la bibliothèque")}
      </Btn>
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
    () => (entry ? reviewQuestion(entry, pool, () => 0.42, reviewLevel) : null),
    [entry, pool, reviewLevel],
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
        <Heading className="flex-1" title="🔁 Review" />
        <CountPill>{idx + 1}/{queue.length}</CountPill>
      </div>
      <div className="mt-3"><Progress value={idx / queue.length} /></div>
      <Panel className="mt-4">
        <Pill>{question.type} · {entry.kind}</Pill>
        {question.source && <Meta className="inline ml-2">📚 {question.source}</Meta>}
        <p className="font-semibold text-xl mt-3 break-words">{question.prompt}</p>
        {question.hint && <p className="text-ink2 mt-2 break-words">{question.hint}</p>}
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
            <p className="font-semibold">{picked === question.answer ? "✅ Bravo!" : `❌ ${L(lang, "Ljawab", "Answer", "Réponse")} : ${question.answer}`}</p>
            <p className="text-ink2 mt-1">{L(lang, "Kifach kant? Jawbek kaybadal wa9t review jay (1/3/7/14/30 jours).",
              "How was it? Your answer sets the next review (1/3/7/14/30 days).",
              "C'était comment ? Ta réponse fixe la prochaine révision (1/3/7/14/30 jours).")}</p>
            <div className="grid grid-cols-4 gap-2 mt-3">
              {([["again", "↺ Again"], ["hard", "😓 Hard"], ["good", "✓ Good"], ["easy", "😎 Easy"]] as [Grade, string][]).map(([g, label]) => (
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

/* ---------------- Speaking practice (typed + read aloud, no audio) ---------------- */
export function SpeakingPractice({ lang, state, update, onDone, onExit }: {
  lang: HelpLang; state: ProgressState;
  update: (fn: (s: ProgressState) => ProgressState) => void;
  onDone: () => void; onExit: () => void;
}) {
  const items = useMemo(() => {
    const due = dueEntries(state).filter((e) => e.kind === "phrase" || e.kind === "oral" || e.kind === "verb");
    return (due.length ? due : seedPool(state)).slice(0, difficultyFor(currentLevel(state)).speakingExpressions);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [idx, setIdx] = useState(0);
  const [text, setText] = useState("");
  const [revealed, setRevealed] = useState(false);
  const entry = items[idx];
  if (!entry) return null;
  const keywords = entry.front.toLowerCase().replace(/[.,!?«»]/g, "").split(/\s+/).filter((w) => w.length > 2);
  const used = keywords.filter((k) => text.toLowerCase().includes(k)).length;
  const minWords = difficultyFor(currentLevel(state)).speakingMinWords;
  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
  const ok = used >= Math.max(1, Math.ceil(keywords.length / 2)) && wordCount >= Math.min(minWords, keywords.length + 2);
  return (
    <div>
      <div className="flex items-center gap-3">
        <Btn variant="icon" onClick={onExit} aria-label="✕">✕</Btn>
        <Heading className="flex-1" title="🗣️ Speaking" />
        <CountPill>{idx + 1}/{items.length}</CountPill>
      </div>
      <p className="text-ink2 mt-2">{L(lang,
        "Bla audio: kteb jawabek, men be3d 9rah b soutek 3 marrat. Nta howa sout.",
        "No audio: type your reply, then read it aloud 3 times. You are the voice.",
        "Sans audio : écris ta réponse, puis lis-la à voix haute 3 fois. C'est toi la voix.")}</p>
      <Panel className="mt-3">
        <p className="font-semibold text-lg break-words">{contextVariant(entry, idx)}</p>
        <p className="mt-2">{L(lang, "Sta3mel", "Use", "Utilise")} : « <span className="font-semibold">{entry.front}</span> » ({entry.back}) · {L(lang, `jawb b ${difficultyFor(currentLevel(state)).speakingMinWords}+ kalemat`, `answer in ${difficultyFor(currentLevel(state)).speakingMinWords}+ words`, `réponds en ${difficultyFor(currentLevel(state)).speakingMinWords}+ mots`)}</p>
        {entry.source && <Meta className="truncate mt-1">📚 {entry.source}</Meta>}
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3}
          placeholder={L(lang, "Kteb b français…", "Type in French…", "Écris en français…")}
          className="mt-3 w-full rounded-[var(--r)] border border-line bg-surface2 px-4 py-3 outline-none focus:border-ink" />
        {!revealed ? (
          <Btn variant="primary" className="w-full mt-3" onClick={() => setRevealed(true)}>
            {L(lang, "Checki w chouf modèle", "Check & see model", "Vérifier et voir le modèle")}
          </Btn>
        ) : (
          <div className="mt-3">
            <p className="font-semibold">{ok ? "✅ " + L(lang, "Mzyan! Sta3melti l'expression.", "Good! You used the expression.", "Bien ! Tu as utilisé l'expression.")
              : "💡 " + L(lang, "Jarreb tzid l'expression kamla.", "Try including the full expression.", "Essaie d'inclure l'expression complète.")}</p>
            <p className="mt-2 break-words">🗣️ « {entry.example ?? entry.front} »</p>
            <p className="text-ink2">{L(lang, "Daba 9raha b soutek 3 marrat, b chunks:", "Now read it aloud 3 times, in chunks:", "Maintenant lis-la à voix haute 3 fois, par groupes :")}</p>
            <p className="font-semibold text-lg mt-1 break-words">{(entry.example ?? entry.front).split(" ").join(" · ")}</p>
            <Btn variant="primary" className="w-full mt-4" onClick={() => {
              update((s) => ({ ...s, srs: { ...migratedSrs(s), [entry.id]: gradeEntry(entry, ok ? "good" : "hard") } }));
              setText(""); setRevealed(false);
              if (idx + 1 >= items.length) onDone(); else setIdx(idx + 1);
            }}>{idx + 1 >= items.length ? "✓ " + L(lang, "Sali", "Finish", "Terminer") : "→ " + L(lang, "Jay", "Next", "Suivant")}</Btn>
          </div>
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
  const phases = ["review", "continue", "speaking"] as const;
  const phaseIdx = session.phase === "done" ? 3 : phases.indexOf(session.phase);

  const header = (
    <div>
      <div className="flex items-center gap-3">
        <Btn variant="icon" onClick={onExit} aria-label="✕">✕</Btn>
        <Heading className="flex-1" title={<>▶️ {L(lang, "Session dyal lyoum", "Today's Session", "Session du jour")}</>} />
      </div>
      <div className="flex gap-2 mt-3 flex-wrap">
        {phases.map((p, i) => (
          <Pill key={p} tone={i < phaseIdx ? "ok" : i === phaseIdx ? "accent" : "neutral"}>
            {i < phaseIdx ? "✓" : i + 1} {p === "review" ? "🔁 Review" : p === "continue" ? "▶️ Continue" : "🗣️ Speaking"}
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
        {L(lang, "Skip review →", "Skip review →", "Passer la révision →")}</Btn>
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
          {L(lang, "Salit / Skip → Speaking", "Done / Skip → Speaking", "Terminé / Passer → Speaking")}</Btn>
      </Panel>
    </div>);
  }
  if (session.phase === "speaking") {
    return (<div>{header}
      <div className="mt-4"><SpeakingPractice lang={lang} state={state} update={update} onExit={onExit}
        onDone={() => setPhase("done", { xp: session.xp + Math.round(15 * difficultyFor(currentLevel(state)).xpMultiplier) })} /></div>
    </div>);
  }
  const tomorrow = forecast(state)[1] ?? 0;
  return (
    <div>{header}
      <Panel className="text-center mt-4">
        <div className="text-7xl anim-float">🦊🎉</div>
        <h3 className="font-semibold text-xl mt-3">{L(lang, "Session salat! Bravo Amine!", "Session complete! Bravo!", "Session terminée ! Bravo !")}</h3>
        <div className="grid grid-cols-3 gap-2 mt-4">
          <Card><Figure>{session.correct}</Figure><Meta className="truncate">{L(lang, "t3allemti", "learned", "appris")}</Meta></Card>
          <Card><Figure>{session.reviewed}</Figure><Meta className="truncate">reviewed</Meta></Card>
          <Card><Figure>{session.forgotten}</Figure><Meta className="truncate">{L(lang, "nsiti (ghadi yrje3ou)", "forgotten (they'll return)", "oubliés (ils reviendront)")}</Meta></Card>
        </div>
        <p className="mt-3">⭐ +{session.xp} XP · 🔁 {L(lang, `Ghedda: ${tomorrow} review`, `Tomorrow: ${tomorrow} reviews`, `Demain : ${tomorrow} révisions`)}</p>
        <Btn variant="primary" className="w-full mt-4" onClick={onExit}>🏠 {L(lang, "Rje3 l Accueil", "Back home", "Retour à l'accueil")}</Btn>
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
      <PanelTitle>🧭 {L(lang, "Progress ha9i9i", "Real progress", "Progrès réel")}</PanelTitle>
      <p className="mt-2">{L(lang, "Lyoum t3allemti", "Learned today", "Appris aujourd'hui")} : {learnedToday.length
        ? learnedToday.map((e) => e.label).join(" · ") : L(lang, "ba9i walo — bda session!", "nothing yet — start a session!", "rien encore — commence une session !")}</p>
      <div className="flex items-center gap-2 mt-2 flex-wrap"><span>🔁 {L(lang, "Due lyoum", "Due today", "À réviser aujourd'hui")} :</span>{fc[0] > 0 ? <Pill tone="warning">{fc[0]}</Pill> : <CountPill>{fc[0]}</CountPill>}<Meta>· {L(lang, "ghedda", "tomorrow", "demain")} : {fc[1]}</Meta></div>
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
          <PanelTitle>🧠 {L(lang, "Expressions li katnsa bzaf", "Expressions you keep forgetting", "Expressions que tu oublies souvent")}</PanelTitle>
          <div className="divide-y divide-line">
            {forgot.map((e) => (
              <Row key={e.id} className="py-2" title={e.front}
                meta={<>({e.back}){e.source ? ` · 📚 ${e.source}` : ""}</>}
                trailing={<Pill tone="warning">↺{e.lapses}</Pill>} />
            ))}
          </div>
        </div>
      )}
      <Meta className="truncate mt-3">🏆 {mastered.chapters} {L(lang, "chapitres", "chapters", "chapitres")} · {mastered.lessons} {L(lang, "leçons", "lessons", "leçons")} · {mastered.stories} {L(lang, "histoires", "stories", "histoires")} · {mastered.words} {L(lang, "kalemat mastered", "words mastered", "mots maîtrisés")}</Meta>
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
