"use client";

import { useState } from "react";
import { ORAL_CARDS, PROGRAMME, PRONOUN_ROWS } from "../data/content";
import { matchesSentence } from "../lib/evaluate";
import { t } from "../lib/i18n";
import type { Progress as ProgressData, SavedPhrase } from "../lib/storage";
import { pick, TENSE_LABELS, type HelpLang, type Tense } from "../lib/types";
import { AnswerBox, Badge, btnChip, btnGhost, btnPine, btnPrimary, Card, Fr, Help, ListenButtons } from "./ui";

const TENSES: Tense[] = ["present", "passe", "futur"];

// --- Pronouns: changer de personne (spec §5) ---

export function Pronouns({ lang }: { lang: HelpLang }) {
  const [personIdx, setPersonIdx] = useState(0);
  const [tense, setTense] = useState<Tense>("present");
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState<null | boolean>(null);
  const [revealed, setRevealed] = useState(false);
  const row = PRONOUN_ROWS[personIdx];
  const target = row.forms[tense];

  function nextPerson() {
    setPersonIdx((personIdx + 1) % PRONOUN_ROWS.length);
    setAnswer("");
    setResult(null);
    setRevealed(false);
  }

  return (
    <div className="space-y-4">
      <h2 className="font-display text-2xl font-bold"><Fr>Les pronoms · Qui fait quoi ?</Fr></h2>
      <p className="text-ink/80">
        <Help lang={lang}>
          {pick(
            {
              darija: "كنبدّلو غير الشخص. سمع الجملة، قولها كاملة، ومن بعد بيّن النص.",
              arabizi: "Kanbeddlou ghir ch-chakhs. Sme3 l-jomla, goulha kamla, w men be3d beyyen n-nass.",
              en: "We change only the person. Hear the sentence, say it in full, then reveal the text.",
            },
            lang,
          )}
        </Help>
      </p>
      <Card>
        <div className="flex flex-wrap items-center gap-2">
          {PRONOUN_ROWS.map((r, i) => (
            <button
              key={r.person}
              type="button"
              aria-pressed={i === personIdx}
              className={`${btnChip} ${i === personIdx ? "!border-terra !bg-terra !text-white" : ""}`}
              onClick={() => { setPersonIdx(i); setAnswer(""); setResult(null); setRevealed(false); }}
            >
              <Fr>{r.person}</Fr>
            </button>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {TENSES.map((tn) => (
            <button
              key={tn}
              type="button"
              aria-pressed={tense === tn}
              className={`${btnChip} ${tense === tn ? "!border-pine !bg-pine !text-white" : ""}`}
              onClick={() => { setTense(tn); setAnswer(""); setResult(null); setRevealed(false); }}
            >
              <Fr>{TENSE_LABELS[tn]}</Fr>
            </button>
          ))}
        </div>

        <p className="mt-5 text-xl">
          <Fr className="font-bold">{row.person}</Fr> <span className="text-ink/60">+ prendre le tram</span>
        </p>
        <div className="mt-3"><ListenButtons text={target} lang={lang} /></div>
        {revealed && <p className="mt-3 rounded-xl bg-sand/50 px-4 py-3 text-xl font-semibold"><Fr>{target}</Fr></p>}

        <div className="mt-5">
          <AnswerBox
            lang={lang}
            value={answer}
            onChange={setAnswer}
            onSubmit={() => setResult(matchesSentence(answer, target))}
          />
        </div>
        {result !== null && (
          <p className="mt-3 rounded-xl bg-cream px-4 py-3" role="status">
            {result ? "✅ " : "🔁 "}
            <Help lang={lang}>{t(result ? "correct" : "notYet", lang)}</Help>
            {!result && <span className="mt-1 block text-lg font-semibold"><Fr>{target}</Fr></span>}
          </p>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className={btnGhost} aria-expanded={revealed} onClick={() => setRevealed(!revealed)}>
            <Help lang={lang}>{revealed ? t("hideText", lang) : t("showText", lang)}</Help>
          </button>
          <button type="button" className={btnPrimary} onClick={nextPerson}>
            <Help lang={lang}>{t("changePerson", lang)}</Help> →
          </button>
        </div>
      </Card>

      <Card>
        <h3 className="font-display text-lg font-bold"><Fr>Dans la rue</Fr></h3>
        <p className="mt-2 text-xl font-semibold"><Fr>« Nous, on prend le tram. »</Fr></p>
        <div className="mt-2"><ListenButtons text="Nous, on prend le tram." lang={lang} compact /></div>
        <p className="mt-3 text-ink/80">
          <Help lang={lang}>
            {pick(
              {
                darija: "هنا « nous » كتبيّن المجموعة و« on » هو الفاعل ديال « prend ». و« je prends / tu prends / il prend » عندهم نفس النطق: السياق والضمير هما اللي كيبيّنو شكون كيهضر.",
                arabizi: "Hna « nous » katbeyyen l-majmou3a w « on » huwa l-fa3il dyal « prend ». W « je prends / tu prends / il prend » 3andhom nafs n-not9: s-siya9 w d-damir huma li kaybeyynou chkoun kayhder.",
                en: "Here “nous” shows the group and “on” is the subject of “prend”. And je/tu/il prends/prends/prend sound identical: context and the pronoun tell you who is speaking.",
              },
              lang,
            )}
          </Help>
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead>
              <tr className="border-b border-sand">
                <th className="py-2 pr-3"><Fr>Qui</Fr></th>
                {TENSES.map((tn) => <th key={tn} className="py-2 pr-3"><Fr>{TENSE_LABELS[tn]}</Fr></th>)}
              </tr>
            </thead>
            <tbody>
              {PRONOUN_ROWS.map((r) => (
                <tr key={r.person} className="border-b border-sand/60">
                  <td className="py-2 pr-3 font-bold"><Fr>{r.person}</Fr></td>
                  {TENSES.map((tn) => <td key={tn} className="py-2 pr-3"><Fr>{r.forms[tn].replace(" le tram", "")}</Fr></td>)}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-2 text-ink/60"><Fr>+ le tram</Fr></p>
        </div>
      </Card>
    </div>
  );
}

// --- Oral French (spec §6) ---

export function Oral({ lang }: { lang: HelpLang }) {
  return (
    <div className="space-y-4">
      <h2 className="font-display text-2xl font-bold"><Fr>Le français qu’on entend</Fr></h2>
      <p className="text-ink/80">
        <Help lang={lang}>
          {pick(
            {
              darija: "كيفاش مكتوبة، وكيفاش كتسمع فالشارع. الكتابة التقريبية بحال « chuis » وسيلة باش نتعرّف على الصوت.",
              arabizi: "Kifach mektuba, w kifach katssme3 f ch-chari3. L-ktaba t-ta9ribiya bhal « chuis » wasila bach net3erref 3la s-sout.",
              en: "How it's written vs how it sounds in the street. Spellings like “chuis” are just a way to recognise the sound.",
            },
            lang,
          )}
        </Help>
      </p>
      <div className="grid gap-4 md:grid-cols-2">
        {ORAL_CARDS.map((card) => (
          <Card key={card.clear} className="!p-4">
            <p className="text-ink/60"><Fr>{card.clear}</Fr></p>
            <p className="mt-1 text-xl font-bold text-pine"><Fr>{card.heard}</Fr></p>
            <div className="mt-3"><ListenButtons text={card.heard.replace(/\s*\([^)]*\)/g, "")} lang={lang} /></div>
            <p className="mt-3 text-ink/80"><Help lang={lang}>{pick(card.note, lang)}</Help></p>
          </Card>
        ))}
      </div>
      <Card>
        <h3 className="font-display text-lg font-bold"><Fr>Tu ou vous ?</Fr></h3>
        <p className="mt-2"><Fr>T’es dispo demain ?</Fr> <span className="text-ink/60">— ami</span></p>
        <p className="mt-1"><Fr>Bonjour, vous êtes disponible demain ?</Fr> <span className="text-ink/60">— travail</span></p>
        <p className="mt-3"><Fr>Tu peux me redire ça ? / Vous pouvez répéter un peu plus lentement ?</Fr></p>
        <div className="mt-3"><ListenButtons text="Vous pouvez répéter un peu plus lentement ?" lang={lang} /></div>
      </Card>
    </div>
  );
}

// --- 28-day programme (spec §8) ---

export function Programme({ lang, onStartDay1 }: { lang: HelpLang; onStartDay1: () => void }) {
  return (
    <div className="space-y-6">
      <h2 className="font-display text-2xl font-bold"><Fr>Programme · 28 jours</Fr></h2>
      {PROGRAMME.map((week) => (
        <section key={week.week} aria-label={`Semaine ${week.week}`}>
          <h3 className="font-display text-xl font-bold text-pine">
            <Help lang={lang}>{t("week", lang)} {week.week}</Help> · <Help lang={lang}>{pick(week.theme, lang)}</Help>
          </h3>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            {week.days.map((day) => (
              <Card key={day.day} className="!p-4">
                <div className="flex items-center justify-between gap-2">
                  <Badge tone={day.day === 1 ? "terra" : "sand"}>
                    <Help lang={lang}>{t("day", lang)} {day.day}</Help>
                  </Badge>
                  <Badge tone={day.day === 1 ? "pine" : "sand"}>
                    <Help lang={lang}>{t(day.day === 1 ? "available" : "upcoming", lang)}</Help>
                  </Badge>
                </div>
                <p className="mt-3 text-ink/85"><Help lang={lang}>{pick(day.task, lang)}</Help></p>
                <p className="mt-2 font-semibold"><Fr>« {day.opening} »</Fr></p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <ListenButtons text={day.opening} lang={lang} compact />
                  {day.day === 1 && (
                    <button type="button" className={btnPrimary} onClick={onStartDay1}>
                      <Help lang={lang}>{t("start", lang)}</Help>
                    </button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

// --- Mes phrases + Mes progrès ---

export function MesPhrases({
  lang,
  phrases,
  onAdd,
  onDelete,
}: {
  lang: HelpLang;
  phrases: SavedPhrase[];
  onAdd: (fr: string, meaning: string) => void;
  onDelete: (id: string) => void;
}) {
  const [intent, setIntent] = useState("");
  const [fr, setFr] = useState("");
  return (
    <div className="space-y-4">
      <h2 className="font-display text-2xl font-bold"><Fr>Mes phrases</Fr></h2>
      <Card>
        <h3 className="font-semibold"><Help lang={lang}>{t("addPhrase", lang)}</Help></h3>
        <p className="mt-1 text-sm text-ink/70">
          <Help lang={lang}>
            {pick(
              {
                darija: "من جملة حبساتك اليوم لدرس ديال غدّا. مثال: « كنقلب على خدمة » ← Je cherche du travail.",
                arabizi: "Men jomla habsatek l-youm l ders dyal ghedda. Mital: « kan9leb 3la khedma » ← Je cherche du travail.",
                en: "From a sentence that blocked you today to tomorrow's lesson. E.g. “I’m looking for work” → Je cherche du travail.",
              },
              lang,
            )}
          </Help>
        </p>
        <div className="mt-3 space-y-3">
          <input
            type="text"
            value={intent}
            onChange={(e) => setIntent(e.target.value)}
            placeholder={t("intentPlaceholder", lang)}
            aria-label={t("intentPlaceholder", lang)}
            className="min-h-12 w-full rounded-2xl border-2 border-sand bg-paper px-4 text-ink focus:border-pine focus:outline-none"
          />
          <input
            dir="ltr"
            lang="fr"
            type="text"
            value={fr}
            onChange={(e) => setFr(e.target.value)}
            placeholder={t("frenchPlaceholder", lang)}
            aria-label={t("frenchPlaceholder", lang)}
            className="min-h-12 w-full rounded-2xl border-2 border-sand bg-paper px-4 text-ink focus:border-pine focus:outline-none"
          />
          <button
            type="button"
            className={`${btnPine} w-full`}
            disabled={!intent.trim()}
            onClick={() => { onAdd(fr.trim(), intent.trim()); setIntent(""); setFr(""); }}
          >
            <Help lang={lang}>{t("addPhrase", lang)}</Help>
          </button>
        </div>
      </Card>

      {phrases.length === 0 ? (
        <Card><p className="text-ink/80"><Help lang={lang}>{t("noPhrases", lang)}</Help></p></Card>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {phrases.map((p) => (
            <Card key={p.id} className="!p-4">
              {p.fr ? (
                <>
                  <p className="text-xl font-bold"><Fr>{p.fr}</Fr></p>
                  <div className="mt-2"><ListenButtons text={p.fr} lang={lang} /></div>
                </>
              ) : (
                <Badge tone="terra"><Fr>À compléter</Fr></Badge>
              )}
              <p className="mt-2 text-ink/80">{p.meaning}</p>
              <button type="button" className={`${btnGhost} mt-3`} onClick={() => onDelete(p.id)} aria-label={`${t("delete", lang)}: ${p.fr || p.meaning}`}>
                <Help lang={lang}>{t("delete", lang)}</Help>
              </button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export function ProgressView({ lang, progress, phrasesCount }: { lang: HelpLang; progress: ProgressData; phrasesCount: number }) {
  const stats: Array<{ label: string; value: number }> = [
    { label: t("sessionsDone", lang), value: progress.sessionsDone },
    { label: t("attempts", lang), value: progress.attempts },
    { label: t("meaningReached", lang), value: progress.meaningReached },
    { label: t("targetUsed", lang), value: progress.targetUsed },
    { label: t("hintsUsed", lang), value: progress.hintsUsed },
    { label: t("phrasesSaved", lang), value: phrasesCount },
  ];
  return (
    <div className="space-y-4">
      <h2 className="font-display text-2xl font-bold"><Fr>Mes progrès</Fr></h2>
      <p className="text-ink/80">
        <Help lang={lang}>
          {pick(
            {
              darija: "شنو فهمت بالسماع، شنو قدرت تقول بوحدك، وشنو قدرت تستعمل فموقف جديد. بلا نسبة عامة.",
              arabizi: "Chnou fhemt b s-sma3, chnou 9derti tgoul b wahdek, w chnou 9derti testa3mel f maw9if jdid. Bla nisba 3amma.",
              en: "What you understood by ear, what you could say alone, what you used in a new situation. No single percentage.",
            },
            lang,
          )}
        </Help>
      </p>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {stats.map((s) => (
          <Card key={s.label} className="!p-4 text-center">
            <p className="font-display text-4xl font-bold text-pine">{s.value}</p>
            <p className="mt-1 text-sm text-ink/75"><Help lang={lang}>{s.label}</Help></p>
          </Card>
        ))}
      </div>
      {progress.lastSessionAt && (
        <p className="text-ink/70">
          <Help lang={lang}>
            {pick({ darija: "آخر حصة:", arabizi: "Akher hissa:", en: "Last session:" }, lang)}{" "}
            {new Date(progress.lastSessionAt).toLocaleDateString()}
          </Help>
        </p>
      )}
    </div>
  );
}
