"use client";

import { useMemo, useState } from "react";
import type { HelpLang } from "../lib/types";
import type { ProgressState } from "../lib/storage";
import { pick as L } from "../lib/i18n";
import { Modal } from "./Modal";
import { Btn, Empty, Heading, Meta, Pill, Progress, Row } from "./ui";
import {
  LEVELS, LEVEL_KIND, LEVEL_META, currentLevel, levelCounts, levelMastery,
  nearestLevelWith, recommendedLevel, type LearnerLevel,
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
      <Btn
        variant="secondary"
        onClick={() => setOpen(true)}
        aria-label={`${L(lang, "Niveau", "Level", "Niveau")} ${level} — ${L(lang, "bdel niveau", "change level", "changer de niveau")}`}
        className={`shrink-0 ${big ? "text-lg min-h-[52px] px-5" : "text-sm min-h-[44px]"}`}
      >
        {/* level color lives only in this small dot */}
        <span aria-hidden className="inline-block w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: meta.color }} />
        <span aria-hidden>{meta.emoji}</span> {level} <span aria-hidden>▾</span>
      </Btn>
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
        <Heading title={<>🎚️ {L(lang, "Niveau dyalek", "Your level", "Ton niveau")}</>} />
      }
      footer={onOpenCurriculum ? (
        <Btn variant="secondary" className="w-full min-h-[52px]" onClick={() => { onClose(); onOpenCurriculum(); }}>
          🗺️ Parcours par niveau
        </Btn>
      ) : undefined}
    >
        <p className="text-ink2">
          {L(lang,
            "Bdel niveau f ay wa9t — kolchi kaytbdel: kalemat, grammaire, histoires, jeux w review. Ma kayn hta lock.",
            "Switch anytime — everything adapts: words, grammar, stories, games and review. Nothing is locked.",
            "Change quand tu veux — tout s'adapte : mots, grammaire, histoires, jeux et révision. Rien n'est bloqué.")}
        </p>
        <div className="divide-y divide-line mt-2">
          {LEVELS.map((l) => {
            const m = LEVEL_META[l];
            const c = counts[l];
            const pct = mastery.find((x) => x.level === l)?.pct ?? 0;
            const active = l === level;
            return (
              <Row key={l} onClick={() => onPick(l)} className="w-full text-left py-4">
                <span className="flex items-center gap-3 flex-wrap">
                  <Pill>
                    {/* level color lives only in this small dot */}
                    <span aria-hidden className="inline-block w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: m.color }} />
                    {m.emoji} {l}
                  </Pill>
                  <span className="font-medium text-base flex-1 min-w-0 truncate">
                    {L(lang, m.titleDarija, m.titleEn, m.titleFr)}
                  </span>
                  {(l === "B1" || l === "B2") && <Pill tone="warning">⚡ challenge</Pill>}
                  {active && <Pill tone="ok">✓ {L(lang, "daba", "now", "actuel")}</Pill>}
                  {!active && l === recommended && (
                    <Pill tone="warning">⭐ {L(lang, "mnasab lik", "recommended", "recommandé")}</Pill>
                  )}
                </span>
                <span className="block text-ink2 mt-2">
                  {L(lang, m.canDarija, m.canEn, m.canFr)}
                </span>
                <span className="flex items-center gap-2 mt-3">
                  <span className="flex-1"><Progress value={pct / 100} /></span>
                  <span className="font-medium text-sm shrink-0 tabular-nums">{pct}%</span>
                </span>
                <span className="block t-meta mt-2 break-words">
                  {L(lang, LEVEL_KIND[l].darija, LEVEL_KIND[l].en, LEVEL_KIND[l].fr)} · 📚 {c.words} {L(lang, "kalemat", "words", "mots")} · 📐 {c.grammar} · 💬 {c.dialogues} · 🗣️ {c.oral} · 🎬 {c.chapters} {L(lang, "chapitres", "chapters", "chapitres")} · 📖 {c.stories}
                  {c.challenge > 0 ? ` · ⚡ ${c.challenge} extensions` : ""}
                </span>
              </Row>
            );
          })}
        </div>
        <Meta className="mt-4">
          {L(lang,
            "B saraha: A1/A2 homa l cours l kamel. B1/B2 = challenge/extension (kalemat, grammaire, oral, extensions dyal chapitres) — machi cours DELF kamel, w chapitres B1/B2 ma kayninch.",
            "Honestly: A1/A2 are the full course. B1/B2 = challenge/extension (words, grammar, oral, chapter extensions) — not a full DELF course, and there are no B1/B2 chapters.",
            "Honnêtement : A1/A2 sont le cours complet. B1/B2 = challenge/extension — pas un cours DELF complet, sans chapitres B1/B2.")}
        </Meta>
    </Modal>
  );
}


/** Honest exact-level empty state: explains + suggests nearest level with content. */
export function LevelEmpty<T>({ lang, level, items, levelOf, what, onShowAll }: {
  lang: HelpLang; level: LearnerLevel; items: T[];
  levelOf: (x: T) => LearnerLevel; what: string; onShowAll?: () => void;
}) {
  const nearest = nearestLevelWith(items, levelOf, level);
  return (
    <Empty
      icon="🦊"
      title={L(lang,
        `Walo ${what} ${level} daba${level === "B1" || level === "B2" ? " — B1/B2 ghir challenge/extension" : ""}. ${nearest && nearest !== level ? `A9rab niveau fih contenu: ${nearest}.` : "Chouf kol niveaux."}`,
        `No ${level} ${what} yet${level === "B1" || level === "B2" ? " — B1/B2 are challenge/extension only" : ""}. ${nearest && nearest !== level ? `Nearest level with content: ${nearest}.` : "Show all levels."}`,
        `Pas encore de ${what} ${level}${level === "B1" || level === "B2" ? " — B1/B2 : challenge/extension" : ""}. ${nearest && nearest !== level ? `Niveau le plus proche avec du contenu : ${nearest}.` : "Tous les niveaux."}`)}
      action={onShowAll ? (
        <Btn variant="secondary" onClick={onShowAll}>
          {L(lang, "Chouf kol niveaux", "Show all levels", "Tous les niveaux")}
        </Btn>
      ) : undefined}
    />
  );
}
