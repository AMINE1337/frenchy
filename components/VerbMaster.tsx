"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { HelpLang } from "../lib/types";
import { difficultyFor, type LearnerLevel } from "../lib/level";
import { checkTyped, normalizeFr, sample, shuffle } from "../lib/evaluate";
import { darijaAr, pick as L, t } from "../lib/i18n";
import type { ProgressState } from "../lib/storage";
import { AddToDictionaryButton } from "./Dictionary";
import { Btn, CountPill, Empty, Field, Heading, Panel, Pill, Progress, Row, Segmented, Stars } from "./ui";
import { SessionResult } from "./PhraseBank";
import {
  Top30MethodSession,
  Top30PresentLadder,
  Top30PronounSelector,
  Top30PronounTimeline,
} from "./Top30Method";
import { Top30Cv } from "./Top30Cv";
import {
  cvCounts,
  loadTop30CvState,
  saveTop30CvState,
  setCvGroupFilter,
  type Top30CvState,
} from "../lib/top30-cv";
import {
  TOP30_GROUPS,
  TOP30_PRONOUNS,
  evidenceCount,
  evidenceFor,
  loadTop30MethodState,
  recommendedTop30Action,
  saveTop30MethodState,
  startGroupSession,
  startReviewSession,
  top30DarijaMeaning,
  top30MethodCounts,
  top30Pronoun,
  top30PronounForm,
  type Top30MethodState,
  type Top30PronounId,
  type Top30VerbEvidence,
} from "../lib/top30-method";
import {
  conjugate,
  conjugateExtended,
  type ExtendedTense,
  conversationPrompts,
  familyById,
  irregularParts,
  isIrregular,
  masterVerbs,
  sentenceFor,
  top30Verbs,
  verbById,
  verbFamilies,
  verbsInFamily,
  withSubject,
  type MasterVerb,
  type VerbFamilyId,
} from "../data/verb-master";

/* ---------------- prop contract ---------------- */

export interface VerbProgress {
  box: number;
  seen: number;
  correct: number;
  wrong: number;
  dueAt?: number;
}

export interface VerbMasterProps {
  lang: HelpLang;
  level?: LearnerLevel;
  progress: Record<string, VerbProgress>;
  mistakes?: { prompt: string; correct: string }[];
  onVerbResult: (verbId: string, correct: boolean) => void;
  onFinish: (r: { pct: number; xp: number }) => void;
  onExit: () => void;
  onMistake?: (m: { prompt: string; yourAnswer: string; correct: string }) => void;
  /** Top-30 5-per-day plan (optional in old saves). */
  top30PlanStart?: string | null;
  top30DaysDone?: Record<string, string>;
  todayKey?: string;
  onTop30PlanStart?: (day: string) => void;
  onTop30DayDone?: (planDay: number, day: string) => void;
  dictionaryState?: ProgressState;
  onDictionaryUpdate?: (fn: (s: ProgressState) => ProgressState) => void;
}

/* ---------------- helpers ---------------- */

const MASTERED_BOX = 3;

function meaning(verb: MasterVerb, lang: HelpLang): string {
  return L(lang, verb.darija, verb.english, verb.francais);
}

/** New Top 30 UI copy: Darija is authored in Arabic script, never Arabizi. */
function copyTop30(lang: HelpLang, darija: string, english: string, francais: string): string {
  return lang === "darija" ? darija : lang === "francais" ? francais : english;
}

function Top30Meaning({ verb, big = false }: { verb: MasterVerb; big?: boolean }) {
  return (
    <span className="block min-w-0">
      <span dir="rtl" lang="ar" className={`block ${big ? "text-3xl" : "text-2xl"} font-semibold leading-snug break-words`}>
        {top30DarijaMeaning(verb)}
      </span>
      <span lang="en" className="mt-0.5 block text-sm font-semibold text-muted break-words">{verb.english}</span>
    </span>
  );
}

export function verbDictionaryInput(verb: MasterVerb) {
  return {
    fr: verb.infinitive, pos: "verbe", darija: top30DarijaMeaning(verb) || darijaAr(verb.darija),
    english: verb.english, defFr: verb.francais, source: "Verb Master",
  };
}

function VerbTranslation({ verb, lang, dictionaryState, onDictionaryUpdate }: {
  verb: MasterVerb; lang: HelpLang;
  dictionaryState?: ProgressState;
  onDictionaryUpdate?: (fn: (s: ProgressState) => ProgressState) => void;
}) {
  const exactDarija = top30DarijaMeaning(verb);
  return (
    <div className="grid gap-1 font-semibold break-words">
      {exactDarija ? (
        <Top30Meaning verb={verb} big />
      ) : (
        <>
          <p dir="rtl" lang="ar" className="text-lg">{darijaAr(verb.darija)}</p>
          <p>{verb.english}</p>
        </>
      )}
      <p className="text-ink2">{verb.francais}</p>
      {dictionaryState && onDictionaryUpdate && (
        <div className="mt-1">
          <AddToDictionaryButton lang={lang} state={dictionaryState} update={onDictionaryUpdate} input={verbDictionaryInput(verb)} />
        </div>
      )}
    </div>
  );
}

function tenseLabel(lang: HelpLang, tense: ExtendedTense): string {
  switch (tense) {
    case "present":
      return L(lang, "Présent (daba)", "Present (now)", "Présent — aujourd'hui");
    case "passeCompose":
      return L(lang, "Passé composé (lbar7)", "Passé composé (yesterday)", "Passé composé — hier");
    case "futurSimple":
      return L(lang, "Futur simple (ghadda)", "Future simple (tomorrow)", "Futur simple — demain");
    case "imparfait":
      return L(lang, "Imparfait (kent kan…)", "Imparfait (I used to…)", "Imparfait — avant, souvent");
    case "conditionnel":
      return L(lang, "Conditionnel B1 (je voudrais…)", "Conditional B1 (I would…)", "Conditionnel B1 — je voudrais…");
    case "subjonctif":
      return L(lang, "Subjonctif B2 (il faut que je…)", "Subjunctive B2 (il faut que je…)", "Subjonctif B2 — il faut que je…");
  }
}

function isMastered(p?: VerbProgress): boolean {
  return !!p && p.box >= MASTERED_BOX;
}
function isDue(p: VerbProgress | undefined, now: number): boolean {
  return !!p?.dueAt && p.dueAt <= now;
}
function isWeak(p: VerbProgress | undefined, now: number): boolean {
  return !!p && (p.wrong > 0 || isDue(p, now));
}

/** Flash queue: due/weak first, then brand-new verbs, then the rest. */
function buildSmartQueue(progress: Record<string, VerbProgress>, count = 12): string[] {
  const now = Date.now();
  const dueWeak = shuffle(masterVerbs.filter((v) => isWeak(progress[v.id], now)));
  const fresh = shuffle(masterVerbs.filter((v) => !progress[v.id]?.seen));
  const rest = shuffle(
    masterVerbs.filter((v) => progress[v.id]?.seen && !isWeak(progress[v.id], now)),
  );
  return [...dueWeak, ...fresh, ...rest].slice(0, count).map((v) => v.id);
}

/** Weak verbs from progress (wrong/due) + mistakes mentioning a verb infinitive or je-form. */
function weakVerbIds(
  progress: Record<string, VerbProgress>,
  mistakes: { prompt: string; correct: string }[] | undefined,
): string[] {
  const now = Date.now();
  const ids = new Set<string>();
  for (const verb of masterVerbs) {
    if (isWeak(progress[verb.id], now)) ids.add(verb.id);
  }
  if (mistakes?.length) {
    const haystacks = mistakes.map((m) => ` ${normalizeFr(`${m.prompt} ${m.correct}`)} `);
    for (const verb of masterVerbs) {
      if (ids.has(verb.id)) continue;
      const needles = [
        normalizeFr(verb.infinitive),
        normalizeFr(conjugate(verb, "present")[0]),
        normalizeFr(conjugate(verb, "passeCompose")[0]),
        normalizeFr(conjugate(verb, "futurSimple")[0]),
        normalizeFr(conjugate(verb, "imparfait")[0]),
      ].filter((n) => n.length >= 3);
      if (haystacks.some((h) => needles.some((n) => h.includes(n)))) ids.add(verb.id);
    }
  }
  return shuffle([...ids]);
}

/** Accent/apostrophe-tolerant squash for keyword matching: "j'ai" -> "j ai". */
function squash(s: string): string {
  return ` ${normalizeFr(s).replace(/'/g, " ").replace(/\s+/g, " ").trim()} `;
}

/** Render a conjugated form with its irregular part highlighted. */
function HighlightedForm({ verb, tense, form }: { verb: MasterVerb; tense: ExtendedTense; form: string }) {
  const parts = irregularParts(verb);
  // Irregular-part highlight (copy below calls it purple): content state, not chrome.
  const hl = "bg-surface2 rounded px-1 font-semibold text-grape";
  if (tense === "present" && parts.present) {
    return <span className={hl}>{form}</span>;
  }
  if (tense === "passeCompose" && parts.participle) {
    const idx = form.lastIndexOf(" ");
    if (idx > 0) {
      return (
        <span>
          {form.slice(0, idx + 1)}
          <span className={hl}>{form.slice(idx + 1)}</span>
        </span>
      );
    }
  }
  if (tense === "futurSimple" && parts.futurStem && verb.futurStem) {
    const idx = form.indexOf(verb.futurStem);
    if (idx >= 0) {
      return (
        <span>
          {form.slice(0, idx)}
          <span className={hl}>{verb.futurStem}</span>
          {form.slice(idx + verb.futurStem.length)}
        </span>
      );
    }
  }
  return <span>{form}</span>;
}

function BackBar({ title, onBack, lang }: { title: string; onBack: () => void; lang: HelpLang }) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <button
        type="button"
        onClick={onBack}
        aria-label={L(lang, "Rje3", "Back", "Retour")}
        className="text-2xl font-semibold text-muted min-w-[44px] min-h-[44px] shrink-0"
      >
        ←
      </button>
      <h2 className="text-xl sm:text-2xl font-semibold break-words min-w-0">{title}</h2>
    </div>
  );
}

