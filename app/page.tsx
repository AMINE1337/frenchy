"use client";

import { useEffect, useState } from "react";
import PhraseBank from "../components/PhraseBank";
import Scene, { type SceneResult } from "../components/Scene";
import { MesPhrases, Oral, Programme, ProgressView, Pronouns } from "../components/Sections";
import { Badge, btnChip, btnGhost, btnPrimary, Card, Fr, Help } from "../components/ui";
import { t } from "../lib/i18n";
import {
  emptyProgress,
  loadLang,
  loadPhrases,
  loadProgress,
  saveLang,
  savePhrases,
  saveProgress,
  type Progress,
  type SavedPhrase,
} from "../lib/storage";
import { pick, type HelpLang } from "../lib/types";

type View = "today" | "scene" | "phrases" | "pronouns" | "oral" | "programme" | "mine" | "progress";

const NAV: Array<{ id: View; fr: string }> = [
  { id: "today", fr: "Aujourd’hui" },
  { id: "scene", fr: "Parler" },
  { id: "phrases", fr: "Phrases" },
  { id: "pronouns", fr: "Pronoms" },
  { id: "oral", fr: "À l’oral" },
  { id: "programme", fr: "28 jours" },
  { id: "mine", fr: "Mes phrases" },
  { id: "progress", fr: "Progrès" },
];

const LANGS: Array<{ id: HelpLang; label: string }> = [
  { id: "arabizi", label: "Darija b l7orof" },
  { id: "darija", label: "دارجة" },
  { id: "en", label: "English" },
];

