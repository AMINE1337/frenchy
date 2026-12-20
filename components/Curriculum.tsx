"use client";

/**
 * Level curriculum map: spiral units A1→B2, 8 per level, free browse.
 * Each card links out via onOpen(view, id):
 *   "chapter" (season chapter id) · "dialogue" · "lesson" (grammar id) ·
 *   "oral" (oral section id or chunk group id).
 * Exit check is playable inline; ≥4/5 marks the unit done (withUnitResult).
 * B1/B2 chapters are A1/A2 core stories replayed as a challenge — labelled.
 * No audio.
 */
import { useMemo, useState } from "react";
import type { HelpLang } from "../lib/types";
import { pick as L } from "../lib/i18n";
import { withUnitResult, type ProgressState } from "../lib/storage";
import { currentLevel, type LearnerLevel } from "../lib/level";
import {
  CURRICULUM_LEVELS, LEVEL_CURRICULUM_META, SPIRAL_NOTE,
  currentUnit, doneCountForLevel, unitsForLevel,
  type CurriculumUnit, type TriText,
} from "../data/curriculum";

export type CurriculumOpen = (view: string, id: string) => void;

const tri = (lang: HelpLang, x: TriText) => L(lang, x.darija, x.english, x.francais);

export function CurriculumMap({ lang, state, update, onOpen, initialLevel }: {
  lang: HelpLang;
  state: ProgressState;
  update: (fn: (s: ProgressState) => ProgressState) => void;
  onOpen: CurriculumOpen;
  initialLevel?: LearnerLevel;
}) {
  const [level, setLevel] = useState<LearnerLevel>(() => initialLevel ?? currentLevel(state));
  const meta = LEVEL_CURRICULUM_META[level];
  const units = useMemo(() => unitsForLevel(level), [level]);
  const recommended = currentUnit(state.unitProgress, level);
  const doneCount = doneCountForLevel(state.unitProgress, level);

  return (
    <div className="w-full max-w-2xl mx-auto px-3 sm:px-4 pb-10">
      <h2 className="font-black text-2xl sm:text-3xl break-words">
        🗺️ {L(lang, "Kharita dyal les niveaux", "Level curriculum map", "Carte des niveaux")}
      </h2>
      <p className="mt-2 text-base opacity-80 break-words">{tri(lang, SPIRAL_NOTE)}</p>

      {/* level tabs */}
      <div className="mt-4 grid grid-cols-4 gap-2" role="tablist"
        aria-label={L(lang, "Khtar niveau", "Choose a level", "Choisis un niveau")}>
        {CURRICULUM_LEVELS.map((lv) => {
          const m = LEVEL_CURRICULUM_META[lv];
          const active = lv === level;
          const done = doneCountForLevel(state.unitProgress, lv);
          return (
            <button key={lv} type="button" role="tab" aria-selected={active}
              onClick={() => setLevel(lv)}
              className="pressable rounded-2xl px-1 py-2 min-h-[52px] font-black text-sm sm:text-base border-2 break-words"
              style={active
                ? { backgroundColor: m.color, color: "#FFFFFF", borderColor: m.color }
                : { backgroundColor: "rgb(var(--paper))", color: "rgb(var(--ink))", borderColor: "rgb(var(--ink) / 0.15)" }}>
              <span aria-hidden>{m.emoji}</span> {lv}
              <span className="block text-xs font-bold opacity-80">{done}/8 ✓</span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 rounded-3xl p-4 text-white shadow-card break-words" style={{ backgroundColor: meta.color }}>
        <p className="font-black text-lg sm:text-xl">{meta.emoji} {level} — {tri(lang, meta.title)}</p>
        <p className="mt-1 font-bold text-sm sm:text-base opacity-95">
          📚 {tri(lang, meta.vocabNote)} · {doneCount}/8 {L(lang, "unités salaw", "units done", "unités terminées")}
        </p>
        {recommended ? (
          <p className="mt-1 text-sm sm:text-base opacity-95">
            ⭐ {L(lang, "Bda hna", "Start here", "Commence ici")} : {recommended.emoji} {tri(lang, recommended.title)}
          </p>
        ) : (
          <p className="mt-1 text-sm sm:text-base opacity-95">
            🏆 {L(lang, "Saliti had niveau kamel, bravo!", "Whole level done, bravo!", "Niveau terminé, bravo !")}
          </p>
        )}
        <p className="mt-1 text-xs sm:text-sm opacity-85">
          {L(lang,
            "T9der tferrej f koulchi b horriya — tartib ghir recommandation.",
            "Browse everything freely — the order is only a recommendation.",
            "Regarde tout librement — l'ordre est seulement une recommandation.")}
        </p>
      </div>

      <div className="mt-4 flex flex-col gap-4">
        {units.map((u) => (
          <UnitCard key={u.id} lang={lang} unit={u} state={state} update={update}
            onOpen={onOpen} recommended={recommended?.id === u.id} />
        ))}
      </div>
    </div>
  );
}

function UnitCard({ lang, unit: u, state, update, onOpen, recommended }: {
  lang: HelpLang;
  unit: CurriculumUnit;
  state: ProgressState;
  update: (fn: (s: ProgressState) => ProgressState) => void;
  onOpen: CurriculumOpen;
  recommended: boolean;
}) {
  const meta = LEVEL_CURRICULUM_META[u.level];
  const progress = state.unitProgress?.[u.id];
  const done = progress?.done === true;
  const isChallengeChapter = u.level === "B1" || u.level === "B2";

  return (
    <section
      className="rounded-3xl bg-paper text-ink shadow-card p-4 border-2 break-words"
      style={{ borderColor: recommended ? meta.color : "rgb(var(--ink) / 0.08)" }}
      aria-label={`${u.level} ${u.n}. ${tri(lang, u.title)}`}>
      <div className="flex items-start gap-3">
        <span className="text-3xl shrink-0" aria-hidden>{u.emoji}</span>
        <div className="flex-1 min-w-0">
          <h3 className="font-black text-lg leading-snug">
            {u.level} · {u.n}. {tri(lang, u.title)}
            {done && <span className="ml-2" aria-label={L(lang, "sala", "done", "terminé")}>✅</span>}
          </h3>
          <p className="text-sm opacity-75 mt-0.5">{tri(lang, u.situation)}</p>
        </div>
        {recommended && !done && (
          <span className="shrink-0 rounded-full px-2.5 py-1 text-xs font-black text-white"
            style={{ backgroundColor: meta.color }}>
            ⭐ {L(lang, "Bda hna", "Start here", "Commence ici")}
          </span>
        )}
      </div>

      <p className="mt-3 rounded-2xl bg-cream p-3 font-bold text-sm sm:text-base">
        🎯 {L(lang, "Ghadi t9der", "You will be able to", "Tu pourras")} : {tri(lang, u.canDo)}
      </p>

      <div className="mt-3 flex flex-wrap gap-1.5 text-xs sm:text-sm font-bold">
        <span className="rounded-full border border-ink/15 px-2.5 py-1">🧩 {u.grammarFocus.label}</span>
        <span className="rounded-full border border-ink/15 px-2.5 py-1">
          📚 +{u.vocabTarget.count} {L(lang, "kelma", "words", "mots")} · {tri(lang, u.vocabTarget.theme)}
        </span>
        <span className="rounded-full border border-ink/15 px-2.5 py-1">
          🗓️ ≈{u.estimatedDays} {L(lang, "iyam", "days", "jours")}
        </span>
        {progress && progress.best > 0 && (
          <span className="rounded-full border border-ink/15 px-2.5 py-1">
            🏁 {L(lang, "A7sen score", "Best score", "Meilleur score")} : {progress.best}/5
          </span>
        )}
      </div>

      {/* links into existing content */}
      <div className="mt-3 grid grid-cols-1 min-[380px]:grid-cols-2 gap-2">
        <LinkButton color={meta.color} onClick={() => onOpen("chapter", u.links.chapterId)}>
          📖 {L(lang, "Chapitre (histoire)", "Chapter (story)", "Chapitre (histoire)")}
          {isChallengeChapter && (
            <span className="block text-xs font-bold opacity-90">
              {L(lang,
                "Chapitre A1/A2 core — l3bou ka défi B",
                "A1/A2 core chapter — replay it as a B challenge",
                "Chapitre de base A1/A2 — rejoue-le en défi B")}
            </span>
          )}
        </LinkButton>
        <LinkButton color={meta.color} onClick={() => onOpen("dialogue", u.links.dialogueId)}>
          💬 {L(lang, "Conversation", "Conversation", "Conversation")}
        </LinkButton>
        <LinkButton color={meta.color} onClick={() => onOpen("lesson", u.grammarFocus.lessonId)}>
          🧩 {L(lang, "Grammaire", "Grammar", "Grammaire")} : {u.grammarFocus.label}
        </LinkButton>
        {(u.links.chunkGroup ?? u.links.oralSection) && (
          <LinkButton color={meta.color}
            onClick={() => onOpen("oral", (u.links.chunkGroup ?? u.links.oralSection) as string)}>
            🗣️ {u.links.chunkGroup
              ? L(lang, "Phrases orales (chunks)", "Spoken chunks", "Phrases orales")
              : L(lang, "Français oral", "Spoken French", "Français oral")}
          </LinkButton>
        )}
        {(u.grammarFocus.extraLessonIds ?? []).map((id) => (
          <LinkButton key={id} color={meta.color} onClick={() => onOpen("lesson", id)}>
            🧩 + {id}
          </LinkButton>
        ))}
      </div>

      <p className="mt-3 rounded-2xl bg-cream p-3 text-sm sm:text-base">
        <span className="font-black">🎤 {L(lang, "Tkallem", "Speaking task", "À toi de parler")} : </span>
        {tri(lang, u.speakingTask)}
      </p>

      <ExitCheck lang={lang} unit={u} done={done} update={update} color={meta.color} />
    </section>
  );
}

function LinkButton({ children, onClick, color }: {
  children: React.ReactNode; onClick: () => void; color: string;
}) {
  return (
    <button type="button" onClick={onClick}
      className="pressable rounded-2xl px-3 py-2.5 min-h-[48px] font-extrabold text-sm sm:text-base text-left text-white break-words"
      style={{ backgroundColor: color }}>
      {children}
    </button>
  );
}

/** Inline 5-question exit check; answering the last question saves the result. */
function ExitCheck({ lang, unit: u, done, update, color }: {
  lang: HelpLang;
  unit: CurriculumUnit;
  done: boolean;
  update: (fn: (s: ProgressState) => ProgressState) => void;
  color: string;
}) {
  const [open, setOpen] = useState(false);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [correct, setCorrect] = useState(0);
  const [finished, setFinished] = useState(false);

  const total = u.exitCheck.length;
  const q = u.exitCheck[idx];

  const restart = () => { setIdx(0); setPicked(null); setCorrect(0); setFinished(false); };

  const pickChoice = (choice: string) => {
    if (picked !== null || finished) return;
    const isRight = choice === q.answer;
    const nextCorrect = correct + (isRight ? 1 : 0);
    setPicked(choice);
    setCorrect(nextCorrect);
    if (idx === total - 1) {
      update((s) => withUnitResult(s, u.id, nextCorrect, total));
    }
  };

  const next = () => {
    if (idx === total - 1) { setFinished(true); return; }
    setIdx(idx + 1);
    setPicked(null);
  };

  if (!open) {
    return (
      <button type="button" onClick={() => { restart(); setOpen(true); }}
        className="pressable mt-3 w-full rounded-2xl px-4 py-3 min-h-[52px] font-black text-base border-2 break-words"
        style={{ borderColor: color, color: "rgb(var(--ink))", backgroundColor: "rgb(var(--cream))" }}>
        🏁 {L(lang, "Exit check — 5 questions", "Exit check — 5 questions", "Test de sortie — 5 questions")}
        {done ? " ✅" : ` (${L(lang, "khass 4/5 bach tsali", "need 4/5 to finish", "il faut 4/5 pour terminer")})`}
      </button>
    );
  }

  if (finished) {
    const passed = correct >= 4;
    return (
      <div className="mt-3 rounded-2xl bg-cream p-4 text-center break-words" role="status">
        <p className="font-black text-xl">
          {passed ? "🎉" : "💪"} {correct}/{total}
        </p>
        <p className="mt-1 font-bold">
          {passed
            ? L(lang, "Bravo! Had l'unité salat ✓", "Bravo! This unit is done ✓", "Bravo ! Cette unité est terminée ✓")
            : L(lang, "9rib! Raj3 lchapitre w 3awed — khass 4/5.", "Close! Review the chapter and retry — you need 4/5.", "Presque ! Revois le chapitre et réessaie — il faut 4/5.")}
        </p>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          <button type="button" onClick={restart}
            className="pressable rounded-2xl px-4 py-2.5 min-h-[48px] font-extrabold text-white"
            style={{ backgroundColor: color }}>
            ↺ {L(lang, "3awed", "Retry", "Réessayer")}
          </button>
          <button type="button" onClick={() => setOpen(false)}
            className="pressable rounded-2xl px-4 py-2.5 min-h-[48px] font-extrabold bg-paper text-ink border-2 border-ink/15">
            {L(lang, "Sedd", "Close", "Fermer")}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-3 rounded-2xl bg-cream p-4 break-words">
      <p className="text-xs font-black opacity-70">
        🏁 {idx + 1}/{total} · ✓ {correct}
      </p>
      <p className="mt-1 font-black text-base sm:text-lg">{q.prompt}</p>
      <div className="mt-3 flex flex-col gap-2">
        {q.choices.map((choice) => {
          const isPicked = picked === choice;
          const isAnswer = choice === q.answer;
          const revealed = picked !== null;
          return (
            <button key={choice} type="button" disabled={revealed}
              onClick={() => pickChoice(choice)}
              aria-pressed={isPicked}
              className={`pressable rounded-2xl px-4 py-3 min-h-[52px] font-bold text-left text-base border-2 break-words ${
                revealed && isAnswer ? "bg-good border-transparent"
                : revealed && isPicked ? "bg-bad text-bad border-transparent"
                : "bg-paper text-ink border-ink/15"}`}>
              {choice}
              {revealed && isAnswer ? " ✓" : revealed && isPicked ? " ✗" : ""}
            </button>
          );
        })}
      </div>
      {picked !== null && (
        <button type="button" onClick={next}
          className="pressable mt-3 w-full rounded-2xl px-4 py-3 min-h-[52px] font-black text-base text-white"
          style={{ backgroundColor: color }}>
          {idx === total - 1
            ? L(lang, "Chouf natija", "See result", "Voir le résultat")
            : L(lang, "Suivant →", "Next →", "Suivant →")}
        </button>
      )}
    </div>
  );
}
