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
import { Btn, Figure, Heading, Meta, Panel, Pill, Progress, Row, Tabs } from "./ui";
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
    <div className="w-full max-w-2xl mx-auto pb-10">
      <Heading
        title={<>🗺️ {L(lang, "Kharita dyal les niveaux", "Level curriculum map", "Carte des niveaux")}</>}
        subtitle={tri(lang, SPIRAL_NOTE)}
      />

      {/* level tabs: plain words on a hairline, ink bar on the open one */}
      <Tabs
        className="mt-4"
        ariaLabel={L(lang, "Khtar niveau", "Choose a level", "Choisis un niveau")}
        value={level}
        onChange={(lv) => setLevel(lv as LearnerLevel)}
        items={CURRICULUM_LEVELS.map((lv) => ({
          id: lv,
          label: <>{LEVEL_CURRICULUM_META[lv].emoji} {lv}</>,
          count: `${doneCountForLevel(state.unitProgress, lv)}/8 ✓`,
        }))}
      />

      <Panel className="mt-4">
        <div className="flex items-center gap-3 flex-wrap">
          {/* level color lives only in this small dot */}
          <span aria-hidden className="inline-block w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: meta.color }} />
          <p className="font-semibold text-lg flex-1 min-w-0 truncate">{meta.emoji} {level} — {tri(lang, meta.title)}</p>
          <Figure value={`${doneCount}/8`} label={L(lang, "unités salaw", "units done", "unités terminées")} />
        </div>
        <div className="mt-3"><Progress value={doneCount / 8} /></div>
        <Meta className="truncate mt-2">📚 {tri(lang, meta.vocabNote)}</Meta>
        {recommended ? (
          <p className="mt-2 flex items-center gap-2 flex-wrap">
            <Pill tone="warning">⭐ {L(lang, "Bda hna", "Start here", "Commence ici")}</Pill>
            <span className="min-w-0 truncate">{recommended.emoji} {tri(lang, recommended.title)}</span>
          </p>
        ) : (
          <p className="mt-2">
            <Pill tone="ok">🏆 {L(lang, "Saliti had niveau kamel, bravo!", "Whole level done, bravo!", "Niveau terminé, bravo !")}</Pill>
          </p>
        )}
        <Meta className="mt-2">
          {L(lang,
            "T9der tferrej f koulchi b horriya — tartib ghir recommandation.",
            "Browse everything freely — the order is only a recommendation.",
            "Regarde tout librement — l'ordre est seulement une recommandation.")}
        </Meta>
      </Panel>

      <Panel className="mt-4" bodyClassName="divide-y divide-line">
        {units.map((u) => (
          <UnitCard key={u.id} lang={lang} unit={u} state={state} update={update}
            onOpen={onOpen} recommended={recommended?.id === u.id} />
        ))}
      </Panel>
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
  const isChallengeChapter = u.level === "B1" || u.level === "B2";

  return (
    <section className="py-4 first:pt-0 last:pb-0 break-words" aria-label={`${u.level} ${u.n}. ${tri(lang, u.title)}`}>
      <Row
        className="py-0"
        leading={<span className="text-3xl">{u.emoji}</span>}
        title={<>{u.level} · {u.n}. {tri(lang, u.title)}{done && <span aria-label={L(lang, "sala", "done", "terminé")}> ✅</span>}</>}
        meta={tri(lang, u.situation)}
        trailing={recommended && !done
          ? <Pill tone="warning">⭐ {L(lang, "Bda hna", "Start here", "Commence ici")}</Pill>
          : done
            ? <Pill tone="ok">✓ {L(lang, "sala", "done", "terminé")}</Pill>
            : undefined}
      />

      <p className="mt-3 text-ink2">
        🎯 {L(lang, "Ghadi t9der", "You will be able to", "Tu pourras")} : {tri(lang, u.canDo)}
      </p>

      <div className="mt-3 flex flex-wrap gap-1.5">
        <Pill>🧩 {u.grammarFocus.label}</Pill>
        <Pill>
          📚 +{u.vocabTarget.count} {L(lang, "kelma", "words", "mots")} · {tri(lang, u.vocabTarget.theme)}
        </Pill>
        <Pill>
          🗓️ ≈{u.estimatedDays} {L(lang, "iyam", "days", "jours")}
        </Pill>
        {progress && progress.best > 0 && (
          <Pill>
            🏁 {L(lang, "A7sen score", "Best score", "Meilleur score")} : {progress.best}/5
          </Pill>
        )}
      </div>

      {/* links into existing content */}
      <div className="mt-3 grid grid-cols-1 min-[380px]:grid-cols-2 gap-2">
        <LinkButton onClick={() => onOpen("chapter", u.links.chapterId)}>
          📖 {L(lang, "Chapitre (histoire)", "Chapter (story)", "Chapitre (histoire)")}
          {isChallengeChapter && (
            <span className="block text-xs font-normal text-muted">
              {L(lang,
                "Chapitre A1/A2 core — l3bou ka défi B",
                "A1/A2 core chapter — replay it as a B challenge",
                "Chapitre de base A1/A2 — rejoue-le en défi B")}
            </span>
          )}
        </LinkButton>
        <LinkButton onClick={() => onOpen("dialogue", u.links.dialogueId)}>
          💬 {L(lang, "Conversation", "Conversation", "Conversation")}
        </LinkButton>
        <LinkButton onClick={() => onOpen("lesson", u.grammarFocus.lessonId)}>
          🧩 {L(lang, "Grammaire", "Grammar", "Grammaire")} : {u.grammarFocus.label}
        </LinkButton>
        {(u.links.chunkGroup ?? u.links.oralSection) && (
          <LinkButton
            onClick={() => onOpen("oral", (u.links.chunkGroup ?? u.links.oralSection) as string)}>
            🗣️ {u.links.chunkGroup
              ? L(lang, "Phrases orales (chunks)", "Spoken chunks", "Phrases orales")
              : L(lang, "Français oral", "Spoken French", "Français oral")}
          </LinkButton>
        )}
        {(u.grammarFocus.extraLessonIds ?? []).map((id) => (
          <LinkButton key={id} onClick={() => onOpen("lesson", id)}>
            🧩 + {id}
          </LinkButton>
        ))}
      </div>

      <p className="mt-3 text-ink2">
        <span className="font-semibold">🎤 {L(lang, "Tkallem", "Speaking task", "À toi de parler")} : </span>
        {tri(lang, u.speakingTask)}
      </p>

      <ExitCheck lang={lang} unit={u} done={done} update={update} />
    </section>
  );
}

