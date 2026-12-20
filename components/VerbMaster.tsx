"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { HelpLang, Tense } from "../lib/types";
import { checkTyped, normalizeFr, sample, shuffle } from "../lib/evaluate";
import { pick as L, t } from "../lib/i18n";
import { ChunkyButton, GhostButton, ProgressBar, Stars } from "./ui";
import { SessionResult } from "./PhraseBank";
import {
  PERSONS,
  conjugate,
  conversationPrompts,
  familyById,
  irregularParts,
  isIrregular,
  masterVerbs,
  sentenceFor,
  trioSentences,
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
  progress: Record<string, VerbProgress>;
  mistakes?: { prompt: string; correct: string }[];
  onVerbResult: (verbId: string, correct: boolean) => void;
  onFinish: (r: { pct: number; xp: number }) => void;
  onExit: () => void;
  onMistake?: (m: { prompt: string; yourAnswer: string; correct: string }) => void;
}

/* ---------------- helpers ---------------- */

const MASTERED_BOX = 3;

function meaning(verb: MasterVerb, lang: HelpLang): string {
  return L(lang, verb.darija, verb.english, verb.francais);
}

function tenseLabel(lang: HelpLang, tense: Tense): string {
  switch (tense) {
    case "present":
      return L(lang, "Présent (daba)", "Present (now)", "Présent — aujourd'hui");
    case "passeCompose":
      return L(lang, "Passé composé (lbar7)", "Passé composé (yesterday)", "Passé composé — hier");
    case "futurSimple":
      return L(lang, "Futur simple (ghadda)", "Future simple (tomorrow)", "Futur simple — demain");
    case "imparfait":
      return L(lang, "Imparfait (kent kan…)", "Imparfait (I used to…)", "Imparfait — avant, souvent");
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
function HighlightedForm({ verb, tense, form }: { verb: MasterVerb; tense: Tense; form: string }) {
  const parts = irregularParts(verb);
  const hl = "bg-bubble rounded px-1 font-black text-grape";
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
        className="text-2xl font-black text-ink/70 min-w-[44px] min-h-[44px] shrink-0"
      >
        ←
      </button>
      <h2 className="text-xl sm:text-2xl font-black break-words min-w-0">{title}</h2>
    </div>
  );
}

function TrioCards({ verb, personIndex, lang, big = false }: { verb: MasterVerb; personIndex: number; lang: HelpLang; big?: boolean }) {
  const trio = trioSentences(verb, personIndex);
  const markers: Record<string, string> = {
    Hier: L(lang, "Hier (lbar7)", "Hier (yesterday)", "Hier"),
    "Aujourd'hui": L(lang, "Aujourd'hui (lyoum)", "Aujourd'hui (today)", "Aujourd'hui"),
    Demain: L(lang, "Demain (ghadda)", "Demain (tomorrow)", "Demain"),
  };
  const colors = ["#F4842C", "#2FBF71", "#4361EE"];
  return (
    <div className="space-y-2">
      {trio.map((row, i) => (
        <div key={row.tense} className="flex items-start gap-2 sm:gap-3 bg-paper border-2 border-ink/10 rounded-2xl px-3 sm:px-4 py-3">
          <span
            className="shrink-0 text-white text-xs sm:text-sm font-extrabold rounded-full px-2.5 py-1 mt-0.5"
            style={{ backgroundColor: colors[i] }}
          >
            {markers[row.marker]}
          </span>
          <p className={`font-extrabold break-words min-w-0 ${big ? "text-lg sm:text-xl" : "text-base"}`}>{row.sentence}</p>
        </div>
      ))}
      <span className="sr-only">{tenseLabel(lang, "present")}</span>
    </div>
  );
}

function TenseTable({ verb, tense, lang }: { verb: MasterVerb; tense: Tense; lang: HelpLang }) {
  const forms = conjugate(verb, tense);
  return (
    <div className="bg-paper border-2 border-ink/10 rounded-3xl p-3 sm:p-4 min-w-0">
      <h4 className="font-black text-base sm:text-lg mb-2 break-words">{tenseLabel(lang, tense)}</h4>
      <ul className="space-y-1">
        {PERSONS.map((person, i) => {
          const focus = i === 0 || i === 1 || i === 3; // je / tu / nous
          return (
            <li
              key={person}
              className={`flex flex-wrap gap-x-2 rounded-xl px-2 py-1 ${focus ? "bg-bubble font-extrabold" : "font-semibold text-ink/80"}`}
            >
              <span className="text-ink/60 min-w-[64px]">{person}</span>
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
  progress,
  onBack,
  onOpenFamily,
  onFlashVerb,
}: {
  verb: MasterVerb;
  lang: HelpLang;
  progress?: VerbProgress;
  onBack: () => void;
  onOpenFamily: (id: VerbFamilyId) => void;
  onFlashVerb: (verb: MasterVerb) => void;
}) {
  const family = familyById[verb.family];
  const parts = irregularParts(verb);
  return (
    <div className="anim-slide-up">
      <BackBar title={verb.infinitive} onBack={onBack} lang={lang} />

      <div className="bg-paper border-2 border-ink/10 rounded-4xl shadow-card p-4 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-3xl sm:text-4xl font-black break-words">{verb.infinitive}</span>
          {isIrregular(verb) && (
            <span className="bg-bubble rounded-full px-3 py-1 font-extrabold text-sm">
              ⭐ {L(lang, "irrégulier", "irregular", "irrégulier")}
            </span>
          )}
          {progress?.seen ? (
            <span className="bg-bubble rounded-full px-3 py-1 font-extrabold text-sm">
              {L(lang, "Boîte", "Box", "Boîte")} {progress.box} <Stars n={Math.min(3, progress.box)} size="text-sm" />
            </span>
          ) : null}
        </div>

        <div className="mt-4 space-y-1.5 font-semibold break-words">
          <p>🇲🇦 <span className="text-ink/60 font-bold">Darija :</span> {verb.darija}</p>
          <p>🇬🇧 <span className="text-ink/60 font-bold">English :</span> {verb.english}</p>
          <p>🇫🇷 <span className="text-ink/60 font-bold">Français facile :</span> {verb.francais}</p>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onOpenFamily(verb.family)}
            className="btn-chunky min-h-[44px] rounded-full px-4 py-2 font-extrabold text-white break-words"
            style={{ backgroundColor: family.color }}
          >
            {family.emoji} {family.titleFr} →
          </button>
          <span className="bg-bubble rounded-full px-4 py-2 font-extrabold min-h-[44px] inline-flex items-center">
            {L(lang, "Passé composé b", "Passé composé with", "Passé composé avec")} {verb.auxiliary} +{" "}
            <span className={parts.participle ? "bg-paper rounded px-1 font-black text-grape ml-1" : "ml-1"}>{verb.participle}</span>
          </span>
          {verb.futurStem && (
            <span className="bg-bubble rounded-full px-4 py-2 font-extrabold min-h-[44px] inline-flex items-center">
              {L(lang, "Futur :", "Future stem:", "Futur :")}{" "}
              <span className="bg-paper rounded px-1 font-black text-grape ml-1">{verb.futurStem}-</span>
              <span className="ml-1">+ ai/as/a…</span>
            </span>
          )}
        </div>

        {(parts.present || parts.participle || parts.futurStem) && (
          <p className="mt-3 text-sm font-semibold text-ink/70 break-words">
            🟪 {L(
              lang,
              "Lajza2 b loun grape khasshom yt7afdou: présent / participe / racine futur irréguliers.",
              "The purple parts must be memorised: irregular present / participle / future stem.",
              "Les parties en violet sont à apprendre par cœur : présent / participe / début du futur irréguliers.",
            )}
          </p>
        )}
      </div>

      <h3 className="text-lg font-black mt-6 mb-2">
        🕐 {L(lang, "Lbar7 / Lyoum / Ghadda (je)", "Yesterday / Today / Tomorrow (je)", "Hier / Aujourd'hui / Demain (je)")}
      </h3>
      <TrioCards verb={verb} personIndex={0} lang={lang} big />

      <div className="grid sm:grid-cols-2 gap-3 mt-4">
        <div className="rounded-3xl ring-2 ring-sun bg-cream/60 p-2">
          <p className="font-black px-2 py-1">👉 tu</p>
          <TrioCards verb={verb} personIndex={1} lang={lang} />
        </div>
        <div className="rounded-3xl ring-2 ring-sun bg-cream/60 p-2">
          <p className="font-black px-2 py-1">👉 nous</p>
          <TrioCards verb={verb} personIndex={3} lang={lang} />
        </div>
      </div>

      <h3 className="text-lg font-black mt-6 mb-2">
        📋 {L(lang, "Tableaux kamlin (3 temps + imparfait bonus)", "Full tables (3 tenses + bonus imparfait)", "Tableaux complets (3 temps + imparfait bonus)")}
      </h3>
      <div className="grid sm:grid-cols-2 gap-3">
        <TenseTable verb={verb} tense="present" lang={lang} />
        <TenseTable verb={verb} tense="passeCompose" lang={lang} />
        <TenseTable verb={verb} tense="futurSimple" lang={lang} />
        <TenseTable verb={verb} tense="imparfait" lang={lang} />
      </div>

      <ChunkyButton className="mt-6 w-full" color={family.color} onClick={() => onFlashVerb(verb)}>
        🃏 {L(lang, "Tdarrab 3la had lverbe (Flash)", "Practise this verb (Flash)", "S'entraîner sur ce verbe (Flash)")}
      </ChunkyButton>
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

      <div className="bg-paper border-2 border-ink/10 rounded-4xl shadow-card p-4 sm:p-6 space-y-4">
        <div>
          <h3 className="font-black text-lg">🧩 {L(lang, "L9a3ida", "The pattern", "La règle")}</h3>
          <p className="font-semibold text-ink/85 mt-1 break-words">
            {L(lang, family.patternDarija, family.patternEnglish, family.patternFrancais)}
          </p>
        </div>
        <div className="bg-bubble rounded-3xl px-4 py-3">
          <h3 className="font-black">💡 {L(lang, "Trick bach ma tnsach", "Memory trick", "Astuce pour ne pas oublier")}</h3>
          <p className="font-semibold mt-1 break-words">{L(lang, family.trickDarija, family.trickEnglish, family.trickFrancais)}</p>
        </div>

        <div>
          <h3 className="font-black text-lg mb-2">
            📋 {L(lang, "Mital", "Example", "Exemple")} : {example.infinitive}
          </h3>
          <div className="overflow-x-auto rounded-2xl border-2 border-ink/10">
            <table className="w-full text-left font-semibold min-w-[320px]">
              <thead>
                <tr className="bg-bubble">
                  <th className="px-3 py-2"></th>
                  <th className="px-3 py-2">{tenseLabel(lang, "present")}</th>
                  <th className="px-3 py-2">{tenseLabel(lang, "passeCompose")}</th>
                  <th className="px-3 py-2">{tenseLabel(lang, "futurSimple")}</th>
                </tr>
              </thead>
              <tbody>
                {family.pattern.map((row) => (
                  <tr key={row.person} className="border-t border-ink/10">
                    <td className="px-3 py-2 text-ink/60 font-bold">{row.person}</td>
                    <td className="px-3 py-2 break-words">{row.present}</td>
                    <td className="px-3 py-2 break-words">{row.passeCompose}</td>
                    <td className="px-3 py-2 break-words">{row.futurSimple}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <ChunkyButton className="w-full" color={family.color} onClick={() => onFlashFamily(familyId)}>
          🃏 {L(lang, "Flash dyal had famille", "Flash this family", "Flash de cette famille")} ({Math.min(12, verbs.length)})
        </ChunkyButton>
      </div>

      <h3 className="text-lg font-black mt-6 mb-2">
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
      <p className="bg-paper border-2 border-ink/10 rounded-3xl px-4 py-6 text-center font-bold text-ink/70">
        {L(lang, "Ma l9ina walo b had lfiltres. Jarrab kelma khra!", "No verbs match these filters. Try another word!", "Aucun verbe avec ces filtres. Essaie un autre mot !")}
      </p>
    );
  }
  return (
    <ul className="space-y-2">
      {verbs.map((verb) => {
        const p = progress[verb.id];
        const family = familyById[verb.family];
        return (
          <li key={verb.id}>
            <button
              type="button"
              onClick={() => onOpenVerb(verb)}
              className="w-full min-h-[56px] text-left bg-paper border-2 border-ink/10 rounded-2xl px-3 sm:px-4 py-3 flex items-center gap-3 hover:border-ink/25 transition"
            >
              <span aria-hidden className="text-xl shrink-0">{family.emoji}</span>
              <span className="flex-1 min-w-0">
                <span className="block font-extrabold break-words">
                  {verb.infinitive}
                  {isIrregular(verb) ? " ⭐" : ""}
                </span>
                <span className="block text-sm font-semibold text-ink/65 break-words">{meaning(verb, lang)}</span>
              </span>
              <span className="flex flex-col items-end gap-1 shrink-0">
                <span className={`text-xs font-extrabold rounded-full px-2 py-0.5 ${verb.auxiliary === "être" ? "bg-bad" : "bg-good"}`}>
                  {verb.auxiliary}
                </span>
                {isDue(p, now) ? (
                  <span className="text-xs font-extrabold">⏰ {L(lang, "due", "due", "à réviser")}</span>
                ) : isMastered(p) ? (
                  <span className="text-xs font-extrabold">✅ {L(lang, "t7afdat", "mastered", "appris")}</span>
                ) : p?.seen ? (
                  <span className="text-xs font-bold text-ink/60">
                    {L(lang, "boîte", "box", "boîte")} {p.box}
                  </span>
                ) : null}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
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
    if (idx + 1 >= total) setDone(true);
    else setIdx(idx + 1);
  };

  return (
    <div className="anim-slide-up">
      <div className="flex items-center gap-3 mb-4">
        <button type="button" onClick={onBack} aria-label={L(lang, "Khrej", "Exit", "Quitter")} className="text-2xl font-black text-ink/70 min-w-[44px] min-h-[44px] shrink-0">✕</button>
        <div className="flex-1 min-w-0"><ProgressBar value={idx / total} color={family.color} /></div>
        <span className="font-extrabold text-ink/70 shrink-0">{idx + 1}/{total}</span>
      </div>
      <p className="font-extrabold text-ink/60 uppercase tracking-wide text-sm break-words">{title}</p>

      <div className="mt-3 rounded-4xl shadow-card p-5 sm:p-7 text-white text-center" style={{ backgroundColor: family.color }}>
        <div className="text-sm font-extrabold uppercase tracking-widest opacity-85">
          {family.emoji} {family.titleFr} · {verb.auxiliary}
        </div>
        <div className="text-3xl sm:text-5xl font-black mt-2 break-words">{verb.infinitive}</div>
        <div className="mt-2 font-bold text-lg break-words">{meaning(verb, lang)}</div>
      </div>

      {!revealed ? (
        <div className="mt-5 bg-paper border-2 border-ink/10 rounded-3xl p-4 sm:p-5">
          <p className="font-extrabold break-words">
            🧠 {L(
              lang,
              "Fakkar f 3 jomal b « je »: Hier… / Aujourd'hui… / Demain…",
              "Recall the 3 'je' sentences: Hier… / Aujourd'hui… / Demain…",
              "Rappelle-toi les 3 phrases avec « je » : Hier… / Aujourd'hui… / Demain…",
            )}
          </p>
          <ul className="mt-3 space-y-1.5 font-bold text-ink/70">
            <li>🟠 Hier, je …</li>
            <li>🟢 Aujourd&apos;hui, je …</li>
            <li>🔵 Demain, je …</li>
          </ul>
          <ChunkyButton className="mt-5 w-full" color={family.color} onClick={() => setRevealed(true)}>
            👀 {L(lang, "Werini ljawab", "Show the answer", "Voir la réponse")}
          </ChunkyButton>
        </div>
      ) : (
        <div className="mt-5 anim-pop">
          <TrioCards verb={verb} personIndex={0} lang={lang} big />
          <p className="mt-3 bg-bubble rounded-2xl px-4 py-3 font-bold break-words">
            👉 tu : {sentenceFor(verb, "present", 1)} · nous : {sentenceFor(verb, "present", 3)}
          </p>
          <div className="grid grid-cols-2 gap-3 mt-5">
            <ChunkyButton color="#FF6B6B" onClick={() => answer(false)}>{t(lang, "reviewAgain")}</ChunkyButton>
            <ChunkyButton color="#2FBF71" onClick={() => answer(true)}>
              {L(lang, "Kan3refha ✓", "I know it ✓", "Je sais ✓")}
            </ChunkyButton>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- transformer ---------------- */

interface TransformItem {
  verb: MasterVerb;
  target: "passeCompose" | "futurSimple";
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
    const verbs = sample(masterVerbs, 10);
    const targets = shuffle([
      ...Array(5).fill("passeCompose"),
      ...Array(5).fill("futurSimple"),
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
  const marker = target === "passeCompose" ? "Hier" : "Demain";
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
        <button type="button" onClick={onBack} aria-label={L(lang, "Khrej", "Exit", "Quitter")} className="text-2xl font-black text-ink/70 min-w-[44px] min-h-[44px] shrink-0">✕</button>
        <div className="flex-1 min-w-0"><ProgressBar value={idx / total} color="#F4842C" /></div>
        <span className="font-extrabold text-ink/70 shrink-0">{idx + 1}/{total}</span>
      </div>

      <p className="font-extrabold text-ink/60 uppercase tracking-wide text-sm">
        🔄 Transformer · {verb.infinitive} ({meaning(verb, lang)})
      </p>
      <div className="mt-3 bg-paper border-2 border-ink/10 rounded-3xl p-4 sm:p-5">
        <p className="text-lg sm:text-2xl font-black break-words">🟢 {presentSentence}</p>
        <p className="mt-3 font-extrabold break-words">
          {target === "passeCompose" ? "🟠" : "🔵"} {marker}, je … ?{" "}
          <span className="text-ink/65 font-bold">
            ({tenseLabel(lang, target)})
          </span>
        </p>
        <p className="mt-1 text-sm font-semibold text-ink/65 break-words">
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
          placeholder={target === "passeCompose" ? "j'ai … / je suis …" : "je …ai"}
          autoCapitalize="none"
          autoCorrect="off"
          disabled={!!feedback}
          className="mt-4 w-full rounded-2xl border-[3px] border-ink/15 bg-cream/50 px-4 py-3.5 text-base font-extrabold outline-none focus:border-sky2 disabled:opacity-70"
        />
        {!feedback ? (
          <ChunkyButton className="mt-4 w-full" color="#F4842C" disabled={!input.trim()} onClick={check}>
            {t(lang, "check")}
          </ChunkyButton>
        ) : (
          <div className={`mt-4 rounded-2xl px-4 py-3 ${feedback.ok ? "bg-good" : "bg-bad"}`} role="status">
            <p className="font-black text-lg">{feedback.ok ? t(lang, "correct") : t(lang, "wrong")}</p>
            <p className="font-extrabold break-words mt-1">
              {t(lang, "correctAnswer")} : {feedback.model}
            </p>
            <ChunkyButton className="mt-3 w-full" color={feedback.ok ? "#2FBF71" : "#FF6B6B"} onClick={next}>
              {t(lang, "continue")} →
            </ChunkyButton>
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
        <button type="button" onClick={onBack} aria-label={L(lang, "Khrej", "Exit", "Quitter")} className="text-2xl font-black text-ink/70 min-w-[44px] min-h-[44px] shrink-0">✕</button>
        <div className="flex-1 min-w-0"><ProgressBar value={idx / total} color="#F15BB5" /></div>
        <span className="font-extrabold text-ink/70 shrink-0">{idx + 1}/{total}</span>
      </div>

      <div className="bg-paper border-2 border-ink/10 rounded-4xl shadow-card p-4 sm:p-6">
        <span className="inline-block bg-bubble rounded-full px-3 py-1 text-sm font-extrabold">
          🎯 {tenseLabel(lang, prompt.targetTense)}
        </span>
        <h3 className="text-2xl sm:text-3xl font-black mt-3 break-words">💬 {prompt.questionFr}</h3>
        <p className="mt-1 font-semibold text-ink/70 break-words">
          {L(lang, prompt.darija, prompt.english, prompt.francais)}
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {prompt.verbIds.map((id) => {
            const verb = verbById[id];
            if (!verb) return null;
            return (
              <span key={id} className="bg-bubble rounded-full px-3 py-1.5 font-extrabold text-sm break-words">
                {verb.infinitive}
                {showHint ? ` → ${withSubject(0, conjugate(verb, prompt.targetTense)[0])}` : ""}
              </span>
            );
          })}
          {!showHint && (
            <button
              type="button"
              onClick={() => setShowHint(true)}
              className="btn-chunky min-h-[44px] bg-paper border-2 border-ink/15 rounded-full px-3 py-1.5 font-extrabold text-sm"
            >
              💡 {L(lang, "Werini les formes", "Show me the forms", "Voir les formes")}
            </button>
          )}
        </div>
        <p className="mt-2 text-sm font-semibold text-ink/65 break-words">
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
          className="mt-4 w-full rounded-2xl border-[3px] border-ink/15 bg-cream/50 px-4 py-3.5 text-base font-bold outline-none focus:border-sky2 disabled:opacity-70 resize-y"
        />

        {!check ? (
          <ChunkyButton className="mt-4 w-full" color="#F15BB5" disabled={!text.trim()} onClick={doCheck}>
            {t(lang, "check")}
          </ChunkyButton>
        ) : (
          <div className="mt-4 anim-pop" role="status">
            <div className={`rounded-2xl px-4 py-3 ${check.score >= 0.6 ? "bg-good" : "bg-bad"}`}>
              <p className="font-black text-lg">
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
            <div className="mt-3 bg-bubble rounded-2xl px-4 py-3">
              <p className="text-sm font-extrabold text-ink/65 uppercase tracking-wide">
                {L(lang, "Mital dyal jawb", "Model answer", "Exemple de réponse")}
              </p>
              <p className="font-extrabold text-lg break-words mt-0.5">{prompt.modelAnswer}</p>
            </div>
            <ChunkyButton className="mt-4 w-full" color="#F15BB5" onClick={next}>
              {t(lang, "continue")} →
            </ChunkyButton>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------------- speed challenge 60s ---------------- */

interface SpeedItem {
  verb: MasterVerb;
  tense: "present" | "passeCompose" | "futurSimple";
}

function randomSpeedItem(exclude?: SpeedItem): SpeedItem {
  const tenses: SpeedItem["tense"][] = ["present", "passeCompose", "futurSimple"];
  let item: SpeedItem;
  do {
    item = {
      verb: masterVerbs[Math.floor(Math.random() * masterVerbs.length)],
      tense: tenses[Math.floor(Math.random() * tenses.length)],
    };
  } while (exclude && item.verb.id === exclude.verb.id && item.tense === exclude.tense);
  return item;
}

function SpeedSession({
  lang,
  best,
  onBest,
  onMistake,
  onFinishMode,
  onBack,
}: {
  lang: HelpLang;
  best: number;
  onBest: (score: number) => void;
  onMistake?: VerbMasterProps["onMistake"];
  onFinishMode: (r: { pct: number; xp: number }) => void;
  onBack: () => void;
}) {
  const [phase, setPhase] = useState<"idle" | "running" | "done">("idle");
  const [timeLeft, setTimeLeft] = useState(60);
  const [item, setItem] = useState<SpeedItem>(() => randomSpeedItem());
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
    setItem(randomSpeedItem());
    setTimeLeft(60);
    endRef.current = Date.now() + 60_000;
    setPhase("running");
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const submit = () => {
    if (phase !== "running" || !input.trim()) return;
    const form = conjugate(item.verb, item.tense)[0];
    const expected = withSubject(0, form);
    const ok = [form, expected].some((c) => checkTyped(input, c).correct);
    setAttempts((a) => a + 1);
    if (ok) {
      setCorrect((c) => c + 1);
      setStreak((s) => s + 1);
    } else {
      setStreak(0);
      onMistake?.({
        prompt: `${item.verb.infinitive} — je + ${item.tense}`,
        yourAnswer: input,
        correct: expected,
      });
    }
    setLast({ ok, expected, infinitive: item.verb.infinitive });
    setItem(randomSpeedItem(item));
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
        <div className="bg-paper border-2 border-ink/10 rounded-4xl shadow-card p-5 sm:p-7 text-center">
          <div className="text-7xl anim-bounce-soft" aria-hidden>⚡</div>
          <p className="mt-4 font-bold text-lg break-words">
            {L(
              lang,
              "60 taniya! Ghadi tchouf verbe w temps, kteb lforme dyal « je » b sor3a. Mital: manger + passé composé → j'ai mangé.",
              "60 seconds! You'll see a verb and a tense — type the 'je' form fast. Example: manger + passé composé → j'ai mangé.",
              "60 secondes ! Tu verras un verbe et un temps : écris vite la forme avec « je ». Exemple : manger + passé composé → j'ai mangé.",
            )}
          </p>
          {best > 0 && (
            <p className="mt-3 inline-block bg-bubble rounded-full px-4 py-1.5 font-extrabold">
              🏅 {L(lang, "A7sen score", "Best score", "Meilleur score")} : {best}
            </p>
          )}
          <ChunkyButton className="mt-6 w-full" color="#FFC93C" onClick={start}>
            🚀 {t(lang, "start")}
          </ChunkyButton>
        </div>
      ) : (
        <div>
          <div className="flex items-center gap-3 mb-4">
            <span className={`text-2xl font-black shrink-0 ${timeLeft <= 10 ? "text-bad" : ""}`}>⏱️ {timeLeft}s</span>
            <div className="flex-1 min-w-0"><ProgressBar value={timeLeft / 60} color={timeLeft <= 10 ? "#FF6B6B" : "#FFC93C"} /></div>
            <span className="font-extrabold shrink-0">✅ {correct}</span>
            {streak >= 3 && <span className="font-extrabold shrink-0">🔥 {streak}</span>}
          </div>

          <div className="bg-paper border-2 border-ink/10 rounded-4xl shadow-card p-5 sm:p-7 text-center">
            <p className="font-extrabold text-ink/60 uppercase tracking-wide text-sm break-words">
              je + {tenseLabel(lang, item.tense)}
            </p>
            <p className="text-3xl sm:text-5xl font-black mt-2 break-words">{item.verb.infinitive}</p>
            <p className="mt-1 font-bold text-ink/65 break-words">{meaning(item.verb, lang)}</p>

            <label className="sr-only" htmlFor="speed-input">je + {item.verb.infinitive}</label>
            <input
              id="speed-input"
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") submit();
              }}
              placeholder="je … / j'…"
              autoCapitalize="none"
              autoCorrect="off"
              className="mt-5 w-full rounded-2xl border-[3px] border-ink/15 bg-cream/50 px-4 py-3.5 text-base font-extrabold text-center outline-none focus:border-sky2"
            />
            <ChunkyButton className="mt-4 w-full" color="#FFC93C" disabled={!input.trim()} onClick={submit}>
              OK →
            </ChunkyButton>

            {last && (
              <p className={`mt-4 rounded-2xl px-4 py-2.5 font-extrabold break-words ${last.ok ? "bg-good" : "bg-bad"}`} role="status">
                {last.ok ? "✅" : "❌"} {last.infinitive} → {last.expected}
              </p>
            )}
          </div>
        </div>
      )}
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
      className={`btn-chunky min-h-[44px] rounded-full px-3.5 py-2 font-extrabold text-sm break-words ${
        active ? "bg-ink text-cream" : "bg-paper text-ink border-2 border-ink/15"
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
  | { kind: "speed"; sessionKey: number };

export function VerbMaster({ lang, progress, mistakes, onVerbResult, onFinish, onExit, onMistake }: VerbMasterProps) {
  const [screen, setScreen] = useState<Screen>({ kind: "hub" });
  const [search, setSearch] = useState("");
  const [familyFilter, setFamilyFilter] = useState<VerbFamilyId | "all">("all");
  const [auxFilter, setAuxFilter] = useState<AuxFilter>("all");
  const [masteryFilter, setMasteryFilter] = useState<MasteryFilter>("all");
  const [bestSpeed, setBestSpeed] = useState(0);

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
          progress={progress[verb.id]}
          onBack={() => setScreen(screen.from)}
          onOpenFamily={(familyId) => setScreen({ kind: "family", familyId })}
          onFlashVerb={(v) =>
            startFlash([v.id], `🃏 ${v.infinitive}`, "fixed")
          }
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
          <BackBar title={`💪 ${L(lang, "Verbes faibles", "Weak verbs", "Verbes faibles")}`} onBack={backToHub} lang={lang} />
          <div className="bg-paper border-2 border-ink/10 rounded-4xl shadow-card p-6 text-center">
            <div className="text-7xl" aria-hidden>🌟</div>
            <p className="mt-4 font-bold text-lg break-words">
              {L(
                lang,
                "Ma kayn hta verbe da3if daba — bravo! Tdarrab b Flash bach tktachef verbes jdad.",
                "No weak verbs right now — bravo! Practise with Flash to discover new verbs.",
                "Aucun verbe faible pour le moment — bravo ! Entraîne-toi avec Flash pour découvrir de nouveaux verbes.",
              )}
            </p>
            <ChunkyButton
              className="mt-6 w-full"
              onClick={() => startFlash(buildSmartQueue(progress), `🃏 Flash 3 temps`, "smart")}
            >
              🃏 Flash 3 temps
            </ChunkyButton>
            <GhostButton className="mt-3 w-full" onClick={backToHub}>
              ← {L(lang, "Rje3", "Back", "Retour")}
            </GhostButton>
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
  if (screen.kind === "speed") {
    return (
      <SpeedSession
        key={screen.sessionKey}
        lang={lang}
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

  const modes: { emoji: string; title: string; desc: string; color: string; action: () => void }[] = [
    {
      emoji: "🃏",
      title: "Flash 3 temps",
      desc: L(lang, "12 verbes: due w da3fin lwel", "12 verbs: due & weak first", "12 verbes : à réviser d'abord"),
      color: "#2FBF71",
      action: () => startFlash(buildSmartQueue(progress), "🃏 Flash 3 temps", "smart"),
    },
    {
      emoji: "🔄",
      title: "Transformer",
      desc: L(lang, "Présent → passé wla futur, kteb!", "Present → past or future, type it!", "Présent → passé ou futur, écris !"),
      color: "#F4842C",
      action: () => setScreen({ kind: "transform", sessionKey: Date.now() }),
    },
    {
      emoji: "💬",
      title: "Conversation",
      desc: L(lang, "Jawb 3la as2ila bhal l7ayat", "Answer real-life questions", "Réponds à des questions de la vraie vie"),
      color: "#F15BB5",
      action: () => setScreen({ kind: "conversation", sessionKey: Date.now() }),
    },
    {
      emoji: "⚡",
      title: L(lang, "Défi vitesse 60s", "Speed challenge 60s", "Défi vitesse 60 s"),
      desc: L(lang, "Ch7al men verbe f 60 taniya?", "How many verbs in 60 seconds?", "Combien de verbes en 60 secondes ?"),
      color: "#E0A800",
      action: () => setScreen({ kind: "speed", sessionKey: Date.now() }),
    },
    {
      emoji: "💪",
      title: L(lang, "Verbes faibles", "Weak verbs", "Verbes faibles"),
      desc:
        weakIds.length > 0
          ? L(lang, `${weakIds.length} verbes khasshom khdma`, `${weakIds.length} verbs need work`, `${weakIds.length} verbes à travailler`)
          : L(lang, "Walo da3if daba 🌟", "Nothing weak right now 🌟", "Rien de faible pour le moment 🌟"),
      color: "#E63946",
      action: () =>
        startFlash(
          weakIds.slice(0, 12),
          `💪 ${L(lang, "Verbes faibles", "Weak verbs", "Verbes faibles")}`,
          "weak",
        ),
    },
    {
      emoji: "🧩",
      title: L(lang, "Apprendre par famille", "Learn by family", "Apprendre par famille"),
      desc: L(lang, "8 familles, 8 tricks 💡", "8 families, 8 memory tricks 💡", "8 familles, 8 astuces 💡"),
      color: "#4361EE",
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
          className="text-2xl font-black text-ink/70 min-w-[44px] min-h-[44px] shrink-0"
        >
          ✕
        </button>
        <div className="min-w-0">
          <h2 className="text-2xl sm:text-3xl font-black break-words">🕐 Les verbes en 3 temps</h2>
          <p className="font-semibold text-ink/70 break-words">
            {L(
              lang,
              "Hier / Aujourd'hui / Demain — t3allem les verbes b 3 jomal!",
              "Hier / Aujourd'hui / Demain — learn verbs as 3 sentences!",
              "Hier / Aujourd'hui / Demain — apprends les verbes en 3 phrases !",
            )}
          </p>
        </div>
      </div>

      <div className="bg-paper border-2 border-ink/10 rounded-4xl shadow-card p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xl sm:text-2xl font-black">
            🏆 {masteredCount}/{total}{" "}
            <span className="text-base font-extrabold text-ink/70">
              {L(lang, "verbes t7afdou", "verbs mastered", "verbes appris")}
            </span>
          </span>
          <span className="bg-bubble rounded-full px-3 py-1 font-extrabold text-sm">
            {Math.round((masteredCount / total) * 100)}%
          </span>
          {dueCount > 0 && (
            <span className="bg-bad rounded-full px-3 py-1 font-extrabold text-sm">
              ⏰ {dueCount} {L(lang, "due l moraja3a", "due for review", "à réviser")}
            </span>
          )}
          {weakIds.length > 0 && (
            <span className="bg-bubble rounded-full px-3 py-1 font-extrabold text-sm">
              💪 {weakIds.length} {L(lang, "da3fin", "weak", "faibles")}
            </span>
          )}
        </div>
        <div className="mt-3">
          <ProgressBar value={masteredCount / total} color="#2FBF71" height={16} />
        </div>
        <p className="mt-2 text-sm font-semibold text-ink/65 break-words">
          {L(
            lang,
            `« T7afdat » = boîte ${MASTERED_BOX}+. Jawb s7i7 kaytala3 lboîte, lghalat kaynazzalha.`,
            `“Mastered” = box ${MASTERED_BOX}+. Correct answers move a verb up, mistakes move it down.`,
            `« Appris » = boîte ${MASTERED_BOX}+. Une bonne réponse fait monter le verbe, une erreur le fait descendre.`,
          )}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:gap-3 mt-4">
        {modes.map((mode) => (
          <button
            key={mode.title}
            type="button"
            onClick={mode.action}
            className="btn-chunky min-h-[96px] rounded-3xl p-3 sm:p-4 text-left text-white"
            style={{ backgroundColor: mode.color }}
          >
            <span className="text-2xl sm:text-3xl block" aria-hidden>{mode.emoji}</span>
            <span className="font-black text-base sm:text-lg block mt-1 break-words leading-tight">{mode.title}</span>
            <span className="font-semibold text-xs sm:text-sm block mt-0.5 break-words opacity-90 leading-snug">{mode.desc}</span>
          </button>
        ))}
      </div>

      <h3 id="verb-families" className="text-lg font-black mt-7 mb-2 scroll-mt-4">
        🧩 {L(lang, "Les familles", "The families", "Les familles")}
      </h3>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
        {verbFamilies.map((family) => {
          const verbs = verbsInFamily(family.id);
          const done = verbs.filter((v) => isMastered(progress[v.id])).length;
          return (
            <button
              key={family.id}
              type="button"
              onClick={() => setScreen({ kind: "family", familyId: family.id })}
              className="btn-chunky min-h-[88px] bg-paper border-2 border-ink/10 rounded-3xl p-3 text-left"
              style={{ borderTop: `6px solid ${family.color}` }}
            >
              <span className="text-2xl block" aria-hidden>{family.emoji}</span>
              <span className="font-black block mt-1 break-words leading-tight">{family.titleFr}</span>
              <span className="text-sm font-bold text-ink/65 block mt-0.5">
                {done}/{verbs.length} ✅
              </span>
            </button>
          );
        })}
      </div>

      <h3 className="text-lg font-black mt-7 mb-2">
        📚 {L(lang, "Kol les verbes", "All the verbs", "Tous les verbes")} ({filtered.length}/{total})
      </h3>
      <label className="sr-only" htmlFor="verb-search">{t(lang, "searchWords")}</label>
      <input
        id="verb-search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder={`🔎 ${L(lang, "9alleb 3la verbe… (manger, kla, eat)", "Search a verb… (manger, eat)", "Chercher un verbe… (manger)")}`}
        autoCapitalize="none"
        autoCorrect="off"
        className="w-full rounded-2xl border-[3px] border-ink/15 bg-paper px-4 py-3.5 text-base font-bold outline-none focus:border-sky2"
      />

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
            {family.emoji} {family.titleFr}
          </FilterChip>
        ))}
      </div>
      <div className="flex flex-wrap gap-2 mt-2" role="group" aria-label={L(lang, "Auxiliaire w taqaddom", "Auxiliary and progress", "Auxiliaire et progrès")}>
        <FilterChip active={auxFilter === "avoir"} onClick={() => setAuxFilter(auxFilter === "avoir" ? "all" : "avoir")}>
          avoir
        </FilterChip>
        <FilterChip active={auxFilter === "être"} onClick={() => setAuxFilter(auxFilter === "être" ? "all" : "être")}>
          être 🏠
        </FilterChip>
        {(
          [
            ["mastered", L(lang, "✅ T7afdou", "✅ Mastered", "✅ Appris")],
            ["learning", L(lang, "🌱 Kayt3allmou", "🌱 Learning", "🌱 En cours")],
            ["new", L(lang, "✨ Jdad", "✨ New", "✨ Nouveaux")],
            ["due", L(lang, "⏰ Due", "⏰ Due", "⏰ À réviser")],
            ["weak", L(lang, "💪 Da3fin", "💪 Weak", "💪 Faibles")],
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
    </div>
  );
}
