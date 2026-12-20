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
import { ChunkyButton, GhostButton, Mascot, ProgressBar } from "./ui";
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

  const card = "pressable w-full text-left bg-paper rounded-4xl shadow-card p-5 min-h-[104px]";
  return (
    <div>
      <Mascot lang={lang} line={L(lang,
        "Salam Amine! Ma tfekkerch chnou t9ra lyoum — ana nguidek. 👇",
        "Hi Amine! Don't wonder what to study today — I'll guide you. 👇",
        "Salut ! Ne cherche pas quoi étudier — je te guide. 👇")} />
      <div className="flex items-center gap-2 mt-3 flex-wrap">
        {onPickLevel && <LevelBadge lang={lang} state={state} onPick={onPickLevel} big onOpenCurriculum={() => onOpen("curriculum")} />}
        <span className="font-bold text-ink/75 text-sm flex-1 min-w-[180px]">
          {L(lang, LEVEL_META[level].canDarija, LEVEL_META[level].canEn, LEVEL_META[level].canFr)}
        </span>
      </div>
      <button type="button" onClick={() => onOpen("curriculum")}
        className="pressable w-full text-left rounded-4xl shadow-card p-4 mt-3 text-white"
        style={{ backgroundColor: LEVEL_META[level].color }}>
        <span className="block font-black text-lg">🗺️ {level} · {L(lang, "Focus dyal lyoum", "Today's focus", "Objectif du jour")}</span>
        <span className="block font-bold text-white/90 mt-0.5 break-words">{L(lang, focus.darija, focus.en, focus.fr)}</span>
        <span className="block font-bold text-white/85 text-sm mt-1">📐 {focus.grammar} · 📚 {counts.words} · 💬 {counts.dialogues} · 🗣️ {counts.oral} → {L(lang, "Parcours par niveau", "Level curriculum", "Parcours par niveau")}</span>
      </button>
      <div className="flex items-center gap-2 mt-3 font-black text-sm">
        <span className="bg-paper rounded-full px-3 py-1.5 shadow-card">🔥 {streak}</span>
        <span className="bg-paper rounded-full px-3 py-1.5 shadow-card">⭐ {xpEarnedToday(state, today)}{state.dailyGoalXp ? `/${state.dailyGoalXp}` : ""} XP</span>
        <span className="bg-paper rounded-full px-3 py-1.5 shadow-card">🔁 {due} due</span>
      </div>

      <button type="button" onClick={() => onOpen("session")}
        className="btn-chunky w-full mt-4 rounded-4xl bg-leaf text-white font-black text-xl sm:text-2xl py-5 px-4 min-h-[72px]">
        ▶️ {session
          ? L(lang, "Kammel session dyal lyoum", "Resume today's session", "Reprendre la session du jour")
          : L(lang, "Bda session dyal lyoum", "Start Today's Session", "Commencer la session du jour")}
        <span className="block text-sm font-bold text-white/90 mt-1">
          🔁 Review ({diff.reviewCap}) → ▶️ Continue → 🗣️ Speaking ({diff.speakingExpressions}) · ~15 min · ⭐×{diff.xpMultiplier}
        </span>
      </button>

      <div className="grid gap-3 mt-4">
        <button type="button" className={card} onClick={() => onOpen("guided-review")}>
          <span className="text-2xl font-black">🔁 {L(lang, "Review — raje3 li ghadi tnsa", "Review — before you forget", "Révision — avant d'oublier")}</span>
          <span className="block font-bold text-ink/70 mt-1">
            {due > 0
              ? L(lang, `${due} haja due daba · ~5 min`, `${due} items due now · ~5 min`, `${due} éléments à réviser · ~5 min`)
              : L(lang, "Walo due daba — bravo! · ~5 min", "Nothing due — well done! · ~5 min", "Rien à réviser — bravo ! · ~5 min")}
          </span>
        </button>
        <button type="button" className={card} onClick={() => onOpen(rec.view, rec.id)}>
          <span className="text-2xl font-black">▶️ {L(lang, "Kammel t3allem", "Continue Learning", "Continuer à apprendre")} · {level}</span>
          <span className="block font-bold mt-1 break-words">{contTitle}</span>
          <span className="block font-bold text-ink/70">{contReason} · 5–10 min</span>
        </button>
        {last && last.title !== contTitle && (
          <button type="button" onClick={() => onOpen(last.view, last.id)}
            className="pressable w-full text-left font-extrabold text-ink/75 bg-cream rounded-3xl px-4 py-3 min-h-[48px] break-words">
            ↩️ {L(lang, "Kammel fin wa9afti", "Resume where you left off", "Reprendre où tu t'es arrêté")} : {last.title}
          </button>
        )}
        <button type="button" className={card} onClick={() => onOpen("speaking")}>
          <span className="text-2xl font-black">🗣️ {L(lang, "Speaking Practice", "Speaking Practice", "Pratique orale")}</span>
          <span className="block font-bold text-ink/70 mt-1">
            {L(lang, "Expressions dyal lyoum f conversation · 3–5 min · kteb w 9ra b soutek (bla audio)",
              "Today's expressions in conversation · 3–5 min · type + read aloud (no audio)",
              "Les expressions du jour en conversation · 3–5 min · écris et lis à voix haute (sans audio)")}
          </span>
        </button>
      </div>

      <div className="bg-paper rounded-4xl shadow-card p-4 mt-4 grid grid-cols-3 gap-2 text-center">
        <div><div className="font-black text-xl">{learnedToday}</div>
          <div className="font-bold text-ink/70 text-xs">{L(lang, "t3allemti lyoum", "learned today", "appris aujourd'hui")}</div></div>
        <div><div className="font-black text-xl">{due}</div>
          <div className="font-bold text-ink/70 text-xs">{L(lang, "khasshom review", "to review", "à réviser")}</div></div>
        <div><div className="font-black text-xl">{mastered.total}</div>
          <div className="font-bold text-ink/70 text-xs">{L(lang, "lessons mastered", "lessons mastered", "leçons maîtrisées")}</div></div>
      </div>

      <button type="button" onClick={() => onOpen("darija")}
        className="pressable w-full rounded-3xl text-white font-black py-3.5 px-4 text-left shadow-card"
        style={{ background: "linear-gradient(135deg,#9A3412,#C1272D)" }}>
        🇲🇦 {L(lang, "Nta deja kat3raf français! Tomobil, biro, lconji…", "You already speak French! Tomobil, biro, lconji…", "Tu parles déjà français ! Tomobil, biro, lconji…")} →
      </button>
      <button type="button" onClick={onExplore}
        className="pressable w-full mt-4 rounded-4xl border-[3px] border-ink/10 bg-cream font-black text-lg py-4 min-h-[60px]">
        🧭 Explore — {L(lang, "bibliothèque kamla", "the full library", "toute la bibliothèque")}
      </button>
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
      <div className="text-center py-14">
        <div className="text-8xl anim-float">🦊🎉</div>
        <p className="font-black text-xl mt-4">{L(lang, "Safi! Walo due daba.", "Done! Nothing due now.", "Terminé ! Rien à réviser.")}</p>
        <ChunkyButton className="mt-6" onClick={() => onDone(stats)}>✓ {L(lang, "Kammel", "Continue", "Continuer")}</ChunkyButton>
      </div>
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
        <GhostButton onClick={onExit}>✕</GhostButton>
        <h2 className="text-2xl font-black flex-1">🔁 Review</h2>
        <span className="font-black text-ink/70">{idx + 1}/{queue.length}</span>
      </div>
      <ProgressBar value={idx / queue.length} color="#7C5CBF" />
      <div className="bg-paper rounded-4xl shadow-card p-5 mt-4">
        <span className="inline-block bg-bubble rounded-full px-3 py-1 font-black text-xs uppercase">{question.type} · {entry.kind}</span>
        {question.source && <span className="ml-2 font-bold text-ink/70 text-sm">📚 {question.source}</span>}
        <p className="font-black text-xl sm:text-2xl mt-3 break-words">{question.prompt}</p>
        {question.hint && <p className="font-bold text-ink/70 mt-2 break-words">{question.hint}</p>}
        <div className="grid gap-2 mt-4">
          {question.choices.map((c) => (
            <button key={c} type="button" disabled={picked !== null} onClick={() => setPicked(c)}
              className={`pressable text-left rounded-2xl border-[3px] px-4 py-3.5 font-extrabold min-h-[52px] break-words ${
                picked === null ? "border-ink/10 bg-cream"
                : c === question.answer ? "border-leaf bg-good"
                : c === picked ? "border-coral bg-bad" : "border-ink/10 bg-cream opacity-60"}`}>
              {c}
            </button>
          ))}
        </div>
        {picked !== null && (
          <div className="mt-4">
            <p className="font-black">{picked === question.answer ? "✅ Bravo!" : `❌ ${L(lang, "Ljawab", "Answer", "Réponse")} : ${question.answer}`}</p>
            <p className="font-bold text-ink/70 mt-1">{L(lang, "Kifach kant? Jawbek kaybadal wa9t review jay (1/3/7/14/30 jours).",
              "How was it? Your answer sets the next review (1/3/7/14/30 days).",
              "C'était comment ? Ta réponse fixe la prochaine révision (1/3/7/14/30 jours).")}</p>
            <div className="grid grid-cols-4 gap-2 mt-3">
              {([["again", "↺ Again"], ["hard", "😓 Hard"], ["good", "✓ Good"], ["easy", "😎 Easy"]] as [Grade, string][]).map(([g, label]) => (
                <button key={g} type="button" onClick={() => grade(g)}
                  className={`btn-chunky rounded-2xl py-3 font-black min-h-[52px] text-sm sm:text-base ${g === "again" ? "bg-coral text-white" : g === "good" || g === "easy" ? "bg-leaf text-white" : "bg-sun text-[#1E2A32]"}`}>
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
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
        <GhostButton onClick={onExit}>✕</GhostButton>
        <h2 className="text-2xl font-black flex-1">🗣️ Speaking</h2>
        <span className="font-black text-ink/70">{idx + 1}/{items.length}</span>
      </div>
      <p className="font-bold text-ink/70 mt-2">{L(lang,
        "Bla audio: kteb jawabek, men be3d 9rah b soutek 3 marrat. Nta howa sout.",
        "No audio: type your reply, then read it aloud 3 times. You are the voice.",
        "Sans audio : écris ta réponse, puis lis-la à voix haute 3 fois. C'est toi la voix.")}</p>
      <div className="bg-paper rounded-4xl shadow-card p-5 mt-3">
        <p className="font-black text-lg break-words">{contextVariant(entry, idx)}</p>
        <p className="font-bold mt-2">{L(lang, "Sta3mel", "Use", "Utilise")} : « <span className="font-black">{entry.front}</span> » ({entry.back}) · {L(lang, `jawb b ${difficultyFor(currentLevel(state)).speakingMinWords}+ kalemat`, `answer in ${difficultyFor(currentLevel(state)).speakingMinWords}+ words`, `réponds en ${difficultyFor(currentLevel(state)).speakingMinWords}+ mots`)}</p>
        {entry.source && <p className="font-bold text-ink/70 text-sm mt-1">📚 {entry.source}</p>}
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3}
          placeholder={L(lang, "Kteb b français…", "Type in French…", "Écris en français…")}
          className="mt-3 w-full rounded-2xl border-[3px] border-ink/15 bg-cream px-4 py-3 font-bold outline-none focus:border-leaf" />
        {!revealed ? (
          <ChunkyButton className="w-full mt-3" onClick={() => setRevealed(true)}>
            {L(lang, "Checki w chouf modèle", "Check & see model", "Vérifier et voir le modèle")}
          </ChunkyButton>
        ) : (
          <div className="mt-3">
            <p className="font-black">{ok ? "✅ " + L(lang, "Mzyan! Sta3melti l'expression.", "Good! You used the expression.", "Bien ! Tu as utilisé l'expression.")
              : "💡 " + L(lang, "Jarreb tzid l'expression kamla.", "Try including the full expression.", "Essaie d'inclure l'expression complète.")}</p>
            <p className="font-bold mt-2 break-words">🗣️ « {entry.example ?? entry.front} »</p>
            <p className="font-bold text-ink/70">{L(lang, "Daba 9raha b soutek 3 marrat, b chunks:", "Now read it aloud 3 times, in chunks:", "Maintenant lis-la à voix haute 3 fois, par groupes :")}</p>
            <p className="font-black text-lg mt-1 break-words">{(entry.example ?? entry.front).split(" ").join(" · ")}</p>
            <ChunkyButton className="w-full mt-4" onClick={() => {
              update((s) => ({ ...s, srs: { ...migratedSrs(s), [entry.id]: gradeEntry(entry, ok ? "good" : "hard") } }));
              setText(""); setRevealed(false);
              if (idx + 1 >= items.length) onDone(); else setIdx(idx + 1);
            }}>{idx + 1 >= items.length ? "✓ " + L(lang, "Sali", "Finish", "Terminer") : "→ " + L(lang, "Jay", "Next", "Suivant")}</ChunkyButton>
          </div>
        )}
      </div>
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
        <GhostButton onClick={onExit}>✕</GhostButton>
        <h2 className="text-2xl font-black flex-1">▶️ {L(lang, "Session dyal lyoum", "Today's Session", "Session du jour")}</h2>
      </div>
      <div className="flex gap-2 mt-3 font-black text-sm">
        {phases.map((p, i) => (
          <span key={p} className={`rounded-full px-3 py-1.5 ${i < phaseIdx ? "bg-good" : i === phaseIdx ? "bg-ink text-cream" : "bg-paper text-ink/70"}`}>
            {i < phaseIdx ? "✓" : i + 1} {p === "review" ? "🔁 Review" : p === "continue" ? "▶️ Continue" : "🗣️ Speaking"}
          </span>
        ))}
      </div>
    </div>
  );

  if (session.phase === "review") {
    return (<div>{header}
      <div className="mt-4"><GuidedReview lang={lang} state={state} update={update} onExit={onExit}
        onDone={(r) => setPhase("continue", { reviewed: r.reviewed, correct: r.correct, forgotten: r.forgotten, xp: session.xp + Math.round(r.correct * 5 * difficultyFor(currentLevel(state)).xpMultiplier) })} /></div>
      <button type="button" className="w-full mt-3 font-black text-ink/70 py-3" onClick={() => setPhase("continue")}>
        {L(lang, "Skip review →", "Skip review →", "Passer la révision →")}</button>
    </div>);
  }
  if (session.phase === "continue") {
    return (<div>{header}
      <div className="bg-paper rounded-4xl shadow-card p-5 mt-4">
        <p className="text-2xl font-black break-words">{last ? last.title : rec.title}</p>
        <p className="font-bold text-ink/70 mt-1">{last
          ? L(lang, "Kammel fin wa9afti · 5–10 min", "Continue where you left off · 5–10 min", "Continue où tu t'es arrêté · 5–10 min")
          : `${L(lang, rec.reasonDarija, rec.reasonEn, rec.reasonFr)} · 5–10 min`}</p>
        <ChunkyButton className="w-full mt-4" onClick={() => last ? onOpen(last.view, last.id) : onOpen(rec.view, rec.id)}>
          ▶️ {L(lang, "Bda", "Start", "Commencer")}
        </ChunkyButton>
        <button type="button" className="w-full mt-2 font-black text-ink/70 py-3" onClick={() => setPhase("speaking")}>
          {L(lang, "Salit / Skip → Speaking", "Done / Skip → Speaking", "Terminé / Passer → Speaking")}</button>
      </div>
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
      <div className="text-center bg-paper rounded-4xl shadow-card p-6 mt-4">
        <div className="text-7xl anim-float">🦊🎉</div>
        <h3 className="font-black text-2xl mt-3">{L(lang, "Session salat! Bravo Amine!", "Session complete! Bravo!", "Session terminée ! Bravo !")}</h3>
        <div className="grid grid-cols-3 gap-2 mt-4">
          <div className="bg-cream rounded-2xl py-3"><div className="font-black text-xl">{session.correct}</div>
            <div className="font-bold text-ink/70 text-xs">{L(lang, "t3allemti", "learned", "appris")}</div></div>
          <div className="bg-cream rounded-2xl py-3"><div className="font-black text-xl">{session.reviewed}</div>
            <div className="font-bold text-ink/70 text-xs">reviewed</div></div>
          <div className="bg-cream rounded-2xl py-3"><div className="font-black text-xl">{session.forgotten}</div>
            <div className="font-bold text-ink/70 text-xs">{L(lang, "nsiti (ghadi yrje3ou)", "forgotten (they'll return)", "oubliés (ils reviendront)")}</div></div>
        </div>
        <p className="font-bold mt-3">⭐ +{session.xp} XP · 🔁 {L(lang, `Ghedda: ${tomorrow} review`, `Tomorrow: ${tomorrow} reviews`, `Demain : ${tomorrow} révisions`)}</p>
        <ChunkyButton className="w-full mt-4" onClick={onExit}>🏠 {L(lang, "Rje3 l Accueil", "Back home", "Retour à l'accueil")}</ChunkyButton>
      </div>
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
    <div className="bg-paper rounded-4xl shadow-card p-5 mt-4">
      <h3 className="font-black text-xl">🧭 {L(lang, "Progress ha9i9i", "Real progress", "Progrès réel")}</h3>
      <p className="font-bold mt-2">{L(lang, "Lyoum t3allemti", "Learned today", "Appris aujourd'hui")} : {learnedToday.length
        ? learnedToday.map((e) => e.label).join(" · ") : L(lang, "ba9i walo — bda session!", "nothing yet — start a session!", "rien encore — commence une session !")}</p>
      <p className="font-bold mt-1">🔁 {L(lang, "Due lyoum", "Due today", "À réviser aujourd'hui")} : {fc[0]} · {L(lang, "ghedda", "tomorrow", "demain")} : {fc[1]}</p>
      <div className="flex items-end gap-1.5 mt-3" aria-label="Review forecast 7 days">
        {fc.map((n, i) => (
          <div key={i} className="flex-1 text-center">
            <div className="rounded-t-lg bg-grape mx-auto" style={{ height: `${8 + Math.min(48, n * 4)}px`, width: "70%" }} />
            <div className="font-black text-xs mt-1">{n}</div>
            <div className="font-bold text-ink/70 text-[11px]">{i === 0 ? L(lang, "lyoum", "today", "auj.") : `+${i}j`}</div>
          </div>
        ))}
      </div>
      {forgot.length > 0 && (
        <div className="mt-4">
          <p className="font-black">🧠 {L(lang, "Expressions li katnsa bzaf", "Expressions you keep forgetting", "Expressions que tu oublies souvent")}</p>
          <ul className="mt-1 space-y-1 font-bold">
            {forgot.map((e) => <li key={e.id} className="break-words">• {e.front} <span className="text-ink/70">({e.back}){e.source ? ` · 📚 ${e.source}` : ""} · ↺{e.lapses}</span></li>)}
          </ul>
        </div>
      )}
      <p className="font-bold mt-3">🏆 {mastered.chapters} {L(lang, "chapitres", "chapters", "chapitres")} · {mastered.lessons} {L(lang, "leçons", "lessons", "leçons")} · {mastered.stories} {L(lang, "histoires", "stories", "histoires")} · {mastered.words} {L(lang, "kalemat mastered", "words mastered", "mots maîtrisés")}</p>
      <div className="mt-3 space-y-2">
        {guidedLevels(state).map(({ level, pct }) => (
          <div key={level} className="flex items-center gap-2">
            <span className="font-black w-8">{level}</span>
            <div className="flex-1"><ProgressBar value={pct / 100} color={level === "A1" ? "#178A4C" : level === "A2" ? "#12809A" : "#7C5CBF"} height={12} /></div>
            <span className="font-black w-12 text-right">{pct}%</span>
          </div>
        ))}
      </div>
      <p className="font-bold text-ink/70 text-sm mt-2">{L(lang,
        "Estimation 3la hsab contenu mastered — B1/B2 ghir extensions daba, machi cours kamel.",
        "Estimate from mastered content — B1/B2 are extensions only for now, not a full course.",
        "Estimation selon le contenu maîtrisé — B1/B2 sont des extensions pour l'instant.")}</p>
      <p className="hidden">{dayKey(new Date())}</p>
    </div>
  );
}