export default function Home() {
  const [view, setView] = useState<View>("today");
  const [lang, setLang] = useState<HelpLang>("arabizi");
  const [phrases, setPhrases] = useState<SavedPhrase[]>([]);
  const [progress, setProgress] = useState<Progress>(emptyProgress);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setLang(loadLang());
    setPhrases(loadPhrases());
    setProgress(loadProgress());
    setHydrated(true);
    // Warm up the voice list so a fr-FR voice is ready on first tap.
    if ("speechSynthesis" in window) window.speechSynthesis.getVoices();
  }, []);

  function changeLang(l: HelpLang) {
    setLang(l);
    saveLang(l);
  }

  function addPhrase(fr: string, meaning: string, source: SavedPhrase["source"] = "mine") {
    setPhrases((prev) => {
      if (fr && prev.some((p) => p.fr === fr)) return prev;
      const next = [{ id: `${Date.now()}`, fr, meaning, source, createdAt: Date.now() }, ...prev];
      savePhrases(next);
      return next;
    });
  }

  function deletePhrase(id: string) {
    setPhrases((prev) => {
      const next = prev.filter((p) => p.id !== id);
      savePhrases(next);
      return next;
    });
  }

  function sceneComplete(r: SceneResult) {
    setProgress((prev) => {
      const next: Progress = {
        sessionsDone: prev.sessionsDone + 1,
        attempts: prev.attempts + 1,
        hintsUsed: prev.hintsUsed + r.hintsUsed,
        meaningReached: prev.meaningReached + (r.meaningReached ? 1 : 0),
        targetUsed: prev.targetUsed + (r.targetUsed ? 1 : 0),
        lastSessionAt: Date.now(),
      };
      saveProgress(next);
      return next;
    });
  }

  const started = hydrated && progress.sessionsDone > 0;

  return (
    <div className="mx-auto min-h-screen w-full max-w-3xl px-4 pb-16">
      <header className="sticky top-0 z-10 -mx-4 border-b border-sand bg-cream/95 px-4 py-3 backdrop-blur">
        <div className="flex items-center justify-between gap-3">
          <button type="button" onClick={() => setView("today")} className="text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-pine rounded-lg">
            <span className="font-display text-xl font-bold text-pine">نهضر بالفرنسية</span>
            <span className="block text-xs font-semibold uppercase tracking-wide text-terra"><Fr>Frenchy · 28 jours</Fr></span>
          </button>
          <div className="flex gap-1" role="group" aria-label={t("helpLang", lang)}>
            {LANGS.map((l) => (
              <button
                key={l.id}
                type="button"
                aria-pressed={lang === l.id}
                onClick={() => changeLang(l.id)}
                className={`min-h-10 rounded-full px-3 py-1 text-sm font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-pine ${
                  lang === l.id ? "bg-pine text-white" : "border border-sand bg-paper text-ink"
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>
        <nav className="mt-3 flex gap-2 overflow-x-auto pb-1" aria-label="Sections">
          {NAV.map((n) => (
            <button
              key={n.id}
              type="button"
              aria-current={view === n.id ? "page" : undefined}
              onClick={() => setView(n.id)}
              className={`${btnChip} shrink-0 ${view === n.id ? "!border-terra !bg-terra !text-white" : ""}`}
            >
              <Fr>{n.fr}</Fr>
            </button>
          ))}
        </nav>
      </header>

      <main className="pt-6">
        {view === "today" && (
          <div className="space-y-4">
            <Card className="!bg-pine !text-white">
              <Badge tone="terra"><Fr>Jour 1 / 28</Fr></Badge>
              <h1 className="mt-3 font-display text-3xl font-bold leading-tight">
                <Fr>Tu comprends. Maintenant, réponds.</Fr>
              </h1>
              <p className="mt-3 text-lg text-white/90"><Help lang={lang}>{t("promise", lang)}</Help></p>
              <p className="mt-2 text-white/80"><Help lang={lang}>{t("goal", lang)}</Help></p>
              <p className="mt-4 rounded-2xl bg-white/10 px-4 py-3 font-semibold">
                <Help lang={lang}>{t("todayGoal", lang)}</Help>
              </p>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <button type="button" className={`${btnPrimary} min-h-16 text-lg`} onClick={() => setView("scene")}>
                  🎙 <Help lang={lang}>{t(started ? "resume" : "start", lang)}</Help>
                </button>
                <button type="button" className={`${btnGhost} min-h-16 text-lg`} onClick={() => setView("scene")}>
                  ⏱ <Fr>J’ai deux minutes</Fr>
                </button>
              </div>
            </Card>

            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { view: "phrases" as View, fr: "Les phrases", note: { darija: "24 فكرة × 3 أزمنة", arabizi: "24 fikra × 3 azmina", en: "24 ideas × 3 tenses" } },
                { view: "pronouns" as View, fr: "Les pronoms", note: { darija: "شكون دارها؟ ولمن؟", arabizi: "Chkoun darha? W lmen?", en: "Who did it? To whom?" } },
                { view: "oral" as View, fr: "À l’oral", note: { darija: "الفرنسية اللي كتسمع فالشارع", arabizi: "L-français li katssme3 f ch-chari3", en: "The French you hear in the street" } },
              ].map((c) => (
                <button
                  key={c.view}
                  type="button"
                  onClick={() => setView(c.view)}
                  className="rounded-3xl border border-sand bg-paper p-5 text-left shadow-card transition hover:border-terra focus:outline-none focus-visible:ring-2 focus-visible:ring-pine"
                >
                  <span className="font-display text-xl font-bold text-pine"><Fr>{c.fr}</Fr></span>
                  <span className="mt-1 block text-ink/75"><Help lang={lang}>{pick(c.note, lang)}</Help></span>
                </button>
              ))}
            </div>

            <Card>
              <h2 className="font-display text-xl font-bold"><Fr>La séance du jour · 20 min</Fr></h2>
              <ol className="mt-3 space-y-2 text-ink/85">
                {[
                  { min: "3 min", note: { darija: "نجاوب من الذاكرة على أسئلة قبل", arabizi: "Njawb men d-dakira 3la as2ilat 9bel", en: "Answer yesterday's questions from memory" } },
                  { min: "4 min", note: { darija: "نسمع جوج تعابير فموقف، عادية ومقطّعة", arabizi: "Nsme3 jouj ta3abir f maw9if, 3adiya w m9ette3a", en: "Hear two expressions in a situation, normal and chunked" } },
                  { min: "4 min", note: { darija: "نفس المعنى، زمن أو ضمير جديد", arabizi: "Nafs l-ma3na, zaman aw damir jdid", en: "Same meaning, new tense or pronoun" } },
                  { min: "7 min", note: { darija: "محادثة كتتفرّع على حساب جوابك", arabizi: "Mohadata kattferre3 3la hsab jawabek", en: "A conversation that branches on your answer" } },
                  { min: "2 min", note: { darija: "جملة وحدة فـ« Mes phrases » + مهمة صغيرة برا", arabizi: "Jomla wehda f « Mes phrases » + mohimma sghira berra", en: "One phrase into “Mes phrases” + a small real-life task" } },
                ].map((row) => (
                  <li key={row.min} className="flex gap-3">
                    <Badge>{row.min}</Badge>
                    <Help lang={lang}>{pick(row.note, lang)}</Help>
                  </li>
                ))}
              </ol>
              <button type="button" className={`${btnGhost} mt-4`} onClick={() => setView("programme")}>
                <Fr>Voir les 28 jours</Fr> →
              </button>
            </Card>
          </div>
        )}

        {view === "scene" && (
          <Scene
            lang={lang}
            onComplete={sceneComplete}
            onSavePhrase={(fr, meaning) => addPhrase(fr, meaning, "scene")}
            onExit={() => setView("today")}
          />
        )}
        {view === "phrases" && <PhraseBank lang={lang} />}
        {view === "pronouns" && <Pronouns lang={lang} />}
        {view === "oral" && <Oral lang={lang} />}
        {view === "programme" && <Programme lang={lang} onStartDay1={() => setView("scene")} />}
        {view === "mine" && (
          <MesPhrases lang={lang} phrases={phrases} onAdd={(fr, meaning) => addPhrase(fr, meaning)} onDelete={deletePhrase} />
        )}
        {view === "progress" && <ProgressView lang={lang} progress={progress} phrasesCount={phrases.length} />}
      </main>

      <footer className="mt-12 text-center text-sm text-ink/60">
        <Help lang={lang}>
          {pick(
            {
              darija: "الصوت الحالي صوت المتصفح، مؤقت حتى يجيو تسجيلات حقيقية. التقدم كيتخزن غير فهاد الجهاز.",
              arabizi: "S-sout l-hali sout l-motassaffih, mou2a99at hatta yjiw tsjilat ha9i9iya. T-ta9addom kaytkhzen ghir f had l-jihaz.",
              en: "Audio is your browser's voice for now, until real recordings arrive. Progress is stored only on this device.",
            },
            lang,
          )}
        </Help>
      </footer>
    </div>
  );
}