function LinkButton({ children, onClick }: {
  children: React.ReactNode; onClick: () => void;
}) {
  return (
    <Btn variant="outline" onClick={onClick} className="justify-start text-left text-sm sm:text-base">
      <span className="min-w-0">{children}</span>
    </Btn>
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
      <Btn variant="secondary" className="mt-3 w-full" onClick={() => { restart(); setOpen(true); }}>
        🏁 {L(lang, "Exit check — 5 questions", "Exit check — 5 questions", "Test de sortie — 5 questions")}
        {done ? " ✅" : ` (${L(lang, "khass 4/5 bach tsali", "need 4/5 to finish", "il faut 4/5 pour terminer")})`}
      </Btn>
    );
  }

  if (finished) {
    const passed = correct >= 4;
    return (
      <div className="mt-3 rounded-lg bg-surface2 p-4 text-center break-words" role="status">
        <p className="font-semibold text-xl">
          {passed ? "🎉" : "💪"} {correct}/{total}
        </p>
        <p className="mt-1">
          {passed
            ? L(lang, "Bravo! Had l'unité salat ✓", "Bravo! This unit is done ✓", "Bravo ! Cette unité est terminée ✓")
            : L(lang, "9rib! Raj3 lchapitre w 3awed — khass 4/5.", "Close! Review the chapter and retry — you need 4/5.", "Presque ! Revois le chapitre et réessaie — il faut 4/5.")}
        </p>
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
        🏁 {idx + 1}/{total} · ✓ {correct}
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
                : revealed && isPicked ? "bg-bad text-bad border-line"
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
