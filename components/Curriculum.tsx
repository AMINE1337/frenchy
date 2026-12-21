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
import { Btn, Confetti, Heading, Meta, Pill, Progress, Row, Tabs } from "./ui";
import { nodeState, sessionStars, unitPct } from "../lib/game";
import { pendingUnlock, withDistrictSeen } from "../lib/soul";
import { CharactersRow, CompanionReaction, DistrictUnlockScene, ParisMap, TitlesRow } from "./Soul";
import {
  CURRICULUM_LEVELS,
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
  const [showDone, setShowDone] = useState(false);
  const units = useMemo(() => unitsForLevel(level), [level]);
  const recommended = currentUnit(state.unitProgress, level);
  const doneCount = doneCountForLevel(state.unitProgress, level);
  const visible = units.filter((u) => showDone || !state.unitProgress?.[u.id]?.done);
  const unlock = pendingUnlock(state);

  return (
    <div className="w-full max-w-3xl mx-auto pb-10">
      <Heading title={L(lang, "الطريق", "Path", "Parcours")} />
      <Tabs
        className="mt-4"
        ariaLabel={L(lang, "Khtar niveau", "Choose a level", "Choisis un niveau")}
        value={level}
        onChange={(lv) => setLevel(lv as LearnerLevel)}
        items={CURRICULUM_LEVELS.map((lv) => ({
          id: lv,
          label: lv,
          count: `${doneCountForLevel(state.unitProgress, lv)}/8`,
        }))}
      />
      <div className="mt-6">
        <Progress value={doneCount / 8} />
        <Meta className="mt-2">{doneCount}/8 {L(lang, "وحدات سالاو", "units done", "unités terminées")}</Meta>
      </div>

      <ParisMap lang={lang} state={state} onOpen={(view) => onOpen(view, "")} />
      {unlock && (
        <DistrictUnlockScene lang={lang} district={unlock}
          onClose={() => update((st) => withDistrictSeen(st, unlock.id))}
          onExplore={(view) => { update((st) => withDistrictSeen(st, unlock.id)); onOpen(view, ""); }} />
      )}

      {/* Game map: connected nodes on one rail */}
      <div className="mt-6 relative">
        <div aria-hidden className="absolute left-[19px] top-3 bottom-3 w-0.5 bg-line" />
        {visible.map((u) => (
          <UnitCard key={u.id} lang={lang} unit={u} state={state} update={update}
            onOpen={onOpen} recommended={recommended?.id === u.id} />
        ))}
        {visible.length === 0 && (
          <p className="py-6 text-ink2">{L(lang, "ساليتي هاد المستوى.", "Level done.", "Niveau terminé.")}</p>
        )}
      </div>

      <CharactersRow lang={lang} state={state} />
      <TitlesRow lang={lang} state={state} />

      {doneCount > 0 && (
        <Btn variant="link" className="mt-4" onClick={() => setShowDone(!showDone)}>
          {showDone
            ? L(lang, "خبي اللي سالا", "Hide done", "Masquer les terminées")
            : L(lang, `بين اللي سالا (${doneCount})`, `Show done (${doneCount})`, `Voir les terminées (${doneCount})`)}
        </Btn>
      )}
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
  const progress = state.unitProgress?.[u.id];
  const done = progress?.done === true;
  const [open, setOpen] = useState(recommended && !done);
  const isChallengeChapter = u.level === "B1" || u.level === "B2";

  const node = nodeState(done, recommended && !done);
  const pct = unitPct(progress, u.exitCheck.length);
  return (
    <section className="relative py-1 break-words" aria-label={`${u.level} ${u.n}. ${tri(lang, u.title)}`}>
      <div className="flex items-start gap-3">
        <span aria-hidden
          className={`relative z-10 mt-2 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold tabular-nums ${
            node === "done" ? "bg-[rgb(var(--ok-dot))] text-white"
            : node === "current" ? "bg-primary text-onPrimary anim-node-pulse"
            : "bg-control text-muted"}`}>
          {done ? "✓" : u.n}
        </span>
        <div className={`min-w-0 flex-1 ${node === "future" ? "opacity-60" : ""}`}>
          <Row
            onClick={() => setOpen(!open)}
            title={tri(lang, u.title)}
            meta={tri(lang, u.canDo)}
            trailing={node === "current"
              ? <Pill tone="warning">{L(lang, "ابدأ هنا", "Start here", "Commence ici")}</Pill>
              : <span className="flex items-center gap-2">
                  <Meta>{pct}%</Meta>
                  <span aria-hidden className="text-muted">{open ? "⌄" : "›"}</span>
                </span>}
          />
          <div className="pb-2 pr-1"><Progress value={pct / 100} height={5} /></div>
        </div>
      </div>
      {open && (
        <div className="pb-4 pl-[52px]">
          <div className="divide-y divide-line">
            <Row onClick={() => onOpen("chapter", u.links.chapterId)} leading={<Step n={1} active />}
              title={L(lang, "قصة", "Story chapter", "Chapitre")}
              meta={isChallengeChapter ? L(lang, "تحدي B", "B challenge", "Défi B") : undefined}
              trailing={<span aria-hidden className="text-muted">›</span>} />
            <Row onClick={() => onOpen("dialogue", u.links.dialogueId)} leading={<Step n={2} />}
              title={L(lang, "محادثة", "Conversation", "Conversation")}
              trailing={<span aria-hidden className="text-muted">›</span>} />
            <Row onClick={() => onOpen("lesson", u.grammarFocus.lessonId)} leading={<Step n={3} />}
              title={`${L(lang, "قواعد", "Grammar", "Grammaire")} · ${u.grammarFocus.label}`}
              trailing={<span aria-hidden className="text-muted">›</span>} />
            {(u.links.chunkGroup ?? u.links.oralSection) && (
              <Row onClick={() => onOpen("oral", (u.links.chunkGroup ?? u.links.oralSection) as string)} leading={<Step n={4} />}
                title={L(lang, "عبارات", "Spoken phrases", "Phrases orales")}
                trailing={<span aria-hidden className="text-muted">›</span>} />
            )}
            {(u.grammarFocus.extraLessonIds ?? []).map((id) => (
              <Row key={id} onClick={() => onOpen("lesson", id)}
                title={`${L(lang, "قواعد", "Grammar", "Grammaire")} · ${id.replace(/-/g, " ")}`}
                trailing={<span aria-hidden className="text-muted">›</span>} />
            ))}
          </div>
          <div className="flex items-start gap-3 py-3">
            <Step n={5} />
            <p className="text-ink2 min-w-0">
              <span className="font-semibold text-ink">{L(lang, "اهضر", "Speaking", "À toi de parler")} : </span>
              {tri(lang, u.speakingTask)}
            </p>
          </div>
          <ExitCheck lang={lang} unit={u} done={done} update={update} />
        </div>
      )}
    </section>
  );
}

function Step({ n, active = false }: { n: number; active?: boolean }) {
  return (
    <span aria-hidden className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums ${
      active ? "bg-primary text-onPrimary" : "bg-control text-muted"}`}>
      {n}
    </span>
  );
}

/** Inline 5-question exit check; answering the last question saves the result. */
function ExitCheck({ lang, unit: u, done, update }: {
  lang: HelpLang;
  unit: CurriculumUnit;
  done: boolean;
  update: (fn: (s: ProgressState) => ProgressState) => void;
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
      <Btn variant="secondary" className="mt-2 w-full sm:w-auto" onClick={() => { restart(); setOpen(true); }}>
        {L(lang, "اختبار الوحدة — 5 أسئلة", "Unit check — 5 questions", "Test de l'unité — 5 questions")}
        {done ? " ✓" : ` (${L(lang, "خاص 4/5 باش تسالي", "need 4/5 to finish", "il faut 4/5 pour terminer")})`}
      </Btn>
    );
  }

  if (finished) {
    const passed = correct >= 4;
    return (
      <div className="mt-3 rounded-lg bg-surface2 p-4 text-center break-words" role="status">
        {passed && <Confetti pieces={24} />}
        <div className="text-3xl tracking-[0.2em] anim-pop" aria-label={`${sessionStars(correct, total)} stars`}>
          {[0, 1, 2].map((i) => (
            <span key={i} className={i < sessionStars(correct, total) ? "text-[rgb(var(--warn))]" : "text-control"}>★</span>
          ))}
        </div>
        <p className="font-semibold text-xl mt-1 tabular-nums">
          {correct}/{total}{passed ? ` · +${correct * 5} XP` : ""}
        </p>
        <p className="mt-1">
          {passed
            ? L(lang, "Bravo! Had l'unité salat ✓", "Bravo! This unit is done ✓", "Bravo ! Cette unité est terminée ✓")
            : L(lang, "9rib! Raj3 lchapitre w 3awed — khass 4/5.", "Close! Review the chapter and retry — you need 4/5.", "Presque ! Revois le chapitre et réessaie — il faut 4/5.")}
        </p>
        <div className="mt-3 text-left">
          <CompanionReaction lang={lang} event={passed ? "finish" : "wrong"} />
        </div>
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          <Btn variant="secondary" onClick={restart}>
            ↺ {L(lang, "3awed", "Retry", "Réessayer")}
          </Btn>
          <Btn variant="outline" onClick={() => setOpen(false)}>
            {L(lang, "Sedd", "Close", "Fermer")}
          </Btn>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-3 rounded-lg bg-surface2 p-4 break-words">
      <Meta>
        {idx + 1}/{total} · ✓ {correct}
      </Meta>
      <p className="mt-1 font-medium text-base sm:text-lg">{q.prompt}</p>
      <div className="mt-3 flex flex-col gap-2">
        {q.choices.map((choice) => {
          const isPicked = picked === choice;
          const isAnswer = choice === q.answer;
          const revealed = picked !== null;
          return (
            <button key={choice} type="button" disabled={revealed}
              onClick={() => pickChoice(choice)}
              aria-pressed={isPicked}
              className={`pressable rounded-[var(--r)] px-4 py-3 min-h-[52px] font-medium text-left text-base border break-words ${
                revealed && isAnswer ? "bg-good border-line"
                : revealed && isPicked ? "bg-bad text-bad border-line anim-shake"
                : "bg-surface text-ink border-line"}`}>
              {choice}
              {revealed && isAnswer ? " ✓" : revealed && isPicked ? " ✗" : ""}
            </button>
          );
        })}
      </div>
      {picked !== null && (
        <Btn variant="secondary" className="mt-3 w-full" onClick={next}>
          {idx === total - 1
            ? L(lang, "Chouf natija", "See result", "Voir le résultat")
            : L(lang, "Suivant →", "Next →", "Suivant →")}
        </Btn>
      )}
    </div>
  );
}
