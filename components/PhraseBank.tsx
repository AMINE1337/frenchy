"use client";

import { useState } from "react";
import { CATEGORIES, FIXED_EXPRESSIONS, PHRASES, type PhraseFamily } from "../data/content";
import { t } from "../lib/i18n";
import { pick, TENSE_LABELS, type HelpLang, type Tense } from "../lib/types";
import { Badge, btnChip, btnGhost, Card, Fr, Help, ListenButtons } from "./ui";

const TENSES: Tense[] = ["present", "passe", "futur"];

function PhraseCard({ phrase, lang, tense, compare }: { phrase: PhraseFamily; lang: HelpLang; tense: Tense; compare: boolean }) {
  const [revealed, setRevealed] = useState(false);
  return (
    <Card className="!p-4">
      <p className="text-lg font-semibold text-ink">
        <Help lang={lang}>{pick(phrase.meaning, lang)}</Help>
      </p>
      {compare ? (
        <div className="mt-3 space-y-3">
          {TENSES.map((tn) => (
            <div key={tn} className="rounded-2xl bg-cream px-4 py-3">
              <Badge>{TENSE_LABELS[tn]}</Badge>
              {revealed ? (
                <p className="mt-2 text-lg font-semibold"><Fr>{phrase.forms[tn]}</Fr></p>
              ) : (
                <p className="mt-2 text-ink/40" aria-hidden>• • •</p>
              )}
              <div className="mt-2"><ListenButtons text={phrase.forms[tn]} lang={lang} compact /></div>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-3 rounded-2xl bg-cream px-4 py-3">
          <Badge>{TENSE_LABELS[tense]}</Badge>
          {revealed ? (
            <p className="mt-2 text-xl font-semibold"><Fr>{phrase.forms[tense]}</Fr></p>
          ) : (
            <p className="mt-2 text-ink/40" aria-hidden>• • •</p>
          )}
          <div className="mt-2"><ListenButtons text={phrase.forms[tense]} lang={lang} /></div>
        </div>
      )}
      <button type="button" className={`${btnGhost} mt-3`} aria-expanded={revealed} onClick={() => setRevealed(!revealed)}>
        <Help lang={lang}>{revealed ? t("hideText", lang) : t("showText", lang)}</Help>
      </button>
    </Card>
  );
}

export default function PhraseBank({ lang }: { lang: HelpLang }) {
  const [category, setCategory] = useState<string>("all");
  const [tense, setTense] = useState<Tense>("present");
  const [compare, setCompare] = useState(false);
  const shown = PHRASES.filter((p) => category === "all" || p.category === category);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-bold"><Fr>Les phrases</Fr></h2>
        <Badge tone="pine">24 × 3</Badge>
      </div>
      <p className="text-ink/80">
        <Help lang={lang}>
          {pick(
            {
              darija: "سمع أولاً، جاوب من راسك، ومن بعد بيّن النص. زمن واحد فكل مرة، والمقارنة إلا بغيتي.",
              arabizi: "Sme3 awwalan, jawb men rassek, w men be3d beyyen n-nass. Zaman wahed f koll merra, w l-mo9arana ila bghiti.",
              en: "Listen first, answer from your head, then reveal the text. One tense at a time; compare when you want.",
            },
            lang,
          )}
        </Help>
      </p>

      <div className="flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Catégories">
        <button type="button" role="tab" aria-selected={category === "all"} className={`${btnChip} shrink-0 ${category === "all" ? "!border-terra !bg-terra !text-white" : ""}`} onClick={() => setCategory("all")}>
          <Fr>Tout</Fr>
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            role="tab"
            aria-selected={category === c.id}
            className={`${btnChip} shrink-0 ${category === c.id ? "!border-terra !bg-terra !text-white" : ""}`}
            onClick={() => setCategory(c.id)}
          >
            <Help lang={lang}>{pick(c.label, lang)}</Help>
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {TENSES.map((tn) => (
          <button
            key={tn}
            type="button"
            aria-pressed={!compare && tense === tn}
            className={`${btnChip} ${!compare && tense === tn ? "!border-pine !bg-pine !text-white" : ""}`}
            onClick={() => { setTense(tn); setCompare(false); }}
          >
            <Fr>{TENSE_LABELS[tn]}</Fr>
          </button>
        ))}
        <button
          type="button"
          aria-pressed={compare}
          className={`${btnChip} ${compare ? "!border-pine !bg-pine !text-white" : ""}`}
          onClick={() => setCompare(!compare)}
        >
          <Help lang={lang}>{compare ? t("oneTense", lang) : t("compare", lang)}</Help>
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {shown.map((p) => (
          <PhraseCard key={p.id} phrase={p} lang={lang} tense={tense} compare={compare} />
        ))}
      </div>

      <Card>
        <h3 className="font-display text-lg font-bold"><Fr>Expressions toutes prêtes</Fr></h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {FIXED_EXPRESSIONS.map((e) => (
            <span key={e} className="inline-flex items-center gap-2 rounded-full bg-cream px-3 py-2">
              <Fr className="font-semibold">{e}</Fr>
              <ListenButtons text={e} lang={lang} compact />
            </span>
          ))}
        </div>
        <p className="mt-3 text-ink/75"><Fr>On se retrouve à six heures ? — Ça me va.</Fr></p>
      </Card>
    </div>
  );
}