function TenseTable({ verb, tense, lang }: { verb: MasterVerb; tense: ExtendedTense; lang: HelpLang }) {
  const forms = conjugateExtended(verb, tense);
  return (
    <div className="bg-surface border border-line rounded-2xl p-3 sm:p-4 min-w-0">
      <h4 className="font-semibold text-base sm:text-lg mb-2 break-words">{tenseLabel(lang, tense)}</h4>
      <ul className="space-y-1">
        {TOP30_PRONOUNS.map((pronoun) => {
          const i = pronoun.personIndex;
          return (
            <li
              key={pronoun.id}
              className="flex flex-wrap gap-x-2 rounded-xl bg-surface2 px-2 py-1 font-semibold"
            >
              <span lang="fr" className="text-muted min-w-[96px]">{pronoun.label}</span>
              <span className="break-words min-w-0">
                <HighlightedForm verb={verb} tense={tense} form={forms[i]} />
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ---------------- verb detail ---------------- */

function VerbDetail({
  verb,
  lang,
  level = "A1",
  progress,
  onBack,
  onOpenFamily,
  onFlashVerb,
  dictionaryState,
  onDictionaryUpdate,
}: {
  verb: MasterVerb;
  lang: HelpLang;
  level?: LearnerLevel;
  progress?: VerbProgress;
  onBack: () => void;
  onOpenFamily: (id: VerbFamilyId) => void;
  onFlashVerb: (verb: MasterVerb) => void;
  dictionaryState?: ProgressState;
  onDictionaryUpdate?: (fn: (s: ProgressState) => ProgressState) => void;
}) {
  const family = familyById[verb.family];
  const parts = irregularParts(verb);
  const [pronoun, setPronoun] = useState<Top30PronounId>("je");
  return (
    <div className="anim-slide-up">
      <BackBar title={verb.infinitive} onBack={onBack} lang={lang} />

      <div className="bg-surface border border-line rounded-2xl p-4 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-3xl sm:text-4xl font-black break-words">{verb.infinitive}</span>
          {isIrregular(verb) && (
            <span className="bg-surface2 rounded-full px-3 py-1 font-semibold text-sm">
              ⭐ {L(lang, "irrégulier", "irregular", "irrégulier")}
            </span>
          )}
          {progress?.seen ? (
            <span className="bg-surface2 rounded-full px-3 py-1 font-semibold text-sm">
              {L(lang, "Boîte", "Box", "Boîte")} {progress.box} <Stars n={Math.min(3, progress.box)} size="text-sm" />
            </span>
          ) : null}
        </div>

        <div className="mt-4">
          <VerbTranslation verb={verb} lang={lang} dictionaryState={dictionaryState} onDictionaryUpdate={onDictionaryUpdate} />
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <Btn variant="outline" onClick={() => onOpenFamily(verb.family)}>
            {family.titleFr} →
          </Btn>
          <span className="bg-surface2 rounded-full px-4 py-2 font-semibold min-h-[44px] inline-flex items-center">
            {L(lang, "Passé composé b", "Passé composé with", "Passé composé avec")} {verb.auxiliary} +{" "}
            <span className={parts.participle ? "bg-surface rounded px-1 font-semibold text-grape ml-1" : "ml-1"}>{verb.participle}</span>
          </span>
          {verb.futurStem && (
            <span className="bg-surface2 rounded-full px-4 py-2 font-semibold min-h-[44px] inline-flex items-center">
              {L(lang, "Futur :", "Future stem:", "Futur :")}{" "}
              <span className="bg-surface rounded px-1 font-semibold text-grape ml-1">{verb.futurStem}-</span>
              <span className="ml-1">+ ai/as/a…</span>
            </span>
          )}
        </div>

        {(parts.present || parts.participle || parts.futurStem) && (
          <p className="mt-3 text-sm font-semibold text-muted break-words">
            🟪 {L(
              lang,
              "Lajza2 b loun grape khasshom yt7afdou: présent / participe / racine futur irréguliers.",
              "The purple parts must be memorised: irregular present / participle / future stem.",
              "Les parties en violet sont à apprendre par cœur : présent / participe / début du futur irréguliers.",
            )}
          </p>
        )}
      </div>

      <h3 className="text-lg font-semibold mt-6 mb-2">
        {copyTop30(lang, "كل الضمائر: Avant / Hier / Aujourd'hui / Demain", "Every pronoun: Avant / Hier / Aujourd'hui / Demain", "Tous les pronoms : Avant / Hier / Aujourd'hui / Demain")}
      </h3>
      <Top30PresentLadder verb={verb} lang={lang} selected={pronoun} onSelect={setPronoun} />
      <div className="mt-4">
        <Top30PronounSelector lang={lang} value={pronoun} onChange={setPronoun} />
        <div className="mt-3">
          <Top30PronounTimeline verb={verb} lang={lang} pronoun={pronoun} />
        </div>
      </div>

      <h3 className="text-lg font-semibold mt-6 mb-2">
        📋 {L(lang, `Tableaux dyal niveau ${level}`, `Full tables for level ${level}`, `Tableaux complets — niveau ${level}`)}
      </h3>
      <div className="grid sm:grid-cols-2 gap-3">
        {(difficultyFor(level).tenses as ExtendedTense[]).map((tn) => (
          <TenseTable key={tn} verb={verb} tense={tn} lang={lang} />
        ))}
      </div>

      <Btn variant="primary" className="mt-6 w-full" onClick={() => onFlashVerb(verb)}>
        🃏 {L(lang, "Tdarrab 3la had lverbe (Flash)", "Practise this verb (Flash)", "S'entraîner sur ce verbe (Flash)")}
      </Btn>
    </div>
  );
}

/* ---------------- family detail ---------------- */

function FamilyDetail({
  familyId,
  lang,
  progress,
  onBack,
  onOpenVerb,
  onFlashFamily,
}: {
  familyId: VerbFamilyId;
  lang: HelpLang;
  progress: Record<string, VerbProgress>;
  onBack: () => void;
  onOpenVerb: (verb: MasterVerb) => void;
  onFlashFamily: (familyId: VerbFamilyId) => void;
}) {
  const family = familyById[familyId];
  const verbs = verbsInFamily(familyId);
  const example = verbById[family.exampleVerbId];
  return (
    <div className="anim-slide-up">
      <BackBar title={`${family.emoji} ${family.titleFr}`} onBack={onBack} lang={lang} />

      <div className="bg-surface border border-line rounded-2xl p-4 sm:p-6 space-y-4">
        <div>
          <h3 className="font-semibold text-lg">🧩 {L(lang, "L9a3ida", "The pattern", "La règle")}</h3>
          <p className="font-semibold text-ink2 mt-1 break-words">
            {L(lang, family.patternDarija, family.patternEnglish, family.patternFrancais)}
          </p>
        </div>
        <div className="bg-surface2 rounded-2xl px-4 py-3">
          <h3 className="font-semibold">💡 {L(lang, "Trick bach ma tnsach", "Memory trick", "Astuce pour ne pas oublier")}</h3>
          <p className="font-semibold mt-1 break-words">{L(lang, family.trickDarija, family.trickEnglish, family.trickFrancais)}</p>
        </div>

        <div>
          <h3 className="font-semibold text-lg mb-2">
            📋 {L(lang, "Mital", "Example", "Exemple")} : {example.infinitive}
          </h3>
          <div className="overflow-x-auto rounded-2xl border border-line">
            <table className="w-full text-left text-sm sm:text-base font-semibold min-w-[272px]">
              <thead>
                <tr className="bg-surface2">
                  <th className="px-3 py-2"></th>
                  <th className="px-3 py-2">{tenseLabel(lang, "present")}</th>
                  <th className="px-3 py-2">{tenseLabel(lang, "passeCompose")}</th>
                  <th className="px-3 py-2">{tenseLabel(lang, "futurSimple")}</th>
                  <th className="px-3 py-2">{tenseLabel(lang, "imparfait")}</th>
                </tr>
              </thead>
              <tbody>
                {family.pattern.map((row) => (
                  <tr key={row.person} className="border-t border-line">
                    <td className="px-3 py-2 text-muted font-bold">{row.person}</td>
                    <td className="px-3 py-2 break-words">{row.present}</td>
                    <td className="px-3 py-2 break-words">{row.passeCompose}</td>
                    <td className="px-3 py-2 break-words">{row.futurSimple}</td>
                    <td className="px-3 py-2 break-words">{row.imparfait}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <Btn variant="primary" className="w-full" onClick={() => onFlashFamily(familyId)}>
          🃏 {L(lang, "Flash dyal had famille", "Flash this family", "Flash de cette famille")} ({Math.min(12, verbs.length)})
        </Btn>
      </div>

      <h3 className="text-lg font-semibold mt-6 mb-2">
        {verbs.length} {L(lang, "verbes f had famille", "verbs in this family", "verbes dans cette famille")}
      </h3>
      <VerbList verbs={verbs} lang={lang} progress={progress} onOpenVerb={onOpenVerb} />
    </div>
  );
}

function VerbList({
  verbs,
  lang,
  progress,
  onOpenVerb,
}: {
  verbs: MasterVerb[];
  lang: HelpLang;
  progress: Record<string, VerbProgress>;
  onOpenVerb: (verb: MasterVerb) => void;
}) {
  const now = Date.now();
  if (verbs.length === 0) {
    return (
      <Empty>
        {L(lang, "Ma l9ina walo b had lfiltres. Jarrab kelma khra!", "No verbs match these filters. Try another word!", "Aucun verbe avec ces filtres. Essaie un autre mot !")}
      </Empty>
    );
  }
  return (
    <Panel className="py-1">
      <ul>
        {verbs.map((verb) => {
          const p = progress[verb.id];
          const family = familyById[verb.family];
          return (
            <li key={verb.id}>
              <Row
                divider
                onClick={() => onOpenVerb(verb)}
                leading={<span className="text-xl">{family.emoji}</span>}
                title={<>{verb.infinitive}{isIrregular(verb) ? " ⭐" : ""}</>}
                meta={meaning(verb, lang)}
                trailing={
                  <span className="flex flex-col items-end gap-1">
                    <Pill>{verb.auxiliary}</Pill>
                    {isDue(p, now) ? (
                      <span className="text-xs font-semibold">{L(lang, "due", "due", "à réviser")}</span>
                    ) : isMastered(p) ? (
                      <span className="text-xs font-semibold">✓ {L(lang, "t7afdat", "mastered", "appris")}</span>
                    ) : p?.seen ? (
                      <span className="text-xs font-bold text-muted">
                        {L(lang, "boîte", "box", "boîte")} {p.box}
                      </span>
                    ) : null}
                  </span>
                }
              />
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}

/* ---------------- flash session (also used for weak verbs) ---------------- */

function FlashSession({
  queueIds,
  title,
  lang,
  onVerbResult,
  onFinishMode,
  onBack,
  onAgain,
}: {
  queueIds: string[];
  title: string;
  lang: HelpLang;
  onVerbResult: (verbId: string, correct: boolean) => void;
  onFinishMode: (r: { pct: number; xp: number }) => void;
  onBack: () => void;
  onAgain: () => void;
}) {
  const [idx, setIdx] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [known, setKnown] = useState(0);
  const [done, setDone] = useState(false);
  const [pronoun, setPronoun] = useState<Top30PronounId>("je");
  const verb = verbById[queueIds[idx]];
  const total = queueIds.length;

  if (done || total === 0) {
    const pct = total ? Math.round((known / total) * 100) : 0;
    const xp = known * 10 + (total - known) * 3;
    return (
      <SessionResult
        lang={lang}
        emoji={pct >= 80 ? "🏆" : pct >= 50 ? "🎉" : "🦊"}
        title={t(lang, "sessionDone")}
        lines={[
          `${known}/${total} ${L(lang, "verbes 3reftihom", "verbs you knew", "verbes que tu connais")} (${pct}%)`,
          L(lang, "Li ma 3reftich ghadi yrj3ou f « Verbes faibles » ↺", "The tricky ones will come back in Weak verbs ↺", "Les verbes difficiles reviennent dans « Verbes faibles » ↺"),
        ]}
        xp={xp}
        celebrate={pct >= 70}
        onDone={() => onFinishMode({ pct, xp })}
        onAgain={onAgain}
      />
    );
  }
  if (!verb) return null;
  const family = familyById[verb.family];

  const answer = (isKnown: boolean) => {
    onVerbResult(verb.id, isKnown);
    if (isKnown) setKnown((k) => k + 1);
    setRevealed(false);
    setPronoun("je");
    if (idx + 1 >= total) setDone(true);
    else setIdx(idx + 1);
  };

  return (
    <div className="anim-slide-up">
      <div className="flex items-center gap-3 mb-4">
        <button type="button" onClick={onBack} aria-label={L(lang, "Khrej", "Exit", "Quitter")} className="text-2xl font-semibold text-muted min-w-[44px] min-h-[44px] shrink-0">✕</button>
        <div className="flex-1 min-w-0"><Progress value={idx / total} /></div>
        <span className="font-semibold text-muted shrink-0">{idx + 1}/{total}</span>
      </div>
      <p className="font-semibold text-muted text-sm break-words">{title}</p>

      {/* moment: flash card in family color; shadow kept on the floating card */}
      <div className="mt-3 rounded-2xl shadow-float p-5 sm:p-7 text-white text-center" style={{ backgroundColor: family.color }}>
        <div className="text-sm font-semibold opacity-85">
          {family.titleFr} · {verb.auxiliary}
        </div>
        <div className="text-3xl sm:text-5xl font-black mt-2 break-words">{verb.infinitive}</div>
        {top30DarijaMeaning(verb) ? (
          <div className="mt-2"><Top30Meaning verb={verb} /></div>
        ) : (
          <div className="mt-2 font-bold text-lg break-words">{meaning(verb, lang)}</div>
        )}
      </div>

      {!revealed ? (
        <div className="mt-5 bg-surface border border-line rounded-2xl p-4 sm:p-5">
          <p className="font-semibold break-words">
            {copyTop30(
              lang,
              "تفكر سلم الضمائر كامل في الحاضر، ومن بعد أربعة جمل لكل ضمير: Avant… / Hier… / Aujourd'hui… / Demain…",
              "Recall the whole pronoun ladder in the present, then four sentences for each pronoun: Avant… / Hier… / Aujourd'hui… / Demain…",
              "Rappelle-toi toute l'échelle des pronoms au présent, puis quatre phrases pour chaque pronom : Avant… / Hier… / Aujourd'hui… / Demain…",
            )}
          </p>
          <ul lang="fr" className="mt-3 space-y-1.5 font-bold text-muted">
            <li>je · tu · il / elle / on · nous · vous · ils / elles</li>
            <li>Avant, chaque jour… · Hier… · Aujourd&apos;hui… · Demain…</li>
          </ul>
          <Btn variant="primary" className="mt-5 w-full" onClick={() => setRevealed(true)}>
            {copyTop30(lang, "بين الجواب", "Show the answer", "Voir la réponse")}
          </Btn>
        </div>
      ) : (
        <div className="mt-5 anim-pop">
          <Top30PresentLadder verb={verb} lang={lang} selected={pronoun} onSelect={setPronoun} />
          <div className="mt-4">
            <Top30PronounSelector lang={lang} value={pronoun} onChange={setPronoun} />
            <div className="mt-3">
              <Top30PronounTimeline verb={verb} lang={lang} pronoun={pronoun} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 mt-5">
            <Btn color="#D63A3A" onClick={() => answer(false)}>{t(lang, "reviewAgain")}</Btn>
            <Btn color="#178A4C" onClick={() => answer(true)}>
              {L(lang, "Kan3refha ✓", "I know it ✓", "Je sais ✓")}
            </Btn>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- transformer ---------------- */

interface TransformItem {
  verb: MasterVerb;
  target: "passeCompose" | "futurSimple" | "imparfait";
}

function TransformSession({
  lang,
  onVerbResult,
  onMistake,
  onFinishMode,
  onBack,
  onAgain,
}: {
  lang: HelpLang;
  onVerbResult: (verbId: string, correct: boolean) => void;
  onMistake?: VerbMasterProps["onMistake"];
  onFinishMode: (r: { pct: number; xp: number }) => void;
  onBack: () => void;
  onAgain: () => void;
}) {
  const items = useMemo<TransformItem[]>(() => {
    const verbs = sample(masterVerbs, 12);
    const targets = shuffle([
      ...Array(4).fill("passeCompose"),
      ...Array(4).fill("imparfait"),
      ...Array(4).fill("futurSimple"),
    ]) as TransformItem["target"][];
    return verbs.map((verb, i) => ({ verb, target: targets[i] }));
  }, []);
  const [idx, setIdx] = useState(0);
  const [input, setInput] = useState("");
  const [feedback, setFeedback] = useState<{ ok: boolean; model: string } | null>(null);
  const [correct, setCorrect] = useState(0);
  const [done, setDone] = useState(false);
  const item = items[idx];
  const total = items.length;

  if (done) {
    const pct = Math.round((correct / total) * 100);
    const xp = correct * 10 + (correct === total ? 20 : 0);
    return (
      <SessionResult
        lang={lang}
        emoji={pct >= 80 ? "🏆" : pct >= 50 ? "🎉" : "🦊"}
        title={t(lang, "sessionDone")}
        lines={[
          `${correct}/${total} ${L(lang, "jawb s7i7", "correct", "bonnes réponses")} (${pct}%)`,
          correct === total
            ? L(lang, "Perfect! +20 XP bonus 🌟", "Perfect! +20 XP bonus 🌟", "Parfait ! +20 XP 🌟")
            : L(lang, "Kammel, rak ghadi mzyan!", "Keep going, you're doing great!", "Continue, tu avances bien !"),
        ]}
        xp={xp}
        celebrate={pct >= 70}
        onDone={() => onFinishMode({ pct, xp })}
        onAgain={onAgain}
      />
    );
  }
  if (!item) return null;
  const { verb, target } = item;
  const marker = target === "passeCompose" ? "Hier" : target === "imparfait" ? "Avant, chaque jour" : "Demain";
  const presentSentence = `Aujourd'hui, ${sentenceFor(verb, "present", 0)}.`;
  const model = `${marker}, ${sentenceFor(verb, target, 0)}.`;

  const check = () => {
    if (feedback || !input.trim()) return;
    const form = conjugate(verb, target)[0];
    const candidates = [
      form,
      withSubject(0, form),
      sentenceFor(verb, target, 0),
      verb.complement ? `${form} ${verb.complement}` : form,
      `${marker}, ${sentenceFor(verb, target, 0)}`,
    ];
    const ok = candidates.some((c) => checkTyped(input, c).correct);
    onVerbResult(verb.id, ok);
    if (ok) setCorrect((c) => c + 1);
    else onMistake?.({ prompt: `${verb.infinitive} — ${presentSentence} → ${marker}`, yourAnswer: input, correct: model });
    setFeedback({ ok, model });
  };

  const next = () => {
    setFeedback(null);
    setInput("");
    if (idx + 1 >= total) setDone(true);
    else setIdx(idx + 1);
  };

  return (
    <div className="anim-slide-up">
      <div className="flex items-center gap-3 mb-4">
        <button type="button" onClick={onBack} aria-label={L(lang, "Khrej", "Exit", "Quitter")} className="text-2xl font-semibold text-muted min-w-[44px] min-h-[44px] shrink-0">✕</button>
        <div className="flex-1 min-w-0"><Progress value={idx / total} /></div>
        <span className="font-semibold text-muted shrink-0">{idx + 1}/{total}</span>
      </div>

      <p className="font-semibold text-muted text-sm">
        🔄 Transformer · {verb.infinitive} ({meaning(verb, lang)})
      </p>
      <div className="mt-3 bg-surface border border-line rounded-2xl p-4 sm:p-5">
        <p className="text-lg sm:text-2xl font-semibold break-words">🟢 {presentSentence}</p>
        <p className="mt-3 font-semibold break-words">
          {target === "passeCompose" ? "🟠" : target === "imparfait" ? "🟣" : "🔵"} {marker}, je … ?{" "}
          <span className="text-muted font-bold">
            ({tenseLabel(lang, target)})
          </span>
        </p>
        <p className="mt-1 text-sm font-semibold text-muted break-words">
          {L(
            lang,
            "Kteb ghir lverbe (j'ai mangé) wla ljomla kamla. Bla accents ma chi mouchkil.",
            "Type just the verb form (j'ai mangé) or the whole sentence. Accents are optional.",
            "Écris seulement le verbe (j'ai mangé) ou la phrase complète. Les accents ne sont pas obligatoires.",
          )}
        </p>
        <label className="sr-only" htmlFor="transform-input">{marker}, je…</label>
        <input
          id="transform-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              if (feedback) next();
              else check();
            }
          }}
          placeholder={target === "passeCompose" ? "j'ai … / je suis …" : target === "imparfait" ? "je …ais (kent kan…)" : "je …ai"}
          autoCapitalize="none"
          autoCorrect="off"
          disabled={!!feedback}
          className="mt-4 w-full rounded-2xl border border-line bg-surface2 px-4 py-3.5 text-base font-semibold outline-none focus:border-ink disabled:opacity-70"
        />
        {!feedback ? (
          <Btn variant="primary" className="mt-4 w-full" disabled={!input.trim()} onClick={check}>
            {t(lang, "check")}
          </Btn>
        ) : (
          <div className={`mt-4 rounded-2xl px-4 py-3 ${feedback.ok ? "bg-good" : "bg-bad"}`} role="status">
            <p className="font-semibold text-lg">{feedback.ok ? t(lang, "correct") : t(lang, "wrong")}</p>
            <p className="font-semibold break-words mt-1">
              {t(lang, "correctAnswer")} : {feedback.model}
            </p>
            <Btn variant="primary" className="mt-3 w-full" onClick={next}>
              {t(lang, "continue")} →
            </Btn>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------- conversation ---------------- */

interface PromptCheck {
  score: number; // 0..1
  matched: string[][];
  missing: string[][];
  verbFormFound: boolean;
  markerFound: boolean;
}

function ConversationSession({
  lang,
  onVerbResult,
  onFinishMode,
  onBack,
  onAgain,
}: {
  lang: HelpLang;
  onVerbResult: (verbId: string, correct: boolean) => void;
  onFinishMode: (r: { pct: number; xp: number }) => void;
  onBack: () => void;
  onAgain: () => void;
}) {
  const prompts = useMemo(() => sample(conversationPrompts, 6), []);
  const [idx, setIdx] = useState(0);
  const [text, setText] = useState("");
  const [check, setCheck] = useState<PromptCheck | null>(null);
  const [scores, setScores] = useState<number[]>([]);
  const [showHint, setShowHint] = useState(false);
  const [done, setDone] = useState(false);
  const prompt = prompts[idx];
  const total = prompts.length;

  if (done) {
    const avg = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
    const pct = Math.round(avg * 100);
    const xp = Math.round(avg * 60);
    return (
      <SessionResult
        lang={lang}
        emoji={pct >= 80 ? "🏆" : pct >= 50 ? "🎉" : "🦊"}
        title={t(lang, "sessionDone")}
        lines={[
          `${total} ${L(lang, "as2ila jawbti 3lihom", "questions answered", "questions répondues")} · ${pct}%`,
          L(lang, "Daba gol ljomal b ssout, bhal mohadata 7a9i9iya! 🗣️", "Now say your sentences out loud, like a real conversation! 🗣️", "Maintenant, dis tes phrases à voix haute, comme une vraie conversation ! 🗣️"),
        ]}
        xp={xp}
        celebrate={pct >= 70}
        onDone={() => onFinishMode({ pct, xp })}
        onAgain={onAgain}
      />
    );
  }
  if (!prompt) return null;

  const doCheck = () => {
    if (check || !text.trim()) return;
    const got = squash(text);
    const matched: string[][] = [];
    const missing: string[][] = [];
    for (const group of prompt.keywords) {
      if (group.some((alt) => got.includes(squash(alt).trim()))) matched.push(group);
      else missing.push(group);
    }
    const verbFormFound = prompt.verbIds.some((id) => {
      const verb = verbById[id];
      return verb && got.includes(squash(conjugate(verb, prompt.targetTense)[0]).trim());
    });
    const markers =
      prompt.targetTense === "passeCompose"
        ? ["hier", "week-end", "ce matin", "j'ai", "je suis"]
        : prompt.targetTense === "futurSimple"
          ? ["demain", "bientôt", "prochain"]
          : ["aujourd'hui", "chaque jour", "maintenant", "tous les jours"];
    const markerFound = markers.some((m) => got.includes(squash(m).trim()));
    const score = (matched.length + (verbFormFound ? 1 : 0)) / (prompt.keywords.length + 1);
    setCheck({ score, matched, missing, verbFormFound, markerFound });
    setScores((s) => [...s, score]);
    if (prompt.verbIds[0]) onVerbResult(prompt.verbIds[0], score >= 0.6);
  };

  const next = () => {
    setCheck(null);
    setText("");
    setShowHint(false);
    if (idx + 1 >= total) setDone(true);
    else setIdx(idx + 1);
  };

  return (
    <div className="anim-slide-up">
      <div className="flex items-center gap-3 mb-4">
        <button type="button" onClick={onBack} aria-label={L(lang, "Khrej", "Exit", "Quitter")} className="text-2xl font-semibold text-muted min-w-[44px] min-h-[44px] shrink-0">✕</button>
        <div className="flex-1 min-w-0"><Progress value={idx / total} /></div>
        <span className="font-semibold text-muted shrink-0">{idx + 1}/{total}</span>
      </div>

      <div className="bg-surface border border-line rounded-2xl p-4 sm:p-6">
        <span className="inline-block bg-surface2 rounded-full px-3 py-1 text-sm font-semibold">
          🎯 {tenseLabel(lang, prompt.targetTense)}
        </span>
        <h3 className="text-2xl sm:text-3xl font-semibold mt-3 break-words">💬 {prompt.questionFr}</h3>
        <p className="mt-1 font-semibold text-muted break-words">
          {L(lang, prompt.darija, prompt.english, prompt.francais)}
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {prompt.verbIds.map((id) => {
            const verb = verbById[id];
            if (!verb) return null;
            return (
              <span key={id} className="bg-surface2 rounded-full px-3 py-1.5 font-semibold text-sm break-words">
                {verb.infinitive}
                {showHint ? ` → ${withSubject(0, conjugate(verb, prompt.targetTense)[0])}` : ""}
              </span>
            );
          })}
          {!showHint && (
            <button
              type="button"
              onClick={() => setShowHint(true)}
              className="min-h-[44px] bg-surface border border-line rounded-full px-3 py-1.5 font-semibold text-sm"
            >
              💡 {L(lang, "Werini les formes", "Show me the forms", "Voir les formes")}
            </button>
          )}
        </div>
        <p className="mt-2 text-sm font-semibold text-muted break-words">
          {L(lang, prompt.hintDarija, prompt.hintEnglish, prompt.hintFrancais)}
        </p>

        <label className="sr-only" htmlFor="conversation-input">{prompt.questionFr}</label>
        <textarea
          id="conversation-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={L(lang, "Kteb ljawab dyalek b lfrançais…", "Write your answer in French…", "Écris ta réponse en français…")}
          rows={3}
          autoCapitalize="sentences"
          disabled={!!check}
          className="mt-4 w-full rounded-2xl border border-line bg-surface2 px-4 py-3.5 text-base font-bold outline-none focus:border-ink disabled:opacity-70 resize-y"
        />

        {!check ? (
          <Btn variant="primary" className="mt-4 w-full" disabled={!text.trim()} onClick={doCheck}>
            {t(lang, "check")}
          </Btn>
        ) : (
          <div className="mt-4 anim-pop" role="status">
            <div className={`rounded-2xl px-4 py-3 ${check.score >= 0.6 ? "bg-good" : "bg-bad"}`}>
              <p className="font-semibold text-lg">
                {check.score >= 0.8
                  ? L(lang, "Bravo! Jawb kamel 🎉", "Bravo! Complete answer 🎉", "Bravo ! Réponse complète 🎉")
                  : check.score >= 0.6
                    ? L(lang, "Mzyan! 9rib 👏", "Good! Almost there 👏", "Bien ! Presque 👏")
                    : L(lang, "Ma chi mouchkil, chouf lmital w 3awed 💪", "No problem — look at the model and try again 💪", "Pas de problème, regarde l'exemple et réessaie 💪")}
                {" "}({Math.round(check.score * 100)}%)
              </p>
              <ul className="mt-2 space-y-1 font-bold break-words">
                <li>{check.verbFormFound ? "✅" : "❌"} {L(lang, "Lverbe b temps s7i7", "Verb in the right tense", "Verbe au bon temps")}</li>
                <li>{check.markerFound ? "✅" : "❌"} {L(lang, "Kelma dyal lwa9t (hier / aujourd'hui / demain…)", "Time word (hier / aujourd'hui / demain…)", "Mot de temps (hier / aujourd'hui / demain…)")}</li>
                {check.missing.map((group, i) => (
                  <li key={i}>❌ {L(lang, "Na9sa", "Missing", "Il manque")} : « {group[0]} »</li>
                ))}
              </ul>
            </div>
            <div className="mt-3 bg-surface2 rounded-2xl px-4 py-3">
              <p className="text-sm font-semibold text-muted">
                {L(lang, "Mital dyal jawb", "Model answer", "Exemple de réponse")}
              </p>
              <p className="font-semibold text-lg break-words mt-0.5">{prompt.modelAnswer}</p>
            </div>
            <Btn variant="primary" className="mt-4 w-full" onClick={next}>
              {t(lang, "continue")} →
            </Btn>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------- speed challenge 60s ---------------- */

interface SpeedItem {
  verb: MasterVerb;
  tense: "present" | "passeCompose" | "futurSimple" | "imparfait";
  pronoun: Top30PronounId;
}

function randomSpeedItem(exclude?: SpeedItem, pool: MasterVerb[] = masterVerbs): SpeedItem {
  const tenses: SpeedItem["tense"][] = ["present", "passeCompose", "futurSimple", "imparfait"];
  let item: SpeedItem;
  do {
    item = {
      verb: pool[Math.floor(Math.random() * pool.length)],
      tense: tenses[Math.floor(Math.random() * tenses.length)],
      pronoun: TOP30_PRONOUNS[Math.floor(Math.random() * TOP30_PRONOUNS.length)].id,
    };
  } while (
    exclude &&
    item.verb.id === exclude.verb.id &&
    item.tense === exclude.tense &&
    item.pronoun === exclude.pronoun
  );
  return item;
}

function SpeedSession({
  lang,
  pool = masterVerbs,
  best,
  onBest,
  onMistake,
  onFinishMode,
  onBack,
}: {
  lang: HelpLang;
  pool?: MasterVerb[];
  best: number;
  onBest: (score: number) => void;
  onMistake?: VerbMasterProps["onMistake"];
  onFinishMode: (r: { pct: number; xp: number }) => void;
  onBack: () => void;
}) {
  const [phase, setPhase] = useState<"idle" | "running" | "done">("idle");
  const [timeLeft, setTimeLeft] = useState(60);
  const [item, setItem] = useState<SpeedItem>(() => randomSpeedItem(undefined, pool));
  const [input, setInput] = useState("");
  const [correct, setCorrect] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [streak, setStreak] = useState(0);
  const [last, setLast] = useState<{ ok: boolean; expected: string; infinitive: string } | null>(null);
  const endRef = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (phase !== "running") return;
    const id = setInterval(() => {
      const left = Math.max(0, Math.ceil((endRef.current - Date.now()) / 1000));
      setTimeLeft(left);
      if (left <= 0) setPhase("done");
    }, 200);
    return () => clearInterval(id);
  }, [phase]);

  useEffect(() => {
    if (phase === "done") onBest(correct);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const start = () => {
    setCorrect(0);
    setAttempts(0);
    setStreak(0);
    setLast(null);
    setInput("");
    setItem(randomSpeedItem(undefined, pool));
    setTimeLeft(60);
    endRef.current = Date.now() + 60_000;
    setPhase("running");
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const submit = () => {
    if (phase !== "running" || !input.trim()) return;
    const form = conjugate(item.verb, item.tense)[top30Pronoun(item.pronoun).personIndex];
    const expected = top30PronounForm(item.verb, item.pronoun, item.tense);
    const ok = [form, expected].some((c) => checkTyped(input, c).correct);
    setAttempts((a) => a + 1);
    if (ok) {
      setCorrect((c) => c + 1);
      setStreak((s) => s + 1);
    } else {
      setStreak(0);
      onMistake?.({
        prompt: `${item.verb.infinitive} — ${top30Pronoun(item.pronoun).label} + ${item.tense}`,
        yourAnswer: input,
        correct: expected,
      });
    }
    setLast({ ok, expected, infinitive: item.verb.infinitive });
    setItem(randomSpeedItem(item, pool));
    setInput("");
    inputRef.current?.focus();
  };

  if (phase === "done") {
    const pct = attempts ? Math.round((correct / attempts) * 100) : 0;
    const xp = correct * 5;
    return (
      <SessionResult
        lang={lang}
        emoji="⚡"
        title={L(lang, "Salat 60 taniya! ⏱️", "Time's up! ⏱️", "Les 60 secondes sont finies ! ⏱️")}
        lines={[
          `${correct} ${L(lang, "jawb s7i7", "correct answers", "bonnes réponses")} / ${attempts} (${pct}%)`,
          `🏅 ${L(lang, "A7sen score f had session", "Best score this session", "Meilleur score de la session")} : ${Math.max(best, correct)}`,
        ]}
        xp={xp}
        celebrate={correct >= 10}
        onDone={() => onFinishMode({ pct, xp })}
        onAgain={start}
      />
    );
  }

  return (
    <div className="anim-slide-up">
      <BackBar title={`⚡ ${L(lang, "Défi vitesse 60s", "60-second speed challenge", "Défi vitesse 60 s")}`} onBack={onBack} lang={lang} />

      {phase === "idle" ? (
        <div className="bg-surface border border-line rounded-2xl p-5 sm:p-7 text-center">
          <div className="text-7xl anim-bounce-soft" aria-hidden>⚡</div>
          <p className="mt-4 font-bold text-lg break-words">
            {copyTop30(
              lang,
              "ستين ثانية. غادي تشوف فعل وضمير وزمن، وكتب الصيغة بسرعة. مثال: nous + manger + passé composé → nous avons mangé.",
              "60 seconds! You'll see a verb, a pronoun and a tense — type the form fast. Example: nous + manger + passé composé → nous avons mangé.",
              "60 secondes ! Tu verras un verbe, un pronom et un temps : écris vite la forme. Exemple : nous + manger + passé composé → nous avons mangé.",
            )}
          </p>
          {best > 0 && (
            <p className="mt-3 inline-block bg-surface2 rounded-full px-4 py-1.5 font-semibold">
              🏅 {L(lang, "A7sen score", "Best score", "Meilleur score")} : {best}
            </p>
          )}
          <Btn variant="primary" className="mt-6 w-full" onClick={start}>
            🚀 {t(lang, "start")}
          </Btn>
        </div>
      ) : (
        <div>
          <div className="flex items-center gap-3 mb-4">
            <span className={`text-2xl font-semibold shrink-0 ${timeLeft <= 10 ? "text-bad" : ""}`}>⏱️ {timeLeft}s</span>
            <div className="flex-1 min-w-0"><Progress value={timeLeft / 60} /></div>
            <span className="font-semibold shrink-0">✅ {correct}</span>
            {streak >= 3 && <span className="font-semibold shrink-0">🔥 {streak}</span>}
          </div>

          <div className="bg-surface border border-line rounded-2xl p-5 sm:p-7 text-center">
            <p className="font-semibold text-muted text-sm break-words">
              <span lang="fr">{top30Pronoun(item.pronoun).label}</span> + {tenseLabel(lang, item.tense)}
            </p>
            <p className="text-3xl sm:text-5xl font-black mt-2 break-words">{item.verb.infinitive}</p>
            <p className="mt-1 font-bold text-muted break-words">{meaning(item.verb, lang)}</p>

            <label className="sr-only" htmlFor="speed-input">{top30Pronoun(item.pronoun).label} + {item.verb.infinitive}</label>
            <input
              id="speed-input"
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") submit();
              }}
              placeholder="…"
              autoCapitalize="none"
              autoCorrect="off"
              className="mt-5 w-full rounded-2xl border border-line bg-surface2 px-4 py-3.5 text-base font-semibold text-center outline-none focus:border-ink"
            />
            <Btn variant="primary" className="mt-4 w-full" disabled={!input.trim()} onClick={submit}>
              OK →
            </Btn>

            {last && (
              <p className={`mt-4 rounded-2xl px-4 py-2.5 font-semibold break-words ${last.ok ? "bg-good" : "bg-bad"}`} role="status">
                {last.ok ? "✅" : "❌"} {last.infinitive} → {last.expected}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}


/* ---------------- Top 30 most-used verbs ---------------- */

const TOP30_TENSES: { tense: ExtendedTense; emoji: string; label: string }[] = [
  { tense: "imparfait", emoji: "🟣", label: "Avant" },
  { tense: "passeCompose", emoji: "🟠", label: "Hier" },
  { tense: "present", emoji: "🟢", label: "Aujourd'hui" },
  { tense: "futurSimple", emoji: "🔵", label: "Demain" },
];

/** Compact reference: every pronoun category × four tenses. */
function Top30TrioTable({ verb, lang }: { verb: MasterVerb; lang: HelpLang }) {
  return (
    <div className="overflow-x-auto no-scrollbar -mx-1 px-1">
      <table className="w-full min-w-[560px] border-separate" style={{ borderSpacing: 4 }}>
        <thead>
          <tr>
            <th className="text-left text-xs font-semibold text-muted w-24" aria-label={copyTop30(lang, "الضمير", "Pronoun", "Pronom")} />
            {TOP30_TENSES.map((t, ti) => (
              <th key={t.tense} lang="fr" className="text-left text-xs sm:text-sm font-semibold text-muted break-words">
                <span aria-hidden className="inline-block w-2 h-2 rounded-full mr-1.5" style={{ background: ["#8B5CF6", "#F59E0B", "#22C55E", "#3B82F6"][ti] }} />
                {t.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {TOP30_PRONOUNS.map((pronoun) => (
            <tr key={pronoun.id}>
              <th lang="fr" className="text-left font-semibold text-muted align-top pt-1.5 break-words">{pronoun.label}</th>
              {TOP30_TENSES.map((t) => (
                <td key={t.tense} className="bg-surface2 rounded-xl px-2 py-1.5 align-top">
                  <span lang="fr" className="font-semibold text-[13px] sm:text-base break-words leading-snug">
                    {top30PronounForm(
                      verb,
                      pronoun.id,
                      t.tense === "imparfait" || t.tense === "passeCompose" || t.tense === "futurSimple"
                        ? t.tense
                        : "present",
                    )}
                  </span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <span className="sr-only">{tenseLabel(lang, "present")}</span>
    </div>
  );
}

function Top30Card({
  verb,
  rank,
  lang,
  progress,
  evidence,
  onOpen,
  dictionaryState,
  onDictionaryUpdate,
}: {
  verb: MasterVerb;
  rank: number;
  lang: HelpLang;
  progress?: VerbProgress;
  evidence?: Top30VerbEvidence;
  onOpen: (verb: MasterVerb) => void;
  dictionaryState?: ProgressState;
  onDictionaryUpdate?: (fn: (s: ProgressState) => ProgressState) => void;
}) {
  const now = Date.now();
  const [open, setOpen] = useState(rank === 1);
  return (
    <li className="py-3 min-w-0">
      <div className="flex items-start gap-2">
      <button type="button" onClick={() => onOpen(verb)} className="flex-1 min-w-0 text-left min-h-[44px]">
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="bg-primary text-onPrimary rounded-full px-2 py-0.5 text-xs font-semibold shrink-0">#{rank}</span>
          <span className="font-semibold text-xl sm:text-2xl break-words">{verb.infinitive}</span>
          {isIrregular(verb) && <Pill>irrégulier</Pill>}
          {evidence && evidenceCount(evidence) === 4 ? (
            <span className="text-xs font-semibold bg-good rounded-full px-2 py-0.5">✓ {copyTop30(lang, "تقنها", "mastered", "maîtrisé")}</span>
          ) : evidence && evidenceCount(evidence) > 0 ? (
            <span className="text-xs font-semibold bg-surface2 rounded-full px-2 py-0.5 tabular-nums">
              {evidenceCount(evidence)}/4 {copyTop30(lang, "أدلة", "proofs", "preuves")}
            </span>
          ) : isDue(progress, now) ? (
            <span className="text-xs font-semibold bg-bad rounded-full px-2 py-0.5">{copyTop30(lang, "للمراجعة", "due", "à réviser")}</span>
          ) : null}
        </span>
        <span className="mt-1 block"><Top30Meaning verb={verb} /></span>
      </button>
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={verb.infinitive} className="min-w-[44px] min-h-[44px] text-muted font-semibold shrink-0">{open ? "▾" : "›"}</button>
      </div>
      {open && (
        <div className="mt-2 anim-slide-up grid gap-2">
          <Top30TrioTable verb={verb} lang={lang} />
          {dictionaryState && onDictionaryUpdate && (
            <AddToDictionaryButton lang={lang} state={dictionaryState} update={onDictionaryUpdate} input={verbDictionaryInput(verb)} />
          )}
        </div>
      )}
    </li>
  );
}

function MasteryRing({ value, total }: { value: number; total: number }) {
  const r = 34;
  const c = 2 * Math.PI * r;
  const frac = total ? value / total : 0;
  return (
    <div className="relative w-[84px] h-[84px] shrink-0 text-ink" role="img" aria-label={`${value}/${total}`}>
      <svg viewBox="0 0 84 84" className="w-full h-full -rotate-90">
        <circle cx="42" cy="42" r={r} fill="none" strokeWidth="10" className="stroke-ink/10" />
        <circle
          cx="42" cy="42" r={r} fill="none" stroke="currentColor" strokeWidth="10" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - frac)}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-semibold text-xl leading-none">{value}/{total}</span>
        <span className="text-[10px] font-semibold text-muted">TOP 30</span>
      </div>
    </div>
  );
}

function ChantSession({
  queueIds,
  lang,
  onBack,
}: {
  queueIds: string[];
  lang: HelpLang;
  onVerbResult: (verbId: string, correct: boolean) => void;
  onFinishMode: (r: { pct: number; xp: number }) => void;
  onBack: () => void;
}) {
  const [idx, setIdx] = useState(0);
  const [pronoun, setPronoun] = useState<Top30PronounId>("je");
  const verb = verbById[queueIds[idx]];
  const total = queueIds.length;
  if (!verb) return null;
  const rtl = lang === "darija";
  return (
    <div className="anim-slide-up mx-auto w-full max-w-2xl pb-40 md:pb-32">
      <BackBar
        title={copyTop30(lang, "قرا بصوت عالي", "Read aloud", "Lis à voix haute")}
        onBack={onBack}
        lang={lang}
      />
      <p lang="fr" className="mb-4 text-lg font-semibold text-muted">Avant / Hier / Aujourd&apos;hui / Demain</p>
      <div className="flex items-center gap-3 mb-4">
        <div className="flex-1 min-w-0"><Progress value={(idx + 1) / total} /></div>
        <span className="font-semibold text-muted shrink-0 tabular-nums">{idx + 1}/{total}</span>
      </div>
      <div className="bg-surface border border-line rounded-2xl p-5 sm:p-6">
        <div lang="fr" className="font-black text-4xl sm:text-5xl break-words">{verb.infinitive}</div>
        <div className="mt-3"><Top30Meaning verb={verb} big /></div>
        <p dir={rtl ? "rtl" : undefined} lang={rtl ? "ar" : undefined} className="mt-5 text-lg font-semibold break-words">
          {copyTop30(lang, "قرا سلم الضمائر والجمل الأربعة بصوت عالي، وبدل الضمير حتى تدوز عليهم كاملين. هادي غير مراجعة، ماشي دليل على الحفظ.", "Read the pronoun ladder and the four sentences aloud, changing pronoun until you cover them all. This is reference only, not proof of memorisation.", "Lis l'échelle des pronoms et les quatre phrases à voix haute, en changeant de pronom jusqu'à les couvrir tous. C'est une référence, pas une preuve de mémorisation.")}
        </p>
        <div className="mt-4">
          <Top30PresentLadder verb={verb} lang={lang} selected={pronoun} onSelect={setPronoun} />
        </div>
        <div className="mt-4">
          <Top30PronounSelector lang={lang} value={pronoun} onChange={setPronoun} />
          <div className="mt-3">
            <Top30PronounTimeline verb={verb} lang={lang} pronoun={pronoun} />
          </div>
        </div>
        <div className="mt-4">
          <Top30TrioTable verb={verb} lang={lang} />
        </div>
      </div>
      <div className="fixed inset-x-0 bottom-[calc(var(--bottom-nav-h)+env(safe-area-inset-bottom))] z-20 border-t border-line bg-canvas px-3 py-3 md:bottom-4 md:border-0 md:bg-transparent md:px-0">
        <div className="mx-auto flex w-full max-w-2xl gap-3">
          <Btn variant="secondary" className="min-h-[64px] flex-1 text-lg" disabled={idx === 0} onClick={() => { setIdx(idx - 1); setPronoun("je"); }}>
            {copyTop30(lang, "اللي قبل", "Previous", "Précédent")}
          </Btn>
          {idx + 1 >= total ? (
            <Btn variant="primary" className="min-h-[64px] flex-[2] text-lg" onClick={onBack}>
              {copyTop30(lang, "رجع", "Back", "Retour")}
            </Btn>
          ) : (
            <Btn variant="primary" className="min-h-[64px] flex-[2] text-lg" onClick={() => { setIdx(idx + 1); setPronoun("je"); }}>
              {copyTop30(lang, "الفعل اللي جاي", "Next verb", "Verbe suivant")}
            </Btn>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------------- hub ---------------- */

type MasteryFilter = "all" | "mastered" | "learning" | "new" | "due" | "weak";
type AuxFilter = "all" | "avoir" | "être";

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`min-h-[44px] rounded-full px-3.5 py-2 font-semibold text-sm break-words ${
        active ? "bg-primary text-onPrimary" : "bg-surface text-ink border border-line"
      }`}
    >
      {children}
    </button>
  );
}

/* ---------------- main component ---------------- */

type Screen =
  | { kind: "hub" }
  | { kind: "family"; familyId: VerbFamilyId }
  | { kind: "verb"; verbId: string; from: Screen }
  | { kind: "flash"; queue: string[]; title: string; origin: "smart" | "weak" | "fixed"; sessionKey: number }
  | { kind: "transform"; sessionKey: number }
  | { kind: "conversation"; sessionKey: number }
  | { kind: "chant"; queue: string[]; sessionKey: number }
  | { kind: "top30Method"; sessionKey: number }
  | { kind: "top30Cv"; sessionKey: number }
  | { kind: "speed"; sessionKey: number; top30?: boolean };

export function VerbMaster({ lang, level = "A1", progress, mistakes, onVerbResult, onFinish, onExit, onMistake, dictionaryState, onDictionaryUpdate }: VerbMasterProps) {
  const [screen, setScreen] = useState<Screen>({ kind: "hub" });
  const [tab, setTab] = useState<"top30" | "all">("top30");
  const [search, setSearch] = useState("");
  const [familyFilter, setFamilyFilter] = useState<VerbFamilyId | "all">("all");
  const [auxFilter, setAuxFilter] = useState<AuxFilter>("all");
  const [masteryFilter, setMasteryFilter] = useState<MasteryFilter>("all");
  const [bestSpeed, setBestSpeed] = useState(0);
  const [methodState, setMethodState] = useState<Top30MethodState | null>(null);
  const [cvState, setCvState] = useState<Top30CvState | null>(null);

  useEffect(() => {
    setMethodState(loadTop30MethodState());
    setCvState(loadTop30CvState());
  }, []);

  const updateCvState = (next: Top30CvState) => {
    setCvState(next);
    saveTop30CvState(next);
  };

  const openCv = (groupIndex: number | null) => {
    if (!cvState) return;
    updateCvState(setCvGroupFilter(cvState, groupIndex));
    setScreen({ kind: "top30Cv", sessionKey: Date.now() });
  };

  const updateMethodState = (next: Top30MethodState) => {
    setMethodState(next);
    saveTop30MethodState(next);
  };

  const now = Date.now();
  const total = masterVerbs.length;
  const masteredCount = masterVerbs.filter((v) => isMastered(progress[v.id])).length;
  const dueCount = masterVerbs.filter((v) => isDue(progress[v.id], now)).length;
  const weakIds = useMemo(() => weakVerbIds(progress, mistakes), [progress, mistakes]);

  const finishMode = (r: { pct: number; xp: number }) => {
    onFinish(r);
    setScreen({ kind: "hub" });
  };
  const backToHub = () => setScreen({ kind: "hub" });

  const startFlash = (queue: string[], title: string, origin: "smart" | "weak" | "fixed") =>
    setScreen({ kind: "flash", queue, title, origin, sessionKey: Date.now() });

  /* ----- non-hub screens ----- */
  if (screen.kind === "verb") {
    const verb = verbById[screen.verbId];
    if (verb) {
      return (
        <VerbDetail
          verb={verb}
          lang={lang}
          level={level}
          progress={progress[verb.id]}
          onBack={() => setScreen(screen.from)}
          onOpenFamily={(familyId) => setScreen({ kind: "family", familyId })}
          onFlashVerb={(v) =>
            startFlash([v.id], `🃏 ${v.infinitive}`, "fixed")
          }
          dictionaryState={dictionaryState}
          onDictionaryUpdate={onDictionaryUpdate}
        />
      );
    }
  }
  if (screen.kind === "family") {
    return (
      <FamilyDetail
        familyId={screen.familyId}
        lang={lang}
        progress={progress}
        onBack={backToHub}
        onOpenVerb={(verb) => setScreen({ kind: "verb", verbId: verb.id, from: screen })}
        onFlashFamily={(familyId) =>
          startFlash(
            shuffle(verbsInFamily(familyId)).slice(0, 12).map((v) => v.id),
            `🃏 ${familyById[familyId].titleFr}`,
            "fixed",
          )
        }
      />
    );
  }
  if (screen.kind === "flash") {
    if (screen.origin === "weak" && screen.queue.length === 0) {
      return (
        <div className="anim-slide-up">
          <BackBar title={`${L(lang, "Verbes faibles", "Weak verbs", "Verbes faibles")}`} onBack={backToHub} lang={lang} />
          <div className="bg-surface border border-line rounded-2xl p-6 text-center">
            <div className="text-7xl" aria-hidden>🌟</div>
            <p className="mt-4 font-bold text-lg break-words">
              {L(
                lang,
                "Ma kayn hta verbe da3if daba — bravo! Tdarrab b Flash bach tktachef verbes jdad.",
                "No weak verbs right now — bravo! Practise with Flash to discover new verbs.",
                "Aucun verbe faible pour le moment — bravo ! Entraîne-toi avec Flash pour découvrir de nouveaux verbes.",
              )}
            </p>
            <Btn variant="primary"
              className="mt-6 w-full"
              onClick={() => startFlash(buildSmartQueue(progress), `🃏 Flash 4 temps`, "smart")}
            >
              🃏 Flash 4 temps
            </Btn>
            <Btn variant="secondary" className="mt-3 w-full" onClick={backToHub}>
              ← {L(lang, "Rje3", "Back", "Retour")}
            </Btn>
          </div>
        </div>
      );
    }
    return (
      <FlashSession
        key={screen.sessionKey}
        queueIds={screen.queue}
        title={screen.title}
        lang={lang}
        onVerbResult={onVerbResult}
        onFinishMode={finishMode}
        onBack={backToHub}
        onAgain={() => {
          if (screen.origin === "smart") startFlash(buildSmartQueue(progress), screen.title, "smart");
          else if (screen.origin === "weak") startFlash(weakVerbIds(progress, mistakes).slice(0, 12), screen.title, "weak");
          else startFlash(shuffle(screen.queue), screen.title, "fixed");
        }}
      />
    );
  }
  if (screen.kind === "transform") {
    return (
      <TransformSession
        key={screen.sessionKey}
        lang={lang}
        onVerbResult={onVerbResult}
        onMistake={onMistake}
        onFinishMode={finishMode}
        onBack={backToHub}
        onAgain={() => setScreen({ kind: "transform", sessionKey: Date.now() })}
      />
    );
  }
  if (screen.kind === "conversation") {
    return (
      <ConversationSession
        key={screen.sessionKey}
        lang={lang}
        onVerbResult={onVerbResult}
        onFinishMode={finishMode}
        onBack={backToHub}
        onAgain={() => setScreen({ kind: "conversation", sessionKey: Date.now() })}
      />
    );
  }
  if (screen.kind === "chant") {
    return (
      <ChantSession
        key={screen.sessionKey}
        queueIds={screen.queue}
        lang={lang}
        onVerbResult={onVerbResult}
        onFinishMode={finishMode}
        onBack={backToHub}
      />
    );
  }
  if (screen.kind === "top30Method" && methodState?.session) {
    const openRecommended = () => {
      const action = recommendedTop30Action(methodState);
      if (action.kind === "group") updateMethodState(startGroupSession(methodState, action.groupIndex));
      else if (action.kind === "day2Review") updateMethodState(startReviewSession(methodState, "day2Review"));
      else if (action.kind === "final") updateMethodState(startReviewSession(methodState, "final"));
      setScreen({ kind: "top30Method", sessionKey: Date.now() });
    };
    return (
      <Top30MethodSession
        key={screen.sessionKey}
        lang={lang}
        state={methodState}
        onStateChange={updateMethodState}
        onVerbResult={onVerbResult}
        onBack={backToHub}
        onNextRecommended={openRecommended}
        onOpenCv={(groupIndex) => openCv(groupIndex)}
      />
    );
  }
  if (screen.kind === "top30Cv" && cvState) {
    return (
      <Top30Cv
        key={screen.sessionKey}
        lang={lang}
        state={cvState}
        onStateChange={updateCvState}
        onBack={backToHub}
      />
    );
  }
  if (screen.kind === "speed") {
    return (
      <SpeedSession
        key={screen.sessionKey}
        lang={lang}
        pool={screen.top30 ? top30Verbs : masterVerbs}
        best={bestSpeed}
        onBest={(score) => setBestSpeed((b) => Math.max(b, score))}
        onMistake={onMistake}
        onFinishMode={finishMode}
        onBack={backToHub}
      />
    );
  }

  /* ----- hub ----- */
  const query = normalizeFr(search);
  const filtered = masterVerbs.filter((verb) => {
    if (familyFilter !== "all" && verb.family !== familyFilter) return false;
    if (auxFilter !== "all" && verb.auxiliary !== auxFilter) return false;
    const p = progress[verb.id];
    if (masteryFilter === "mastered" && !isMastered(p)) return false;
    if (masteryFilter === "learning" && !(p?.seen && !isMastered(p))) return false;
    if (masteryFilter === "new" && p?.seen) return false;
    if (masteryFilter === "due" && !isDue(p, now)) return false;
    if (masteryFilter === "weak" && !weakIds.includes(verb.id)) return false;
    if (query) {
      const hay = normalizeFr(`${verb.infinitive} ${verb.darija} ${verb.english} ${verb.francais}`);
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  const methodCounts = methodState ? top30MethodCounts(methodState) : null;
  const top30Mastered = methodCounts?.mastered ?? 0;
  const top30Due = top30Verbs.filter((v) => isDue(progress[v.id], now)).length;
  const top30Queue = [
    ...shuffle(top30Verbs.filter((v) => isWeak(progress[v.id], now))),
    ...shuffle(top30Verbs.filter((v) => !progress[v.id]?.seen)),
    ...shuffle(top30Verbs.filter((v) => progress[v.id]?.seen && !isWeak(progress[v.id], now))),
  ].slice(0, 12).map((v) => v.id);
  const recommended = methodState ? recommendedTop30Action(methodState) : null;
  const referenceGroupIndex = recommended?.kind === "group"
    ? recommended.groupIndex
    : methodState?.session?.groupIndex ?? 0;
  const todaySet = TOP30_GROUPS[referenceGroupIndex].verbs;
  const openMethod = (next: Top30MethodState) => {
    updateMethodState(next);
    setScreen({ kind: "top30Method", sessionKey: Date.now() });
  };
  const openRecommendedMethod = () => {
    if (!methodState || !recommended) return;
    if (recommended.kind === "continue") setScreen({ kind: "top30Method", sessionKey: Date.now() });
    else if (recommended.kind === "group") openMethod(startGroupSession(methodState, recommended.groupIndex));
    else if (recommended.kind === "day2Review") openMethod(startReviewSession(methodState, "day2Review"));
    else openMethod(startReviewSession(methodState, "final"));
  };
  const recommendedLabel = !recommended
    ? copyTop30(lang, "كنوجد الطريقة…", "Preparing the method…", "Préparation de la méthode…")
    : recommended.kind === "continue"
      ? copyTop30(lang, "كمل من البلاصة اللي وقفتي فيها", "Continue where you stopped", "Continuer où tu t'es arrêté")
      : recommended.kind === "group"
        ? copyTop30(
            lang,
            `بدا المجموعة ${recommended.groupIndex + 1} من 6`,
            `Start group ${recommended.groupIndex + 1} of 6`,
            `Commencer le groupe ${recommended.groupIndex + 1} sur 6`,
          )
        : recommended.kind === "day2Review"
          ? copyTop30(lang, "بدا مراجعة النهار الثاني", "Start the Day 2 review", "Commencer la révision du jour 2")
          : copyTop30(lang, "بدا الاختبار الأخير المختلط", "Start the final mixed test", "Commencer le test final mélangé");

  const modes: { emoji: string; title: string; desc: string; action: () => void }[] = [
    {
      emoji: "",
      title: "Flash 4 temps",
      desc: L(lang, "12 verbes: due w da3fin lwel", "12 verbs: due & weak first", "12 verbes : à réviser d'abord"),
      action: () => startFlash(buildSmartQueue(progress), "🃏 Flash 4 temps", "smart"),
    },
    {
      emoji: "🔄",
      title: "Transformer",
      desc: L(lang, "Présent → passé wla futur, kteb!", "Present → past or future, type it!", "Présent → passé ou futur, écris !"),
      action: () => setScreen({ kind: "transform", sessionKey: Date.now() }),
    },
    {
      emoji: "",
      title: "Conversation",
      desc: L(lang, "Jawb 3la as2ila bhal l7ayat", "Answer real-life questions", "Réponds à des questions de la vraie vie"),
      action: () => setScreen({ kind: "conversation", sessionKey: Date.now() }),
    },
    {
      emoji: "",
      title: L(lang, "Défi vitesse 60s", "Speed challenge 60s", "Défi vitesse 60 s"),
      desc: L(lang, "Ch7al men verbe f 60 taniya?", "How many verbs in 60 seconds?", "Combien de verbes en 60 secondes ?"),
      action: () => setScreen({ kind: "speed", sessionKey: Date.now() }),
    },
    {
      emoji: "",
      title: L(lang, "Verbes faibles", "Weak verbs", "Verbes faibles"),
      desc:
        weakIds.length > 0
          ? L(lang, `${weakIds.length} verbes khasshom khdma`, `${weakIds.length} verbs need work`, `${weakIds.length} verbes à travailler`)
          : L(lang, "Walo da3if daba 🌟", "Nothing weak right now 🌟", "Rien de faible pour le moment 🌟"),
      action: () =>
        startFlash(
          weakIds.slice(0, 12),
          `${L(lang, "Verbes faibles", "Weak verbs", "Verbes faibles")}`,
          "weak",
        ),
    },
    {
      emoji: "",
      title: L(lang, "Apprendre par famille", "Learn by family", "Apprendre par famille"),
      desc: L(lang, "8 familles, 8 tricks", "8 families, 8 memory tricks", "8 familles, 8 astuces"),
      action: () => document.getElementById("verb-families")?.scrollIntoView({ behavior: "smooth" }),
    },
  ];

  return (
    <div className="anim-slide-up">
      <div className="flex items-center gap-2 mb-4">
        <button
          type="button"
          onClick={onExit}
          aria-label={L(lang, "Khrej", "Exit", "Quitter")}
          className="text-2xl font-semibold text-muted min-w-[44px] min-h-[44px] shrink-0"
        >
          ✕
        </button>
        <div className="min-w-0">
          <Heading title="Les verbes en 4 temps" />
          <p className="font-semibold text-muted break-words">
            {copyTop30(
              lang,
              "Avant / Hier / Aujourd'hui / Demain — تعلم الأفعال بأربعة جمل.",
              "Avant / Hier / Aujourd'hui / Demain — learn verbs as four sentences.",
              "Avant / Hier / Aujourd'hui / Demain — apprends les verbes en quatre phrases.",
            )}
          </p>
        </div>
      </div>

      <Segmented
        className="mt-1 mb-4"
        ariaLabel="Top 30 / Tous les verbes"
        value={tab}
        onChange={(v) => setTab(v as "top30" | "all")}
        options={[
          { value: "top30", label: "Top 30 — 4 temps" },
          { value: "all", label: <>{copyTop30(lang, `كل الأفعال (${total})`, `All verbs (${total})`, `Tous les verbes (${total})`)}</> },
        ]}
      />

      {tab === "top30" ? (
        <div>
          <div className="flex items-center gap-4">
            <MasteryRing value={top30Mastered} total={30} />
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-xl break-words" dir={lang === "darija" ? "rtl" : undefined} lang={lang === "darija" ? "ar" : undefined}>
                {copyTop30(lang, "ثلاثون فعل كيستعملو بزاف", "The 30 most-used verbs", "Les 30 verbes les plus utilisés")}
              </h3>
              <p lang="fr" className="font-semibold text-muted break-words mt-1">Avant · Hier · Aujourd&apos;hui · Demain</p>
              <p dir={lang === "darija" ? "rtl" : undefined} lang={lang === "darija" ? "ar" : undefined} className="mt-2 font-semibold break-words">
                {copyTop30(
                  lang,
                  `تقنتي ${top30Mastered} من 30 بالمعنى والضمائر والأزمنة والإنتاج.`,
                  `Mastered ${top30Mastered} of 30 across meaning, pronouns, tenses and production.`,
                  `${top30Mastered} verbes maîtrisés sur 30 : sens, pronoms, temps et production.`,
                )}
              </p>
              {top30Due > 0 && (
                <Pill tone="error" className="mt-2">
                  {top30Due} {copyTop30(lang, "للمراجعة", "due for review", "à réviser")}
                </Pill>
              )}
            </div>
          </div>

          <Panel className="mt-4">
            <h3 dir={lang === "darija" ? "rtl" : undefined} lang={lang === "darija" ? "ar" : undefined} className="font-semibold text-xl break-words">
              {copyTop30(lang, "الطريقة: ثلاثون فعل في يومين", "The method: 30 verbs in two days", "La méthode : 30 verbes en deux jours")}
            </h3>
            <p dir={lang === "darija" ? "rtl" : undefined} lang={lang === "darija" ? "ar" : undefined} className="mt-2 font-semibold leading-relaxed text-ink2 break-words">
              {copyTop30(
                lang,
                "ست مجموعات، في كل مجموعة خمسة أفعال. تعلم المعنى وكل الضمائر في الأزمنة الأربعة، وتدرب بتمارين متنوعة: تبديل الضمير، ضمير وزمن مفاجئ، حوار، تصحيح غلط، سلم الضمائر وقصة. الفعل ما كيتحسب متقن حتى تثبت المعنى في جوج اتجاهات، وأربعة ضمائر من غير أنا على الأقل، وجوج أزمنة، وإنتاج في حوار ولا تصحيح ولا سلم ولا قصة.",
                "Six groups of five. Learn the meaning and every pronoun across four tenses, then train with varied drills: pronoun flips, pronoun-and-tense surprises, dialogue, error hunting, pronoun ladders and a story. A verb counts as mastered only after meaning both ways, at least four non-je pronouns, two tenses, and a production proof.",
                "Six groupes de cinq. Apprends le sens et tous les pronoms aux quatre temps, puis entraîne-toi avec des exercices variés : changements de pronom, surprises pronom et temps, dialogue, correction d'erreur, échelle des pronoms et histoire. Un verbe est maîtrisé après le sens dans les deux sens, au moins quatre pronoms au-delà de je, deux temps et une preuve de production.",
              )}
            </p>
            {methodCounts && (
              <>
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  <div className="rounded-2xl bg-surface2 px-4 py-3">
                    <p className="text-xl font-semibold tabular-nums">{methodCounts.meaningBoth}/30</p>
                    <p dir={lang === "darija" ? "rtl" : undefined} lang={lang === "darija" ? "ar" : undefined} className="font-semibold text-muted break-words">
                      {copyTop30(lang, "المعنى في جوج اتجاهات", "Meaning both ways", "Sens dans les deux sens")}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-surface2 px-4 py-3">
                    <p className="text-xl font-semibold tabular-nums">{methodCounts.pronounGate}/30</p>
                    <p dir={lang === "darija" ? "rtl" : undefined} lang={lang === "darija" ? "ar" : undefined} className="font-semibold text-muted break-words">
                      {copyTop30(lang, "الضمائر من غير أنا", "Pronouns beyond je", "Pronoms au-delà de je")}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-surface2 px-4 py-3">
                    <p className="text-xl font-semibold tabular-nums">{methodCounts.tense}/30</p>
                    <p dir={lang === "darija" ? "rtl" : undefined} lang={lang === "darija" ? "ar" : undefined} className="font-semibold text-muted break-words">
                      {copyTop30(lang, "جوج أزمنة على الأقل", "At least two tenses", "Au moins deux temps")}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-surface2 px-4 py-3">
                    <p className="text-xl font-semibold tabular-nums">{methodCounts.production}/30</p>
                    <p dir={lang === "darija" ? "rtl" : undefined} lang={lang === "darija" ? "ar" : undefined} className="font-semibold text-muted break-words">
                      {copyTop30(lang, "حوار ولا تصحيح ولا سلم ولا قصة", "Dialogue, correction, ladder or story", "Dialogue, correction, échelle ou histoire")}
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2" aria-label={copyTop30(lang, "التقدم على حساب الضمير", "Progress by pronoun", "Progrès par pronom")}>
                  {TOP30_PRONOUNS.map((pronoun) => (
                    <span key={pronoun.id} className="rounded-full bg-surface2 px-3 py-2 font-semibold tabular-nums">
                      <span lang="fr">{pronoun.label}</span> {methodCounts.pronouns[pronoun.id]}/30
                    </span>
                  ))}
                </div>
              </>
            )}
            <Btn
              variant="primary"
              className="mt-4 min-h-[64px] w-full text-lg"
              disabled={!methodState}
              onClick={openRecommendedMethod}
            >
              {recommendedLabel}
            </Btn>

            <div className="mt-6 space-y-5">
              {[1, 2].map((day) => (
                <div key={day}>
                  <h4 dir={lang === "darija" ? "rtl" : undefined} lang={lang === "darija" ? "ar" : undefined} className="font-semibold text-lg break-words">
                    {day === 1
                      ? copyTop30(lang, "النهار الأول: المجموعات 1 حتى 3", "Day 1: groups 1 to 3", "Jour 1 : groupes 1 à 3")
                      : copyTop30(lang, "النهار الثاني: مراجعة، المجموعات 4 حتى 6، اختبار أخير", "Day 2: review, groups 4 to 6, final test", "Jour 2 : révision, groupes 4 à 6, test final")}
                  </h4>
                  {day === 2 && (
                    <button
                      type="button"
                      disabled={!methodState}
                      onClick={() => methodState && openMethod(startReviewSession(methodState, "day2Review"))}
                      className="pressable mt-3 flex min-h-[64px] w-full items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-4 py-3 text-start disabled:opacity-50"
                    >
                      <span dir={lang === "darija" ? "rtl" : undefined} lang={lang === "darija" ? "ar" : undefined} className="font-semibold break-words">
                        {copyTop30(lang, "مراجعة مخلطة ديال أول خمسة عشر فعل", "Mixed review of the first fifteen verbs", "Révision mélangée des quinze premiers verbes")}
                      </span>
                      <span className="shrink-0 font-semibold tabular-nums">{methodState?.day2ReviewDone ? "✓" : "15"}</span>
                    </button>
                  )}
                  <div className="mt-3 grid gap-2">
                    {TOP30_GROUPS.filter((group) => group.day === day).map((group) => {
                      const done = methodState?.completedGroups.includes(group.index);
                      const mastered = methodState
                        ? group.verbs.filter((verb) => evidenceCount(evidenceFor(methodState, verb.id)) === 4).length
                        : 0;
                      const isCurrent = methodState?.session?.kind === "group"
                        && methodState.session.groupIndex === group.index
                        && methodState.session.phase !== "done";
                      return (
                        <button
                          key={group.index}
                          type="button"
                          disabled={!methodState}
                          onClick={() => {
                            if (!methodState) return;
                            if (isCurrent) setScreen({ kind: "top30Method", sessionKey: Date.now() });
                            else openMethod(startGroupSession(methodState, group.index));
                          }}
                          className="pressable min-h-[72px] w-full rounded-2xl border border-line bg-surface px-4 py-3 text-start disabled:opacity-50"
                        >
                          <span className="flex flex-wrap items-center justify-between gap-2">
                            <span dir={lang === "darija" ? "rtl" : undefined} lang={lang === "darija" ? "ar" : undefined} className="font-semibold break-words">
                              {copyTop30(lang, `المجموعة ${group.index + 1}`, `Group ${group.index + 1}`, `Groupe ${group.index + 1}`)}
                              {done ? " ✓" : ""}
                              {isCurrent ? copyTop30(lang, " · كمل من هنا", " · continue here", " · continuer ici") : ""}
                            </span>
                            <span className="font-semibold tabular-nums text-muted">{mastered}/5</span>
                          </span>
                          <span lang="fr" className="mt-1 block font-semibold text-ink2 break-words">
                            {group.verbs.map((verb) => verb.infinitive).join(" · ")}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  {day === 2 && (
                    <button
                      type="button"
                      disabled={!methodState}
                      onClick={() => methodState && openMethod(startReviewSession(methodState, "final"))}
                      className="pressable mt-3 flex min-h-[64px] w-full items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-4 py-3 text-start disabled:opacity-50"
                    >
                      <span dir={lang === "darija" ? "rtl" : undefined} lang={lang === "darija" ? "ar" : undefined} className="font-semibold break-words">
                        {copyTop30(lang, "الاختبار الأخير المختلط ديال ثلاثين فعل", "Final mixed test of all thirty verbs", "Test final mélangé des trente verbes")}
                      </span>
                      <span className="shrink-0 font-semibold tabular-nums">{methodState?.finalDone ? "✓" : "30"}</span>
                    </button>
                  )}
                </div>
              ))}
            </div>
          </Panel>

          <Panel className="mt-4">
            <h3 dir={lang === "darija" ? "rtl" : undefined} lang={lang === "darija" ? "ar" : undefined} className="font-semibold text-xl break-words">
              {copyTop30(lang, "نهضر على السيرة الذاتية ديالي", "Talk about my CV", "Parler de mon CV")}
            </h3>
            <p dir={lang === "darija" ? "rtl" : undefined} lang={lang === "darija" ? "ar" : undefined} className="mt-2 font-semibold leading-relaxed text-ink2 break-words">
              {copyTop30(
                lang,
                "أسئلة المقابلة على تجربتك كاملة: تقديم راسك، كل خدمة بالتفاصيل، الأسئلة الصعيبة، ونقل التجربة للمخزن ومطعم المدرسة. جاوب بصوت عالي أولاً، وكل جواب مربوط بأفعال Top 30 اللي فيه.",
                "Interview questions about your whole experience: presenting yourself, each job in detail, hard questions, and transferring experience to warehouse and school catering. Answer aloud first; every answer is tagged with its Top 30 verbs.",
                "Les questions d'entretien sur toute ton expérience : te présenter, chaque travail en détail, les questions difficiles, et transférer ton expérience vers l'entrepôt et la cantine scolaire.",
              )}
            </p>
            {cvState && (
              <p dir={lang === "darija" ? "rtl" : undefined} lang={lang === "darija" ? "ar" : undefined} className="mt-3 font-semibold break-words">
                {copyTop30(
                  lang,
                  `تدربتي على ${cvCounts(cvState).practised} من ${cvCounts(cvState).total} سؤال · تقنتي ${cvCounts(cvState).mastered}`,
                  `Practised ${cvCounts(cvState).practised} of ${cvCounts(cvState).total} questions · mastered ${cvCounts(cvState).mastered}`,
                  `${cvCounts(cvState).practised} questions pratiquées sur ${cvCounts(cvState).total} · ${cvCounts(cvState).mastered} maîtrisées`,
                )}
              </p>
            )}
            <Btn
              variant="primary"
              className="mt-4 min-h-[64px] w-full text-lg"
              disabled={!cvState}
              onClick={() => openCv(null)}
            >
              {copyTop30(lang, "بدا أسئلة السيرة الذاتية", "Start CV questions", "Commencer les questions CV")}
            </Btn>
          </Panel>

          <Panel className="mt-3" bodyClassName="divide-y divide-line">
            <Row onClick={() => startFlash(top30Queue, "Flash Top 30", "fixed")} title="Flash Top 30" meta={copyTop30(lang, "الضعاف واللي للمراجعة أولاً، اثنا عشر فعل", "Due and weak first, 12 verbs", "À réviser d'abord, 12 verbes")} trailing={<span aria-hidden className="text-muted">›</span>} />
            <Row onClick={() => setScreen({ kind: "chant", queue: todaySet.map((v) => v.id), sessionKey: Date.now() })} title={copyTop30(lang, "قرا بصوت عالي", "Read aloud", "Lire à voix haute")} meta="Avant · Hier · Aujourd'hui · Demain" trailing={<span aria-hidden className="text-muted">›</span>} />
            <Row onClick={() => setScreen({ kind: "speed", sessionKey: Date.now(), top30: true })} title={copyTop30(lang, "سرعة Top 30", "Top-30 speed", "Vitesse Top 30")} meta={copyTop30(lang, "ستين ثانية · كل الضمائر والأزمنة الأربعة", "60s · every pronoun, four tenses", "60 s · tous les pronoms, quatre temps")} trailing={<span aria-hidden className="text-muted">›</span>} />
            <Row onClick={() => window.print()} title={copyTop30(lang, "طبع Top 30", "Print Top-30 sheet", "Imprimer le Top 30")} meta={copyTop30(lang, "ورقة وحدة للحيط", "One page for your wall", "Une page pour ton mur")} trailing={<span aria-hidden className="text-muted">›</span>} />
          </Panel>

          <ol className="divide-y divide-line mt-5 print-area">
            {top30Verbs.map((verb, i) => (
              <Top30Card
                key={verb.id}
                verb={verb}
                rank={i + 1}
                lang={lang}
                progress={progress[verb.id]}
                evidence={methodState ? evidenceFor(methodState, verb.id) : undefined}
                dictionaryState={dictionaryState}
                onDictionaryUpdate={onDictionaryUpdate}
                onOpen={(v) => setScreen({ kind: "verb", verbId: v.id, from: { kind: "hub" } })}
              />
            ))}
          </ol>
          <p className="mt-4 text-sm font-semibold text-muted break-words">
            {copyTop30(
              lang,
              "الترتيب تقريبي على حساب الاستعمال اليومي، ماشي ترتيب علمي بالضبط. الفعل الشاذ خاصو يتحفظ.",
              "Approximate everyday-frequency order, not an exact corpus ranking. Irregular verbs must be learned by heart.",
              "Ordre approximatif selon l'usage quotidien, pas un classement exact. Les verbes irréguliers sont à apprendre par cœur.",
            )}
          </p>
        </div>
      ) : (
        <>
      <Panel>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xl sm:text-2xl font-semibold">
            {masteredCount}/{total}{" "}
            <span className="text-base font-semibold text-muted">
              {L(lang, "verbes t7afdou", "verbs mastered", "verbes appris")}
            </span>
          </span>
          <span className="bg-surface2 rounded-full px-3 py-1 font-semibold text-sm">
            {Math.round((masteredCount / total) * 100)}%
          </span>
          {dueCount > 0 && (
            <Pill tone="error">
              {dueCount} {L(lang, "due l moraja3a", "due for review", "à réviser")}
            </Pill>
          )}
          {weakIds.length > 0 && (
            <span className="bg-surface2 rounded-full px-3 py-1 font-semibold text-sm">
              {weakIds.length} {L(lang, "da3fin", "weak", "faibles")}
            </span>
          )}
        </div>
        <div className="mt-3">
          <Progress value={masteredCount / total} />
        </div>
      </Panel>

      <Panel className="mt-4" bodyClassName="divide-y divide-line">
        {modes.map((mode) => (
          <Row key={mode.title} onClick={mode.action} title={mode.title} meta={mode.desc} trailing={<span aria-hidden className="text-muted">›</span>} />
        ))}
      </Panel>

      <h3 id="verb-families" className="text-lg font-semibold mt-7 mb-2 scroll-mt-4">
        {L(lang, "Les familles", "The families", "Les familles")}
      </h3>
      <Panel bodyClassName="divide-y divide-line">
        {verbFamilies.map((family) => {
          const verbs = verbsInFamily(family.id);
          const done = verbs.filter((v) => isMastered(progress[v.id])).length;
          return (
            <Row key={family.id} onClick={() => setScreen({ kind: "family", familyId: family.id })} title={family.titleFr} trailing={<CountPill>{done}/{verbs.length}</CountPill>} />
          );
        })}
      </Panel>

      <h3 className="text-lg font-semibold mt-7 mb-2">
        {L(lang, "Kol les verbes", "All the verbs", "Tous les verbes")} ({filtered.length}/{total})
      </h3>
      <Field>
        <span className="sr-only">{t(lang, "searchWords")}</span>
        <input
        id="verb-search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder={`${L(lang, "9alleb 3la verbe… (manger, kla, eat)", "Search a verb… (manger, eat)", "Chercher un verbe… (manger)")}`}
        autoCapitalize="none"
        autoCorrect="off"
        className="w-full rounded-xl border border-line bg-surface2 px-4 py-3.5 text-base font-bold outline-none focus:border-ink"
        />
      </Field>

      <div className="flex flex-wrap gap-2 mt-3" role="group" aria-label={L(lang, "Famille", "Family", "Famille")}>
        <FilterChip active={familyFilter === "all"} onClick={() => setFamilyFilter("all")}>
          {L(lang, "Kolchi", "All", "Tout")}
        </FilterChip>
        {verbFamilies.map((family) => (
          <FilterChip
            key={family.id}
            active={familyFilter === family.id}
            onClick={() => setFamilyFilter(familyFilter === family.id ? "all" : family.id)}
          >
            {family.titleFr}
          </FilterChip>
        ))}
      </div>
      <div className="flex flex-wrap gap-2 mt-2" role="group" aria-label={L(lang, "Auxiliaire w taqaddom", "Auxiliary and progress", "Auxiliaire et progrès")}>
        <FilterChip active={auxFilter === "avoir"} onClick={() => setAuxFilter(auxFilter === "avoir" ? "all" : "avoir")}>
          avoir
        </FilterChip>
        <FilterChip active={auxFilter === "être"} onClick={() => setAuxFilter(auxFilter === "être" ? "all" : "être")}>
          être
        </FilterChip>
        {(
          [
            ["mastered", L(lang, "T7afdou", "Mastered", "Appris")],
            ["learning", L(lang, "Kayt3allmou", "Learning", "En cours")],
            ["new", L(lang, "Jdad", "New", "Nouveaux")],
            ["due", L(lang, "Due", "Due", "À réviser")],
            ["weak", L(lang, "Da3fin", "Weak", "Faibles")],
          ] as [MasteryFilter, string][]
        ).map(([value, label]) => (
          <FilterChip
            key={value}
            active={masteryFilter === value}
            onClick={() => setMasteryFilter(masteryFilter === value ? "all" : value)}
          >
            {label}
          </FilterChip>
        ))}
      </div>

      <div className="mt-4">
        <VerbList
          verbs={filtered}
          lang={lang}
          progress={progress}
          onOpenVerb={(verb) => setScreen({ kind: "verb", verbId: verb.id, from: { kind: "hub" } })}
        />
      </div>
        </>
      )}
    </div>
  );
}
