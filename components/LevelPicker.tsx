"use client";

import { useMemo, useState } from "react";
import type { HelpLang } from "../lib/types";
import type { ProgressState } from "../lib/storage";
import { pick as L } from "../lib/i18n";
import { Modal } from "./Modal";
import {
  LEVELS, LEVEL_META, currentLevel, levelCounts, levelMastery, recommendedLevel,
  type LearnerLevel,
} from "../lib/level";

/** Prominent level badge (header/home/progress). Tap → all levels sheet. */
export function LevelBadge({ lang, state, onPick, big = false, onOpenCurriculum }: {
  lang: HelpLang; state: ProgressState; onPick: (l: LearnerLevel) => void; big?: boolean;
  /** Optional: parent wires this to the per-level curriculum view. */
  onOpenCurriculum?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const level = currentLevel(state);
  const meta = LEVEL_META[level];
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label={`${L(lang, "Niveau", "Level", "Niveau")} ${level} — ${L(lang, "bdel niveau", "change level", "changer de niveau")}`}
        className={`pressable shrink-0 rounded-full text-white font-black shadow-card flex items-center gap-1 ${
          big ? "px-5 py-3 text-lg min-h-[52px]" : "px-2.5 min-[400px]:px-3 py-2 text-sm min-h-[44px]"
        }`}
        style={{ backgroundColor: meta.color }}
      >
        <span aria-hidden>{meta.emoji}</span> {level} <span aria-hidden>▾</span>
      </button>
      {open && (
        <LevelSheet lang={lang} state={state} onClose={() => setOpen(false)}
          onOpenCurriculum={onOpenCurriculum}
          onPick={(l) => { setOpen(false); onPick(l); }} />
      )}
    </>
  );
}

export function LevelSheet({ lang, state, onPick, onClose, onOpenCurriculum }: {
  lang: HelpLang; state: ProgressState; onPick: (l: LearnerLevel) => void; onClose: () => void;
  /** Optional: parent wires this to the per-level curriculum view. */
  onOpenCurriculum?: () => void;
}) {
  const level = currentLevel(state);
  const counts = useMemo(() => levelCounts(), []);
  const mastery = useMemo(() => levelMastery(state), [state]);
  const recommended = recommendedLevel(state);
  // Modal portals to <body>: this sheet is triggered from inside the
  // sticky backdrop-blur header, which would otherwise trap a fixed
  // sheet in the header box (see components/Modal.tsx).
  return (
    <Modal
      label={L(lang, "Khtar niveau", "Choose your level", "Choisis ton niveau")}
      onClose={onClose}
      title={
        <h2 className="font-black text-2xl">
          🎚️ {L(lang, "Niveau dyalek", "Your level", "Ton niveau")}
        </h2>
      }
      footer={onOpenCurriculum ? (
        <button
          type="button"
          onClick={() => { onClose(); onOpenCurriculum(); }}
          className="btn-chunky w-full rounded-2xl bg-leaf text-white font-black text-lg py-3.5 min-h-[52px] px-4 break-words"
        >
          🗺️ Parcours par niveau
        </button>
      ) : undefined}
    >
        <p className="font-semibold text-ink/70">
          {L(lang,
            "Bdel niveau f ay wa9t — kolchi kaytbdel: kalemat, grammaire, histoires, jeux w review. Ma kayn hta lock.",
            "Switch anytime — everything adapts: words, grammar, stories, games and review. Nothing is locked.",
            "Change quand tu veux — tout s'adapte : mots, grammaire, histoires, jeux et révision. Rien n'est bloqué.")}
        </p>
        <div className="grid gap-3 mt-4">
          {LEVELS.map((l) => {
            const m = LEVEL_META[l];
            const c = counts[l];
            const pct = mastery.find((x) => x.level === l)?.pct ?? 0;
            const active = l === level;
            return (
              <button key={l} type="button" onClick={() => onPick(l)} aria-pressed={active}
                className={`pressable text-left text-ink rounded-3xl p-4 border-[3px] min-h-[96px] ${
                  active ? "border-ink bg-cream" : "border-ink/10 bg-paper"}`}>
                <span className="flex items-center gap-3 flex-wrap">
                  <span className="rounded-full text-white font-black px-3.5 py-1.5 text-lg"
                    style={{ backgroundColor: m.color }}>{m.emoji} {l}</span>
                  <span className="font-black text-lg flex-1 min-w-0">
                    {L(lang, m.titleDarija, m.titleEn, m.titleFr)}
                  </span>
                  {active && <span className="font-black text-leafdark">✓ {L(lang, "daba", "now", "actuel")}</span>}
                  {!active && l === recommended && (
                    <span className="font-black text-sm bg-sun text-[#1E2A32] rounded-full px-2.5 py-1">
                      ⭐ {L(lang, "mnasab lik", "recommended", "recommandé")}
                    </span>
                  )}
                </span>
                <span className="block font-semibold text-ink/75 mt-2">
                  {L(lang, m.canDarija, m.canEn, m.canFr)}
                </span>
                <span className="flex items-center gap-2 mt-3">
                  <span className="flex-1 h-2.5 rounded-full bg-ink/10 overflow-hidden">
                    <span className="block h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: m.color }} />
                  </span>
                  <span className="font-black text-sm shrink-0">{pct}%</span>
                </span>
                <span className="block font-bold text-ink/65 text-sm mt-2">
                  📚 {c.words} {L(lang, "kalemat", "words", "mots")} · 📐 {c.grammar} · 💬 {c.dialogues} · 🗣️ {c.oral} · 🎬 {c.chapters}
                </span>
              </button>
            );
          })}
        </div>
        <p className="font-semibold text-ink/65 text-sm mt-4">
          {L(lang,
            "B1/B2 packs merkezine 3la hyat w khedma lha9i9iya — machi cours DELF kamel.",
            "B1/B2 are focused real-life/work packs — not a full DELF course.",
            "B1/B2 : des packs ciblés vie réelle et travail — pas un cours DELF complet.")}
        </p>
    </Modal>
  );
}
