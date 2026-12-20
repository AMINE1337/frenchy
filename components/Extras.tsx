"use client";

import { useMemo, useState } from "react";
import type { Dialogue, HelpLang } from "../lib/types";
import { checkTyped, normalizeFr, shuffle } from "../lib/evaluate";
import { pick, t } from "../lib/i18n";
import { chunkFr, oralFr, pronunciationFr, storyGlossaryFr } from "../data/fr-explain";
import { dialogueKeyPhraseFr } from "../data/dialogue-fr";
import { ChunkyButton, Confetti, GhostButton, Mascot, ProgressBar, Stars } from "./ui";
import { SessionResult } from "./PhraseBank";
import { chunks, generateOralQuiz, oralEntries } from "../data/oral";
import { pronunciationLessons, readAloudSentences } from "../data/pronunciation";
import { stories, type Story } from "../data/stories";
import { delfMock, missions, placementQuestions, shadowingSentences, threeTenses } from "../data/methods";
import { generateConjugationDrill } from "../data/verbs";
import { starsForScore, type ProgressState } from "../lib/storage";
import { LEVEL_META, atMostLevel, chunkLevel, difficultyFor, oralLevel, sortByLevel, type LearnerLevel } from "../lib/level";

type Finish = (r: { pct: number; xp: number }) => void;
const L = pick;

export interface McQuestion {
  prompt: string;
  sub?: string;
  options: string[];
  answer: string;
  whyDarija: string;
  whyEn: string;
  whyFr?: string;
}

export function McQuiz({
  questions,
  lang,
  emoji,
  color = "#178A4C",
  onFinish,
  onExit,
  onMistake,
}: {
  questions: McQuestion[];
  lang: HelpLang;
  emoji: string;
  color?: string;
  onFinish: Finish;
  onExit: () => void;
  onMistake?: (m: { prompt: string; yourAnswer: string; correct: string }) => void;
}) {
  const [idx, setIdx] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const q = questions[idx];
  const pct = questions.length ? Math.round((correct / questions.length) * 100) : 100;
  const xp = correct * 10 + 10;
  if (done || !q) {
    return (
      <SessionResult
        lang={lang}
        emoji={emoji}
        title={t(lang, "sessionDone")}
        lines={[`${correct}/${questions.length} (${pct}%)`]}
        xp={xp}
        celebrate={pct >= 70}
        onDone={() => onFinish({ pct, xp })}
      />
    );
  }
  return (
    <div className="pb-10">
      <div className="flex items-center gap-3 mb-3">
        <button onClick={onExit} className="text-2xl font-black text-ink/65 min-w-[44px] min-h-[44px]" aria-label="Exit">✕</button>
        <div className="flex-1"><ProgressBar value={idx / questions.length} color={color} /></div>
        <span className="font-black text-ink/65">{idx + 1}/{questions.length}</span>
      </div>
      <div className="bg-paper rounded-4xl shadow-card p-5 mt-4 anim-slide-up" key={idx}>
        <p className="font-black text-2xl leading-snug">{q.prompt}</p>
        {q.sub && <p className="font-semibold text-ink/70 mt-1">{q.sub}</p>}
        <div className="grid gap-2.5 mt-5">
          {q.options.map((opt) => {
            const isAnswer = opt === q.answer;
            const isPicked = picked === opt;
            return (
              <button
                key={opt}
                type="button"
                disabled={picked !== null}
                onClick={() => {
                  setPicked(opt);
                  if (isAnswer) setCorrect((c) => c + 1);
                  else onMistake?.({ prompt: q.prompt, yourAnswer: opt, correct: q.answer });
                }}
                className={`btn-chunky text-left rounded-2xl border-[3px] px-4 sm:px-5 py-3.5 font-extrabold text-base sm:text-lg break-words min-h-[52px] ${
                  picked && isAnswer
                    ? "border-leaf bg-good"
                    : picked && isPicked
                      ? "border-coral bg-bad anim-shake"
                      : "border-ink/10 bg-paper hover:border-sky2"
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>
        {picked && (
          <div className={`mt-4 rounded-2xl px-4 py-3 font-bold anim-pop ${picked === q.answer ? "bg-good" : "bg-bad text-bad"}`}>
            {picked === q.answer ? "🎉 " : "🦊 "}
            {L(lang, q.whyDarija, q.whyEn, q.whyFr)}
            {picked !== q.answer && <div className="mt-1">{t(lang, "correctAnswer")}: {q.answer}</div>}
          </div>
        )}
      </div>
      {picked && (
        <ChunkyButton
          className="mt-4 w-full"
          color={color}
          onClick={() => {
            setPicked(null);
            if (idx + 1 >= questions.length) setDone(true);
            else setIdx(idx + 1);
          }}
        >
          {t(lang, "continue")} →
        </ChunkyButton>
      )}
    </div>
  );
}

/* ---------------- Français oral ---------------- */

const ORAL_SECTION_META: Record<string, { emoji: string; darija: string; english: string; francais: string }> = {
  contractions: { emoji: "🗜️", darija: "Contractions", english: "Contractions", francais: "Mots courts" },
  reductions: { emoji: "✂️", darija: "Réductions", english: "Reductions", francais: "Sons rapides" },
  fillers: { emoji: "💭", darija: "Fillers (euh, ben…)", english: "Fillers", francais: "Petits mots pour réfléchir" },
  reactions: { emoji: "😲", darija: "Réactions", english: "Reactions", francais: "Réactions" },
  accord: { emoji: "🤝", darija: "Accord / désaccord", english: "Agree / disagree", francais: "D'accord ou pas" },
  argot: { emoji: "😎", darija: "Argot poli", english: "Friendly slang", francais: "Argot gentil" },
  verlan: { emoji: "🔄", darija: "Verlan (ghir fhem)", english: "Verlan (recognize)", francais: "Verlan (comprendre)" },
  expressions: { emoji: "💬", darija: "Expressions", english: "Expressions", francais: "Expressions" },
  connecteurs: { emoji: "🔗", darija: "Connecteurs", english: "Connectors", francais: "Connecteurs" },
  quantite: { emoji: "⚖️", darija: "Quantité / intensité", english: "Quantity / intensity", francais: "Quantité" },
  temps: { emoji: "⏰", darija: "Temps oral", english: "Time words", francais: "Le temps" },
};

const CHUNK_GROUP_META: Record<string, { emoji: string; label: string }> = {
  salutations: { emoji: "👋", label: "Salutations" },
  presentation: { emoji: "🙋", label: "Se présenter" },
  demander: { emoji: "🙏", label: "Demander poliment" },
  accepter: { emoji: "✅", label: "Accepter" },
  refuser: { emoji: "🚫", label: "Refuser / s'excuser" },
  excuses: { emoji: "😔", label: "Excuses" },
  clarifier: { emoji: "❓", label: "Clarifier" },
  politesse: { emoji: "🎩", label: "Politesse" },
  quotidien: { emoji: "🏠", label: "Quotidien" },
  telephone: { emoji: "📞", label: "Téléphone" },
  travail: { emoji: "💼", label: "Travail" },
  entretien: { emoji: "🤝", label: "Entretien" },
  banque: { emoji: "🏦", label: "Banque & papiers" },
  logement: { emoji: "🔑", label: "Logement" },
  transport: { emoji: "🚆", label: "Transport & chemin" },
  courses: { emoji: "🛒", label: "Courses & marché" },
  restaurant: { emoji: "🍽️", label: "Restaurant" },
  sante: { emoji: "💊", label: "Santé & pharmacie" },
  urgence: { emoji: "🚨", label: "Urgence & problème" },
  "rendez-vous": { emoji: "📅", label: "Rendez-vous" },
  remercier: { emoji: "🙏", label: "Remercier" },
  amis: { emoji: "👯", label: "Amis & inviter" },
  sentiments: { emoji: "❤️", label: "Sentiments" },
  opinions: { emoji: "💡", label: "Opinions" },
  raconter: { emoji: "📖", label: "Raconter hier/demain" },
  association: { emoji: "🤲", label: "Association & aide" },
};

export function OralSection({ lang, level = "A1", onFinish, onExit, onMistake, favoriteOral = [], onToggleOral, favoritePhrases = [], onTogglePhrase }: { lang: HelpLang; level?: LearnerLevel; onFinish: Finish; onExit: () => void; onMistake?: (m: { prompt: string; yourAnswer: string; correct: string }) => void; favoriteOral?: string[]; onToggleOral?: (id: string) => void; favoritePhrases?: string[]; onTogglePhrase?: (fr: string) => void }) {
  const [tab, setTab] = useState<"entries" | "chunks">("entries");
  const [section, setSection] = useState("all");
  const [group, setGroup] = useState("all");
  const [query, setQuery] = useState("");
  const [quizKey, setQuizKey] = useState<number | null>(null);
  const [showAllLevels, setShowAllLevels] = useState(false);
  const allowedSections = difficultyFor(level).oralSections;
  const q = normalizeFr(query);
  const sections = useMemo(() => Array.from(new Set(oralEntries.map((e) => e.section))), []);
  const groups = useMemo(() => Array.from(new Set(chunks.map((c) => c.group))), []);
  const dayPhrase = chunks[Math.abs(Math.floor(Date.now() / 86400000)) % chunks.length];
  const entries = sortByLevel(oralEntries.filter((e) =>
    (showAllLevels || section !== "all" || atMostLevel(oralLevel(e), level)) &&
    (section === "all" || e.section === section || (section === "favorites" && favoriteOral.includes(e.id))) &&
    (q.length < 2 || normalizeFr(`${e.written} ${e.oral} ${e.darija} ${e.english} ${e.francais ?? ""} ${e.example ?? ""}`).includes(q))), oralLevel, level);
  const shownChunks = sortByLevel(chunks.filter((c) =>
    (showAllLevels || group !== "all" || atMostLevel(chunkLevel(c), level)) &&
    (group === "all" || c.group === group || (group === "favorites" && favoritePhrases.includes(c.fr))) &&
    (q.length < 2 || normalizeFr(`${c.fr} ${c.darija} ${c.english} ${c.francais ?? ""}`).includes(q))), chunkLevel, level);
  if (quizKey !== null) {
    const questions = generateOralQuiz(12, Math.random, oralEntries.filter((e) => allowedSections.includes(e.section) && atMostLevel(oralLevel(e), level))).map((qq) => ({
      prompt: qq.promptKind === "oral" ? `🗣️ « ${qq.prompt} »` : `✍️ « ${qq.prompt} »`,
      sub: L(lang, "Chnou kat3ni / kifach katkteb?", "What does it mean / how is it written?", "Qu'est-ce que ça veut dire ? Comment on l'écrit ?"),
      options: qq.options,
      answer: qq.answer,
      whyDarija: qq.explanationDarija,
      whyEn: qq.explanationEn,
      whyFr: `« ${qq.prompt} » → « ${qq.answer} ». À l'oral, on dit les mots plus vite et plus courts.`,
    }));
    return <McQuiz key={quizKey} questions={questions} lang={lang} emoji="🗣️" color="#C75B12" onFinish={onFinish} onExit={() => setQuizKey(null)} onMistake={onMistake} />;
  }
  const chip = (active: boolean) => `shrink-0 rounded-full px-3.5 py-2 font-extrabold text-sm min-h-[40px] ${active ? "bg-ink text-cream" : "bg-paper text-ink/70 shadow-card"}`;
  return (
    <div className="pb-10">
      <button onClick={onExit} className="font-black text-ink/70 text-lg min-h-[44px]">← {t(lang, "home")}</button>
      <h2 className="text-3xl font-black mt-1 break-words">🗣️ Français oral</h2>
      <p className="font-semibold text-ink/70 mt-1">
        {L(lang, `${oralEntries.length} expressions dyal zan9a + ${chunks.length} jomal jahza: kifach katssme3 b sah, w imta tsta3melha.`, `${oralEntries.length} street-French entries + ${chunks.length} ready chunks: how it really sounds, and when to use it.`, `${oralEntries.length} expressions de tous les jours + ${chunks.length} phrases prêtes : comment on parle pour de vrai, et quand on peut le dire.`)}
      </p>
      <div className="flex items-center gap-2 mt-3 flex-wrap">
        <span className="rounded-full text-white font-black px-3 py-1.5" style={{ backgroundColor: LEVEL_META[level].color }}>{level}</span>
        <span className="font-bold text-ink/70 flex-1 text-sm">{entries.length} expressions · {shownChunks.length} chunks</span>
        <button type="button" aria-pressed={showAllLevels} onClick={() => setShowAllLevels(!showAllLevels)}
          className={`pressable rounded-full px-4 py-2 min-h-[44px] font-extrabold text-sm ${showAllLevels ? "bg-ink text-cream" : "bg-paper shadow-card"}`}>
          {showAllLevels ? L(lang, `Hta ${level}`, `Up to ${level}`, `Jusqu'à ${level}`) : L(lang, "Kol niveaux", "All levels", "Tous les niveaux")}
        </button>
      </div>
      {dayPhrase && (
        <div className="bg-bubble rounded-3xl shadow-card px-4 py-3 mt-4">
          <div className="font-black text-sm text-ink/70">⭐ {L(lang, "Phrase dyal lyoum", "Phrase of the day", "La phrase du jour")}</div>
          <div className="font-black text-xl break-words">« {dayPhrase.fr} »</div>
          <div className="font-semibold text-ink/75 break-words">{L(lang, dayPhrase.darija, dayPhrase.english, dayPhrase.francais ?? chunkFr[dayPhrase.id] ?? dayPhrase.fr)}</div>
        </div>
      )}
      <div className="grid grid-cols-2 gap-2 mt-4" role="tablist" aria-label="Français oral">
        <button type="button" onClick={() => setTab("entries")} className={`btn-chunky rounded-2xl py-3 font-black ${tab === "entries" ? "bg-ink text-cream" : "bg-paper text-ink/70 shadow-card"}`}>🗣️ {L(lang, "Expressions", "Expressions", "Expressions")} ({oralEntries.length})</button>
        <button type="button" onClick={() => setTab("chunks")} className={`btn-chunky rounded-2xl py-3 font-black ${tab === "chunks" ? "bg-ink text-cream" : "bg-paper text-ink/70 shadow-card"}`}>🧱 {L(lang, "Jomal jahza", "Ready chunks", "Phrases prêtes")} ({chunks.length})</button>
      </div>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={`🔎 ${L(lang, "9alleb: chuis, boulot, loyer…", "Search: chuis, boulot, loyer…", "Chercher un mot…")}`}
        aria-label="Search oral French"
        className="mt-3 w-full rounded-2xl border-[3px] border-ink/15 bg-paper px-4 py-3 text-base font-bold outline-none focus:border-sky2"
      />
      {tab === "entries" ? (
        <>
          <div className="flex gap-2 mt-3 overflow-x-auto no-scrollbar pb-1">
            <button type="button" onClick={() => setSection("all")} className={chip(section === "all")}>🌍 {L(lang, "Kolchi", "All", "Tout")}</button>
            <button type="button" onClick={() => setSection("favorites")} className={chip(section === "favorites")}>⭐ {L(lang, "Favorites", "Favorites", "Préférées")}</button>
            {sections.map((id) => {
              const meta = ORAL_SECTION_META[id] ?? { emoji: "🗣️", darija: id, english: id, francais: id };
              const count = oralEntries.filter((e) => e.section === id).length;
              return (
                <button key={id} type="button" onClick={() => setSection(id)} className={chip(section === id)}>
                  {meta.emoji} {L(lang, meta.darija, meta.english, meta.francais)} ({count})
                </button>
              );
            })}
          </div>
          <div className="grid gap-2.5 mt-3">
            {entries.map((e) => (
              <div key={e.id} className="bg-paper rounded-3xl shadow-card px-4 py-3">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <span className="font-semibold text-ink/65 line-through decoration-coral/60 break-words">{e.written}</span>
                  <span className="text-lg">→</span>
                  <span className="font-black text-xl break-words">« {e.oral} »</span>
                  <span className="text-[11px] font-black rounded-full text-white px-2 py-0.5" style={{ backgroundColor: LEVEL_META[oralLevel(e)].color }}>{oralLevel(e)}</span>
                  <span className={`text-xs font-black rounded-full px-2 py-0.5 ${e.register === "attention" ? "bg-bad text-bad" : e.register === "amis" ? "bg-sun/30" : "bg-good"}`}>
                    {e.register === "amis" ? "👯 amis" : e.register === "attention" ? "⚠️ attention" : "✅ neutre"}
                  </span>
                  <button type="button" aria-label="Favorite" onClick={() => onToggleOral?.(e.id)} className={`ml-auto text-2xl min-w-[40px] min-h-[40px] ${favoriteOral.includes(e.id) ? "" : "opacity-30 grayscale"}`}>⭐</button>
                </div>
                <div className="font-bold text-ink/80 mt-0.5 break-words">{L(lang, e.darija, e.english, e.francais ?? oralFr[e.id]?.meaning ?? e.written)}</div>
                {e.example && <div className="font-semibold text-ink/75 italic break-words">« {e.example} »</div>}
                <div className="font-semibold text-ink/65 text-sm break-words">{L(lang, e.noteDarija, e.noteEn, oralFr[e.id]?.note ?? e.francais ?? e.noteEn)}</div>
              </div>
            ))}
            {entries.length === 0 && <p className="font-bold text-ink/65 text-center py-8">🦊 {L(lang, "Ma l9ina walo.", "Nothing found.", "Rien trouvé.")}</p>}
          </div>
        </>
      ) : (
        <>
          <div className="flex gap-2 mt-3 overflow-x-auto no-scrollbar pb-1">
            <button type="button" onClick={() => setGroup("all")} className={chip(group === "all")}>🌍 {L(lang, "Kolchi", "All", "Tout")}</button>
            <button type="button" onClick={() => setGroup("favorites")} className={chip(group === "favorites")}>⭐ {L(lang, "Favorites", "Favorites", "Préférées")}</button>
            {groups.map((id) => {
              const meta = CHUNK_GROUP_META[id] ?? { emoji: "🧱", label: id };
              const count = chunks.filter((c) => c.group === id).length;
              return (
                <button key={id} type="button" onClick={() => setGroup(id)} className={chip(group === id)}>
                  {meta.emoji} {meta.label} ({count})
                </button>
              );
            })}
          </div>
          <div className="grid gap-2.5 mt-3">
            {shownChunks.map((c) => (
              <div key={c.id} className="bg-paper rounded-3xl shadow-card px-4 py-3 flex items-start gap-2">
                <div className="flex-1 min-w-0">
                  <div className="font-black text-lg break-words">🇫🇷 {c.fr}{" "}
                    <span className="text-[11px] rounded-full text-white px-2 py-0.5 align-middle" style={{ backgroundColor: LEVEL_META[chunkLevel(c)].color }}>{chunkLevel(c)}</span>
                  </div>
                  <div className="font-semibold text-ink/75 break-words">{L(lang, c.darija, c.english, c.francais ?? chunkFr[c.id] ?? c.fr)}</div>
                  {(c.whenDarija || c.whenEn) && <div className="font-semibold text-ink/65 text-sm break-words">🕐 {L(lang, c.whenDarija ?? "", c.whenEn ?? "", c.francais ?? c.whenEn ?? "")}</div>}
                </div>
                <button type="button" aria-label="Favorite" onClick={() => onTogglePhrase?.(c.fr)} className={`text-2xl min-w-[40px] min-h-[40px] shrink-0 ${favoritePhrases.includes(c.fr) ? "" : "opacity-30 grayscale"}`}>⭐</button>
              </div>
            ))}
            {shownChunks.length === 0 && <p className="font-bold text-ink/65 text-center py-8">🦊 {L(lang, "Ma l9ina walo.", "Nothing found.", "Rien trouvé.")}</p>}
          </div>
        </>
      )}
      <ChunkyButton className="mt-6 w-full" color="#C75B12" onClick={() => setQuizKey(Date.now())}>
        ❓ {L(lang, "Quiz oral — 12 as2ila", "Oral quiz — 12 questions", "Quiz oral — 12 questions")}
      </ChunkyButton>
    </div>
  );
}

/* ---------------- Pronunciation (written) ---------------- */

export function PronunciationSection({ lang, onFinish, onExit, onOpenReading }: { lang: HelpLang; onFinish: Finish; onExit: () => void; onOpenReading?: () => void }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [quizId, setQuizId] = useState<string | null>(null);
  const [readIdx, setReadIdx] = useState(0);
  const [revealed, setRevealed] = useState(0);
  const lesson = pronunciationLessons.find((l) => l.id === openId);
  const read = readAloudSentences[readIdx % readAloudSentences.length];

  if (quizId) {
    const l = pronunciationLessons.find((x) => x.id === quizId)!;
    return (
      <McQuiz
        questions={l.questions.map((q) => ({ prompt: q.q, options: q.options, answer: q.options[q.answer], whyDarija: q.whyDarija, whyEn: q.whyEn, whyFr: `La bonne réponse : « ${q.options[q.answer]} ». ${pronunciationFr[l.id] ?? ""}` }))}
        lang={lang}
        emoji="👄"
        color="#12809A"
        onFinish={onFinish}
        onExit={() => setQuizId(null)}
      />
    );
  }
  if (lesson) {
    return (
      <div className="pb-10">
        <button onClick={() => setOpenId(null)} className="font-black text-ink/70 text-lg">← Prononciation</button>
        <h2 className="text-3xl font-black mt-2">{lesson.emoji} {lesson.titleFr}</h2>
        <p className="font-semibold text-ink/70 mt-1">{L(lang, lesson.introDarija, lesson.introEn, pronunciationFr[lesson.id] ?? lesson.introEn)}</p>
        <div className="bg-paper rounded-3xl shadow-card p-5 mt-4">
          <h3 className="font-black text-lg">👄 {L(lang, "Kifach tdir fomek", "What your mouth does", "Ta bouche, simplement")}</h3>
          <ul className="mt-2 space-y-1.5 font-semibold text-ink/85">
            {lang === "francais"
              ? <li>• {pronunciationFr[lesson.id]}</li>
              : (lang === "darija" ? lesson.tipsDarija : lesson.tipsEn).map((tip, i) => <li key={i}>• {tip}</li>)}
          </ul>
        </div>
        <div className="grid gap-2 mt-4">
          {lesson.examples.map((ex, i) => (
            <div key={i} className="bg-paper rounded-2xl shadow-card px-4 py-3">
              <span className="font-black text-lg">{ex.fr}</span>
              <span className="font-semibold text-ink/70"> — {L(lang, ex.noteDarija, ex.noteEn)}</span>
            </div>
          ))}
          {lesson.pairs?.map((p, i) => (
            <div key={`p${i}`} className="bg-bubble rounded-2xl px-4 py-3 font-bold">
              {p.a} <span className="text-ink/65">vs</span> {p.b}
              <span className="block font-semibold text-ink/65 text-sm">{L(lang, p.darija, p.english)}</span>
            </div>
          ))}
        </div>
        <ChunkyButton className="mt-6 w-full" color="#12809A" onClick={() => setQuizId(lesson.id)}>
          ❓ {L(lang, "Quiz dyal had ders", "Quiz for this lesson")}
        </ChunkyButton>
      </div>
    );
  }
  return (
    <div className="pb-10">
      <button onClick={onExit} className="font-black text-ink/70 text-lg">← {t(lang, "home")}</button>
      <h2 className="text-3xl font-black mt-2">👄 Prononciation</h2>
      <p className="font-semibold text-ink/70 mt-1">
        {L(lang, "Bla sout: guide maktoub b les sons, les liaisons w les lettres muettes.", "No audio: a written guide to sounds, liaisons and silent letters.", "Sans son : un guide écrit des sons, des liaisons et des lettres muettes.")}
      </p>
      {onOpenReading && (
        <button type="button" onClick={onOpenReading} className="btn-chunky w-full mt-5 rounded-3xl p-4 text-left text-white" style={{ backgroundColor: "#118AB2" }}>
          <div className="text-3xl">📖</div>
          <div className="font-black text-lg mt-1">{L(lang, "Apprendre à lire · Nt3allem n9ra", "Learn to read French", "Apprendre à lire")}</div>
          <div className="font-bold text-white/85 text-sm">{L(lang, "Carte des sons, décodeur, mots pièges, homophones w textes b soutek.", "Sound map, decoder, tricky words, homophones and read-aloud texts.", "Carte des sons, décodeur, mots pièges, homophones et textes à voix haute.")}</div>
        </button>
      )}
      <div className="grid sm:grid-cols-2 gap-3 mt-5">
        {pronunciationLessons.map((l) => (
          <button key={l.id} type="button" onClick={() => setOpenId(l.id)} className="btn-chunky text-left bg-paper rounded-3xl p-4 shadow-card">
            <span className="text-4xl">{l.emoji}</span>
            <div className="font-black text-lg mt-2">{l.titleFr}</div>
            <div className="font-semibold text-ink/65 break-words">{L(lang, l.titleDarija, l.titleEn, pronunciationFr[l.id] ?? l.titleEn)}</div>
          </button>
        ))}
      </div>

      <h3 className="font-black text-2xl mt-8">📖 {L(lang, "9ra b sout 3ali (chunk b chunk)", "Read aloud (chunk by chunk)", "Lis à voix haute, morceau par morceau")}</h3>
      <p className="font-semibold text-ink/65 text-sm mt-1">
        {L(lang, "9iss bach yban chunk jdid, w 9rah b soutek. ‿ = liaison, w l7orof li ma katnet9ch mktoba f note.", "Tap to reveal each chunk and read it out loud. ‿ = liaison; silent letters are explained in the note.")}
      </p>
      <div className="bg-paper rounded-4xl shadow-card p-5 mt-3">
        <div className="flex flex-wrap gap-2">
          {read.chunks.map((c, i) => (
            <span key={i} className={`rounded-xl px-3 py-2 font-black text-lg transition ${i < revealed ? "bg-good" : "bg-ink/10 text-transparent select-none"}`}>
              {c}
            </span>
          ))}
        </div>
        {revealed >= read.chunks.length && (
          <div className="mt-4 font-semibold text-ink/75 anim-pop">
            <div>{read.liaisonMarks}</div>
            <div className="text-sm text-ink/65 mt-1">{L(lang, read.silentNoteDarija, read.silentNoteEn)}</div>
            <div className="mt-1">{L(lang, read.darija, read.english)}</div>
          </div>
        )}
        <div className="flex gap-2 mt-4">
          {revealed < read.chunks.length ? (
            <ChunkyButton className="flex-1" color="#12809A" onClick={() => setRevealed(revealed + 1)}>
              👆 {L(lang, "Chunk jdid", "Next chunk")}
            </ChunkyButton>
          ) : (
            <ChunkyButton className="flex-1" color="#12809A" onClick={() => { setReadIdx(readIdx + 1); setRevealed(0); }}>
              ➡️ {L(lang, "Jomla okhra", "Another sentence")}
            </ChunkyButton>
          )}
          <GhostButton onClick={() => setRevealed(0)}>↺</GhostButton>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Phrasebook ---------------- */

export function Phrasebook({
  lang,
  dialogues,
  favoritePhrases,
  onTogglePhrase,
  onExit,
}: {
  lang: HelpLang;
  dialogues: Dialogue[];
  favoritePhrases: string[];
  onTogglePhrase: (fr: string) => void;
  onExit: () => void;
}) {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("all");
  const q = normalizeFr(query);
  const all = useMemo(() => {
    const fromChunks = chunks.map((c) => ({ fr: c.fr, darija: c.darija, english: c.english, francais: c.francais ?? chunkFr[c.id] ?? c.fr, group: c.group }));
    const fromDialogues = dialogues.flatMap((d) => d.keyPhrases.map((k) => ({ ...k, francais: dialogueKeyPhraseFr[k.fr] ?? k.fr, group: "dialogues" })));
    const seen = new Set<string>();
    return [...fromChunks, ...fromDialogues].filter((p) => {
      const key = normalizeFr(p.fr);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [dialogues]);
  const groups = ["all", "favorites", ...Array.from(new Set(all.map((p) => p.group)))];
  const shown = all.filter(
    (p) =>
      (group === "all" || (group === "favorites" ? favoritePhrases.includes(p.fr) : p.group === group)) &&
      (q.length < 2 || normalizeFr(`${p.fr} ${p.darija} ${p.english} ${p.francais}`).includes(q)),
  );
  return (
    <div className="pb-10">
      <button onClick={onExit} className="font-black text-ink/70 text-lg">← {t(lang, "home")}</button>
      <h2 className="text-3xl font-black mt-2">📌 Phrasebook</h2>
      <p className="font-semibold text-ink/70 mt-1">
        {all.length} {L(lang, "jomal jahza l lhudra. ⭐ bach tkhali li bghiti.", "ready sentences for speaking. ⭐ to keep the ones you love.", "phrases prêtes pour parler. ⭐ pour garder tes préférées.")}
      </p>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={`🔎 ${L(lang, "9alleb b français, darija wla english…", "Search French, Darija or English…", "Chercher en français simple…")}`} aria-label="Search phrases"
        className="mt-4 w-full rounded-2xl border-[3px] border-ink/15 bg-paper px-5 py-3.5 text-lg font-bold outline-none focus:border-sky2"
      />
      <div className="flex gap-2 mt-3 overflow-x-auto no-scrollbar pb-1">
        {groups.map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => setGroup(g)}
            className={`shrink-0 rounded-full px-4 py-2 font-extrabold capitalize ${group === g ? "bg-ink text-cream" : "bg-paper text-ink/70 shadow-card"}`}
          >
            {g === "all" ? "🌍 Tout" : g === "favorites" ? "⭐ Favorites" : `${CHUNK_GROUP_META[g]?.emoji ?? "🧱"} ${CHUNK_GROUP_META[g]?.label ?? g}`}
          </button>
        ))}
      </div>
      <button type="button" onClick={() => window.print()} className="no-print mt-3 font-black text-ink/65 underline">🖨️ {L(lang, "Tbe3 phrasebook", "Print phrasebook", "Imprimer les phrases")}</button>
      <div className="grid gap-2 mt-4 print-area">
        {shown.map((p) => (
          <div key={p.fr} className="bg-paper rounded-2xl shadow-card px-4 py-3 flex items-start gap-3">
            <div className="flex-1 min-w-0">
              <div className="font-black text-lg">🇫🇷 {p.fr}</div>
              <div className="font-semibold text-ink/70 break-words">{L(lang, p.darija, p.english, p.francais)}</div>
            </div>
            <button
              type="button"
              aria-label="Favorite"
              onClick={() => onTogglePhrase(p.fr)}
              className={`text-2xl ${favoritePhrases.includes(p.fr) ? "" : "opacity-30 grayscale"}`}
            >
              ⭐
            </button>
          </div>
        ))}
        {shown.length === 0 && <p className="font-bold text-ink/65 text-center py-8">🦊 {L(lang, "Ma l9ina walo.", "Nothing found.", "Rien trouvé.")}</p>}
      </div>
    </div>
  );
}

/* ---------------- Stories ---------------- */

export function StoriesSection({
  lang,
  progress,
  onOpen,
  onExit,
}: {
  lang: HelpLang;
  progress: Record<string, { best: number; done: boolean }>;
  onOpen: (s: Story) => void;
  onExit: () => void;
}) {
  return (
    <div className="pb-10">
      <button onClick={onExit} className="font-black text-ink/70 text-lg">← {t(lang, "home")}</button>
      <h2 className="text-3xl font-black mt-2">📖 Histoires</h2>
      <p className="font-semibold text-ink/70 mt-1">
        {L(lang, "12 histoire 3la hyat Amine f Paris — lkhedma, lbanka, ssakan, shab… w Khaoula! 9iss kelma s3iba bach tchouf tarjama.", "12 stories from Amine's Paris life — work, bank, housing, friends… and Khaoula! Tap a hard word for its translation.", "12 histoires de la vie d'Amine à Paris : le travail, la banque, le logement, les amis… et Khaoula ! Touche un mot difficile pour voir l'explication simple.")}
      </p>
      <div className="grid gap-3 mt-5">
        {stories.map((s, i) => {
          const p = progress[s.id];
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => onOpen(s)}
              className="btn-chunky text-left bg-paper rounded-3xl p-4 shadow-card border-l-8 flex items-center gap-4"
              style={{ borderLeftColor: s.color }}
            >
              <span className="text-5xl">{s.emoji}</span>
              <span className="flex-1 min-w-0">
                <span className="block font-black text-lg">{i + 1}. {s.titleFr}</span>
                <span className="block font-semibold text-ink/65">{L(lang, s.titleDarija, s.titleEn, "Histoire en français facile")}</span>
                {p?.done && <span className="block font-extrabold text-leafdark">✓ {p.best}%</span>}
              </span>
              {p?.done ? <Stars n={starsForScore(p.best)} size="text-base" /> : <span className="text-2xl">▶️</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function StoryPlayer({
  story,
  lang,
  favoritePhrases,
  onTogglePhrase,
  onFinish,
  onExit,
}: {
  story: Story;
  lang: HelpLang;
  favoritePhrases: string[];
  onTogglePhrase: (fr: string) => void;
  onFinish: Finish;
  onExit: () => void;
}) {
  const [phase, setPhase] = useState<"read" | "quiz" | "done">("read");
  const [tapped, setTapped] = useState<{ word: string; darija: string; english: string } | null>(null);
  const [qIdx, setQIdx] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);

  const glossaryMap = useMemo(() => {
    const map = new Map<string, { word: string; darija: string; english: string }>();
    for (const g of story.glossary) map.set(normalizeFr(g.word), g);
    return map;
  }, [story]);

  const renderParagraph = (para: string, pi: number) => (
    <p key={pi} className="text-[17px] sm:text-lg leading-[1.75] font-medium break-words">
      {para.split(/(\s+)/).map((token, i) => {
        const clean = normalizeFr(token);
        const g = clean ? glossaryMap.get(clean) : undefined;
        if (!g) return <span key={i}>{token}</span>;
        return (
          <button
            key={i}
            type="button"
            onClick={() => setTapped(g)}
            className="font-black underline decoration-dotted decoration-sky2 decoration-2 underline-offset-4"
          >
            {token}
          </button>
        );
      })}
    </p>
  );

  if (phase === "done") {
    const pct = Math.round((correct / story.questions.length) * 100);
    const xp = correct * 10 + 20;
    return (
      <div className="anim-pop pb-10">
        {pct >= 70 && <Confetti />}
        <div className="text-center py-4">
          <div className="text-8xl anim-bounce-soft">{story.emoji}</div>
          <h2 className="text-3xl font-black mt-3">{story.titleFr}</h2>
          <div className="mt-2"><Stars n={starsForScore(pct)} size="text-3xl" /></div>
          <p className="font-bold text-ink/80 mt-2">{correct}/{story.questions.length} ({pct}%) · +{xp} XP ⭐</p>
        </div>
        <h3 className="font-black text-xl mt-4">📌 {t(lang, "keyPhrases")}</h3>
        <div className="grid gap-2 mt-3">
          {story.keyPhrases.map((kp) => (
            <div key={kp.fr} className="bg-paper rounded-2xl shadow-card px-4 py-3 flex items-start gap-3">
              <div className="flex-1">
                <span className="font-black">🇫🇷 {kp.fr}</span>
                <span className="block font-semibold text-ink/70 break-words">{L(lang, kp.darija, kp.english, dialogueKeyPhraseFr[kp.fr] ?? "Phrase à garder pour parler.")}</span>
              </div>
              <button type="button" aria-label="Favorite" onClick={() => onTogglePhrase(kp.fr)} className={`text-2xl ${favoritePhrases.includes(kp.fr) ? "" : "opacity-30 grayscale"}`}>⭐</button>
            </div>
          ))}
        </div>
        <ChunkyButton className="mt-6 w-full" color={story.color} onClick={() => onFinish({ pct, xp })}>
          {t(lang, "continue")} →
        </ChunkyButton>
      </div>
    );
  }

  if (phase === "quiz") {
    const q = story.questions[qIdx];
    return (
      <div className="pb-10">
        <div className="flex items-center gap-3 mb-3">
          <button onClick={onExit} className="text-2xl font-black text-ink/65 min-w-[44px] min-h-[44px]" aria-label="Exit">✕</button>
          <div className="flex-1"><ProgressBar value={qIdx / story.questions.length} color={story.color} /></div>
          <span className="font-black text-ink/65">{qIdx + 1}/{story.questions.length}</span>
        </div>
        <div className="bg-paper rounded-4xl shadow-card p-5 mt-4 anim-slide-up" key={qIdx}>
          <p className="font-black text-xl">{q.q}</p>
          <div className="grid gap-2.5 mt-5">
            {q.options.map((opt, i) => (
              <button
                key={i}
                type="button"
                disabled={picked !== null}
                onClick={() => {
                  setPicked(i);
                  if (i === q.answer) setCorrect((c) => c + 1);
                }}
                className={`btn-chunky text-left rounded-2xl border-[3px] px-4 sm:px-5 py-3.5 font-extrabold text-base sm:text-lg break-words min-h-[52px] ${
                  picked !== null && i === q.answer ? "border-leaf bg-good" : picked === i ? "border-coral bg-bad anim-shake" : "border-ink/10 bg-paper hover:border-sky2"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
          {picked !== null && (
            <div className={`mt-4 rounded-2xl px-4 py-3 font-bold anim-pop ${picked === q.answer ? "bg-good" : "bg-bad text-bad"}`}>
              🦊 {L(lang, q.whyDarija, q.whyEn, `La bonne réponse : « ${q.options[q.answer]} ». C'est dans l'histoire.`)}
            </div>
          )}
        </div>
        {picked !== null && (
          <ChunkyButton className="mt-4 w-full" color={story.color} onClick={() => {
            setPicked(null);
            if (qIdx + 1 >= story.questions.length) setPhase("done");
            else setQIdx(qIdx + 1);
          }}>
            {t(lang, "continue")} →
          </ChunkyButton>
        )}
      </div>
    );
  }

  return (
    <div className="pb-10">
      <button onClick={onExit} className="font-black text-ink/70 text-lg">← Histoires</button>
      <div className="rounded-4xl p-5 mt-3 text-white shadow-card" style={{ backgroundColor: story.color }}>
        <span className="text-6xl">{story.emoji}</span>
        <h2 className="font-black text-3xl mt-2">{story.titleFr}</h2>
        <div className="font-bold text-white/90">{L(lang, story.titleDarija, story.titleEn, "Lis doucement. Touche les mots difficiles.")}</div>
      </div>
      <p className="font-semibold text-ink/65 text-sm mt-3">👆 {L(lang, "9iss kelma b no9at bach tchouf tarjama.", "Tap a dotted word to see its translation.", "Touche un mot avec des points pour voir l'explication simple.")}</p>
      <div className="bg-paper rounded-4xl shadow-card p-4 sm:p-5 mt-2 space-y-4">
        {story.paragraphs.map(renderParagraph)}
      </div>
      {tapped && (
        <div className="fixed bottom-24 md:bottom-8 left-1/2 -translate-x-1/2 z-40 bg-ink text-cream rounded-3xl px-5 py-3 shadow-card anim-pop max-w-[92vw] text-center">
          <span className="font-black text-lg">{tapped.word}</span>
          <span className="font-semibold"> — {L(lang, tapped.darija, tapped.english, storyGlossaryFr[tapped.word] ?? tapped.english)}</span>
          <button type="button" onClick={() => setTapped(null)} className="ml-3 font-black" aria-label="Close">✕</button>
        </div>
      )}
      <div className="bg-bubble rounded-3xl p-4 mt-4">
        <h3 className="font-black">📚 Glossaire</h3>
        <div className="grid sm:grid-cols-2 gap-x-4 gap-y-1 mt-2 font-semibold">
          {story.glossary.map((g) => (
            <div key={g.word} className="break-words"><span className="font-black">{g.word}</span> — {L(lang, g.darija, g.english, storyGlossaryFr[g.word] ?? g.english)}</div>
          ))}
        </div>
      </div>
      <ChunkyButton className="mt-6 w-full" color={story.color} onClick={() => setPhase("quiz")}>
        ❓ {L(lang, "As2ila 3la l'histoire", "Questions about the story", "Questions sur l'histoire")}
      </ChunkyButton>
    </div>
  );
}

/* ---------------- Methods: trois temps, shadowing, missions ---------------- */

export function MethodsSection({
  lang,
  state,
  today,
  onMission,
  onFinish,
  onExit,
}: {
  lang: HelpLang;
  state: ProgressState;
  today: string;
  onMission: (missionId: string, xp: number) => void;
  onFinish: (id: string, r: { pct: number; xp: number }) => void;
  onExit: () => void;
}) {
  const [tab, setTab] = useState<"trois" | "shadow" | "missions">("trois");
  const [gameKey, setGameKey] = useState<number | null>(null);
  const [shadowIdx, setShadowIdx] = useState(0);
  const [revealed, setRevealed] = useState(0);
  const [shadowDone, setShadowDone] = useState(0);

  const troisQuestions = useMemo<McQuestion[]>(() => {
    if (gameKey === null) return [];
    return shuffle(threeTenses).slice(0, 10).map((item) => {
      const forms = [
        { label: "présent", text: item.present },
        { label: "passé composé", text: item.passeCompose },
        { label: "futur simple", text: item.futurSimple },
      ];
      const from = Math.floor(Math.random() * 3);
      let to = Math.floor(Math.random() * 3);
      if (to === from) to = (to + 1) % 3;
      const answer = forms[to].text;
      const wrong = forms.filter((_, i) => i !== to).map((f) => f.text);
      const other = shuffle(threeTenses.filter((x) => x.id !== item.id))[0];
      return {
        prompt: `⏰ ${forms[from].label} → ${forms[to].label}`,
        sub: `« ${forms[from].text} »`,
        options: shuffle([answer, ...wrong, to === 0 ? other.present : to === 1 ? other.passeCompose : other.futurSimple]),
        answer,
        whyDarija: `${item.darija} — présent: ${item.present} · passé: ${item.passeCompose} · futur: ${item.futurSimple}`,
        whyEn: `${item.english} — present: ${item.present} · past: ${item.passeCompose} · future: ${item.futurSimple}`,
        whyFr: `Présent : ${item.present} · Passé : ${item.passeCompose} · Futur : ${item.futurSimple}`,
      };
    });
  }, [gameKey]);

  if (gameKey !== null) {
    return <McQuiz key={gameKey} questions={troisQuestions} lang={lang} emoji="⏰" color="#7C5CBF" onFinish={(r) => onFinish("trois-temps", r)} onExit={() => setGameKey(null)} />;
  }

  const shadow = shadowingSentences[shadowIdx % shadowingSentences.length];
  return (
    <div className="pb-10">
      <button onClick={onExit} className="font-black text-ink/70 text-lg">← {t(lang, "home")}</button>
      <h2 className="text-3xl font-black mt-2">🧠 Méthodes</h2>
      <div className="flex gap-2 mt-4 overflow-x-auto no-scrollbar pb-1">
        {([
          ["trois", "⏰ Trois temps"],
          ["shadow", "🗣️ Shadowing"],
          ["missions", "🎯 Missions"],
        ] as const).map(([id, label]) => (
          <button key={id} type="button" onClick={() => setTab(id)} className={`shrink-0 rounded-full px-4 py-2 font-extrabold ${tab === id ? "bg-ink text-cream" : "bg-paper text-ink/70 shadow-card"}`}>
            {label}
          </button>
        ))}
      </div>

      {tab === "trois" && (
        <div className="mt-4">
          <Mascot lang={lang} line={L(lang, "Nafs ljomla f 3 azmina: présent, passé composé, futur simple!", "The same sentence in 3 tenses: present, passé composé, futur simple!")} />
          <div className="grid gap-2 mt-5">
            {threeTenses.slice(0, 3).map((item) => (
              <div key={item.id} className="bg-paper rounded-3xl shadow-card px-4 py-3 font-semibold">
                <div>🟢 {item.present}</div>
                <div>🔵 {item.passeCompose}</div>
                <div>🟠 {item.futurSimple}</div>
                <div className="text-ink/65 text-sm mt-1">{L(lang, item.darija, item.english)}</div>
              </div>
            ))}
          </div>
          <ChunkyButton className="mt-6 w-full" color="#7C5CBF" onClick={() => setGameKey(Date.now())}>
            ⏰ {L(lang, "L3ab: baddel zzaman (10 as2ila)", "Play: change the tense (10 questions)")}
          </ChunkyButton>
        </div>
      )}

      {tab === "shadow" && (
        <div className="mt-4">
          <p className="font-semibold text-ink/70">
            {L(lang, "Shadowing b nass: 9ra chunk, 3awdo b soutek b nafs rythme, w kammel. Bla sout dyal app — soutek nta howa lmohem!", "Text shadowing: read a chunk, repeat it aloud with the same rhythm, keep going. No app voice — your voice is the point!")}
          </p>
          <div className="bg-paper rounded-4xl shadow-card p-5 mt-3">
            <div className="font-extrabold text-ink/65 text-sm">🎯 {L(lang, shadow.focusDarija, shadow.focusEn)}</div>
            <div className="flex flex-wrap gap-2 mt-3">
              {shadow.chunks.map((c, i) => (
                <span key={i} className={`rounded-xl px-3 py-2 font-black text-lg transition ${i < revealed ? "bg-good" : "bg-ink/10 text-transparent select-none"}`}>{c}</span>
              ))}
            </div>
            {revealed >= shadow.chunks.length && (
              <div className="mt-4 font-semibold text-ink/75 anim-pop">
                <div className="font-black text-lg">{shadow.full}</div>
                <div>{L(lang, shadow.darija, shadow.english)}</div>
                <div className="mt-2">🗣️ {L(lang, "Daba 9olha kamla b sout 3ali, 3 marrat, b sor3a!", "Now say it all out loud, 3 times, faster each time!")}</div>
              </div>
            )}
            <div className="flex gap-2 mt-4">
              {revealed < shadow.chunks.length ? (
                <ChunkyButton className="flex-1" color="#12809A" onClick={() => setRevealed(revealed + 1)}>👆 Chunk</ChunkyButton>
              ) : (
                <ChunkyButton className="flex-1" color="#178A4C" onClick={() => {
                  const doneCount = shadowDone + 1;
                  setShadowDone(doneCount);
                  setShadowIdx(shadowIdx + 1);
                  setRevealed(0);
                  if (doneCount >= 5) onFinish("shadowing", { pct: 100, xp: 40 });
                }}>
                  ✓ {L(lang, `Salit (${shadowDone + 1}/5)`, `Done (${shadowDone + 1}/5)`)}
                </ChunkyButton>
              )}
              <GhostButton onClick={() => setRevealed(0)}>↺</GhostButton>
            </div>
          </div>
        </div>
      )}

      {tab === "missions" && (
        <div className="mt-4">
          <p className="font-semibold text-ink/70">
            {L(lang, "Missions dyal immersion f lhayat lha9i9iya. Dir wa7da lyoum w 3allem 3liha!", "Real-life immersion missions. Do one today and tick it off!")}
          </p>
          <div className="grid gap-2.5 mt-4">
            {missions.map((m) => {
              const doneToday = state.missionsDone[m.id] === today;
              return (
                <div key={m.id} className={`rounded-3xl shadow-card px-4 py-3 flex items-start gap-3 ${doneToday ? "bg-good" : "bg-paper"}`}>
                  <span className="text-4xl">{m.emoji}</span>
                  <div className="flex-1">
                    <div className="font-black">{L(lang, m.titleDarija, m.titleEn)}</div>
                    <div className="font-semibold text-ink/65 text-sm">{L(lang, m.detailDarija, m.detailEn)}</div>
                    <div className="font-extrabold text-leafdark text-sm mt-0.5">+{m.xp} XP</div>
                  </div>
                  <button
                    type="button"
                    disabled={doneToday}
                    onClick={() => onMission(m.id, m.xp)}
                    className={`btn-chunky rounded-2xl px-4 py-2 font-extrabold text-white ${doneToday ? "bg-leaf opacity-60" : "bg-leaf"}`}
                  >
                    {doneToday ? "✓" : L(lang, "Salit!", "Done!")}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- Placement + DELF + conjugation drill ---------------- */

export function PlacementTest({
  lang,
  onFinish,
  onExit,
}: {
  lang: HelpLang;
  onFinish: (r: { correct: number; total: number }) => void;
  onExit: () => void;
}) {
  const [idx, setIdx] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const q = placementQuestions[idx];
  if (done) {
    const suggestion =
      correct <= 5
        ? L(lang, "Bda mn lawal: Salutations → Se présenter. Tri9 maftou7 lik!", "Start from the beginning: Greetings → Introducing yourself. The path is open!")
        : correct <= 9
          ? L(lang, "Niveau mzyan! Fta7na lik tri9 hta catégorie 7. Kammel mn Famille w Nourriture.", "Good level! We unlocked the path up to unit 7. Continue from Family & Food.")
          : correct <= 12
            ? L(lang, "Qrib l A1 kamel! Fta7na lik hta catégorie 13. Rakkez 3la passé composé w mohadatat.", "Almost full A1! Unlocked up to unit 13. Focus on passé composé and conversations.")
            : L(lang, "A1 9rib kamel! Fta7na lik tri9 kamel. Daba histoires, oral w DELF mock!", "Nearly complete A1! The whole path is unlocked. Now stories, oral French and the DELF mock!");
    return (
      <SessionResult
        lang={lang}
        emoji="🧭"
        title={L(lang, "Natijat test niveau", "Placement result", "Ton niveau")}
        lines={[`${correct}/${placementQuestions.length}`, suggestion]}
        xp={correct * 5 + 10}
        celebrate={correct >= 10}
        onDone={() => onFinish({ correct, total: placementQuestions.length })}
      />
    );
  }
  if (!q) return null;
  return (
    <div className="pb-10">
      <div className="flex items-center gap-3 mb-3">
        <button onClick={onExit} className="text-2xl font-black text-ink/65 min-w-[44px] min-h-[44px]" aria-label="Exit">✕</button>
        <div className="flex-1"><ProgressBar value={idx / placementQuestions.length} color="#9A7200" /></div>
        <span className="font-black text-ink/65">{idx + 1}/{placementQuestions.length}</span>
      </div>
      <h2 className="text-2xl font-black">🧭 {L(lang, "Test dyal niveau", "Placement test", "Test de niveau")}</h2>
      <div className="bg-paper rounded-4xl shadow-card p-5 mt-4 anim-slide-up" key={idx}>
        <p className="font-black text-xl">{q.q}</p>
        <div className="grid gap-2.5 mt-5">
          {q.options.map((opt, i) => (
            <button
              key={i}
              type="button"
              disabled={picked !== null}
              onClick={() => {
                setPicked(i);
                if (i === q.answer) setCorrect((c) => c + 1);
              }}
              className={`btn-chunky text-left rounded-2xl border-[3px] px-4 sm:px-5 py-3.5 font-extrabold text-base sm:text-lg break-words min-h-[52px] ${
                picked !== null && i === q.answer ? "border-leaf bg-good" : picked === i ? "border-coral bg-bad anim-shake" : "border-ink/10 bg-paper hover:border-sky2"
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>
      {picked !== null && (
        <ChunkyButton className="mt-4 w-full" color="#9A7200" onClick={() => {
          setPicked(null);
          if (idx + 1 >= placementQuestions.length) setDone(true);
          else setIdx(idx + 1);
        }}>
          {t(lang, "continue")} →
        </ChunkyButton>
      )}
    </div>
  );
}

export function DelfMock({ lang, onFinish, onExit }: { lang: HelpLang; onFinish: Finish; onExit: () => void }) {
  const [phase, setPhase] = useState<"read" | "quiz" | "write" | "done">("read");
  const [text, setText] = useState("");
  const [checked, setChecked] = useState<boolean[]>([]);
  const [showModel, setShowModel] = useState(false);
  const [correct, setCorrect] = useState(0);

  if (phase === "quiz") {
    return (
      <McQuiz
        questions={delfMock.readingQuestions.map((q) => ({ prompt: q.q, options: q.options, answer: q.options[q.answer], whyDarija: q.whyDarija, whyEn: q.whyEn }))}
        lang={lang}
        emoji="🎓"
        color="#118AB2"
        onFinish={(r) => {
          setCorrect(Math.round((r.pct / 100) * delfMock.readingQuestions.length));
          setPhase("write");
        }}
        onExit={onExit}
      />
    );
  }
  if (phase === "done") {
    const pct = Math.round((correct / delfMock.readingQuestions.length) * 100);
    return (
      <SessionResult
        lang={lang}
        emoji="🎓"
        title="DELF A1 — Lecture + Écriture"
        lines={[
          `${L(lang, "Lecture", "Reading")}: ${correct}/${delfMock.readingQuestions.length} (${pct}%)`,
          L(lang, "L'écriture t9ayyemat b rassek m3a checklist w modèle.", "Writing was self-checked with the checklist and model."),
        ]}
        xp={correct * 10 + 30}
        celebrate={pct >= 60}
        onDone={() => onFinish({ pct, xp: correct * 10 + 30 })}
      />
    );
  }
  return (
    <div className="pb-10">
      <button onClick={onExit} className="font-black text-ink/70 text-lg">← {t(lang, "home")}</button>
      <h2 className="text-3xl font-black mt-2">🎓 DELF A1</h2>
      <p className="font-semibold text-ink/70 mt-1">
        {L(lang, "Mock test ghir Lecture + Écriture (bla écoute w bla oral, hit ma kaynach sout).", "Mock test: Reading + Writing only (no listening/speaking — there is no audio).", "Examen blanc : lecture et écriture seulement, sans écoute ni oral.")}
      </p>
      {phase === "read" && (
        <>
          <div className="bg-paper rounded-4xl shadow-card p-5 mt-4">
            <h3 className="font-black text-xl">{delfMock.titleFr}</h3>
            <p className="text-lg leading-relaxed font-medium mt-3 whitespace-pre-line">{delfMock.readingText}</p>
          </div>
          <ChunkyButton className="mt-6 w-full" color="#118AB2" onClick={() => setPhase("quiz")}>
            ❓ {L(lang, "As2ila 3la nass", "Questions on the text")}
          </ChunkyButton>
        </>
      )}
      {phase === "write" && (
        <>
          <div className="bg-paper rounded-4xl shadow-card p-5 mt-4">
            <h3 className="font-black text-xl">✍️ {L(lang, "Écriture", "Writing")}</h3>
            <p className="font-semibold text-ink/80 mt-2">{L(lang, delfMock.writingPromptDarija, delfMock.writingPromptEn)}</p>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={7}
              placeholder="Bonjour, je m'appelle…"
              className="mt-4 w-full rounded-2xl border-[3px] border-ink/15 bg-cream/60 px-4 py-3 text-lg font-semibold outline-none focus:border-sky2"
            />
            <div className="text-sm font-bold text-ink/65 mt-1">{text.trim() ? text.trim().split(/\s+/).length : 0} {t(lang, "words")}</div>
          </div>
          <div className="bg-bubble rounded-3xl p-4 mt-4">
            <h4 className="font-black">✅ Checklist</h4>
            <div className="grid gap-2 mt-2">
              {(lang === "darija" ? delfMock.writingChecklistDarija : delfMock.writingChecklistEn).map((item, i) => (
                <label key={i} className="flex items-start gap-2 font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={!!checked[i]}
                    onChange={() => setChecked((c) => { const n = [...c]; n[i] = !n[i]; return n; })}
                    className="mt-1 w-5 h-5 accent-[#178A4C]"
                  />
                  {item}
                </label>
              ))}
            </div>
          </div>
          {showModel ? (
            <div className="bg-paper rounded-3xl shadow-card p-4 mt-4 anim-pop">
              <h4 className="font-black">📌 {L(lang, "Modèle dyal jawb", "Model answer")}</h4>
              <p className="font-medium mt-2 whitespace-pre-line">{delfMock.modelAnswer}</p>
            </div>
          ) : (
            <GhostButton className="mt-4 w-full" onClick={() => setShowModel(true)}>
              👀 {L(lang, "Chouf modèle (ba3d ma tkteb!)", "See the model (after writing!)")}
            </GhostButton>
          )}
          <ChunkyButton className="mt-4 w-full" color="#118AB2" onClick={() => setPhase("done")}>
            🎓 {L(lang, "Sali l'examen", "Finish the exam")}
          </ChunkyButton>
        </>
      )}
    </div>
  );
}

export function ConjugationDrill({ lang, onFinish, onExit, onMistake }: { lang: HelpLang; level?: LearnerLevel; onFinish: Finish; onExit: () => void; onMistake?: (m: { prompt: string; yourAnswer: string; correct: string }) => void }) {
  const [mode, setMode] = useState<"mc" | "typing">("mc");
  const [round, setRound] = useState(0);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const drill = useMemo(() => generateConjugationDrill(12), [round]);
  const questions = useMemo<McQuestion[]>(
    () =>
      drill.map((q) => ({
        prompt: `🔤 ${q.prompt}`,
        sub: L(lang, "Khtar lforme s7i7a", "Choose the correct form", "Choisis la bonne forme"),
        options: q.options,
        answer: q.answer,
        whyDarija: `Lforme s7i7a hiya « ${q.answer} ».`,
        whyEn: `The correct form is "${q.answer}".`,
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [drill],
  );

  const toggle = (
    <div className="grid grid-cols-2 gap-2 mb-4">
      <button
        type="button"
        onClick={() => { setMode("mc"); setRound((r) => r + 1); }}
        className={`btn-chunky rounded-2xl py-3 font-black ${mode === "mc" ? "bg-ink text-cream" : "bg-paper shadow-card"}`}
      >
        🔘 {L(lang, "Options", "Multiple choice")}
      </button>
      <button
        type="button"
        onClick={() => { setMode("typing"); setRound((r) => r + 1); }}
        className={`btn-chunky rounded-2xl py-3 font-black ${mode === "typing" ? "bg-ink text-cream" : "bg-paper shadow-card"}`}
      >
        ⌨️ {L(lang, "Kteb lforme", "Type the form")}
      </button>
    </div>
  );

  if (mode === "typing") {
    return (
      <div>
        {toggle}
        <ConjugationTyping key={round} lang={lang} drill={drill} onFinish={onFinish} onExit={onExit} onMistake={onMistake} />
      </div>
    );
  }
  return (
    <div>
      {toggle}
      <McQuiz key={round} questions={questions} lang={lang} emoji="🔤" color="#C62F3B" onFinish={onFinish} onExit={onExit} onMistake={onMistake} />
    </div>
  );
}

/** Typing variant: recall the conjugated form with no options (accent-tolerant). */
function ConjugationTyping({
  lang,
  drill,
  onFinish,
  onExit,
  onMistake,
}: {
  lang: HelpLang;
  drill: ReturnType<typeof generateConjugationDrill>;
  onFinish: Finish;
  onExit: () => void;
  onMistake?: (m: { prompt: string; yourAnswer: string; correct: string }) => void;
}) {
  const [idx, setIdx] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [typed, setTyped] = useState("");
  const [result, setResult] = useState<boolean | null>(null);
  const [done, setDone] = useState(false);
  const q = drill[idx];
  const pct = drill.length ? Math.round((correct / drill.length) * 100) : 100;
  const xp = correct * 12 + 10;

  if (done || !q) {
    return (
      <SessionResult
        lang={lang}
        emoji="⌨️"
        title={L(lang, "Conjugaison b lktaba", "Conjugation typing", "Conjugaison écrite")}
        lines={[`${correct}/${drill.length} (${pct}%)`]}
        xp={xp}
        celebrate={pct >= 70}
        onDone={() => onFinish({ pct, xp })}
      />
    );
  }

  const submit = () => {
    if (!typed.trim() || result !== null) return;
    const ok = checkTyped(typed, q.answer).correct;
    setResult(ok);
    if (ok) setCorrect((c) => c + 1);
    else onMistake?.({ prompt: q.prompt, yourAnswer: typed, correct: q.answer });
  };

  return (
    <div className="pb-10">
      <div className="flex items-center gap-3 mb-3">
        <button type="button" onClick={onExit} className="text-2xl font-black text-ink/65 min-w-[44px] min-h-[44px]" aria-label="Exit">✕</button>
        <div className="flex-1"><ProgressBar value={idx / drill.length} color="#C62F3B" /></div>
        <span className="font-black text-ink/65">{idx + 1}/{drill.length}</span>
      </div>
      <div className="bg-paper rounded-4xl shadow-card p-5 mt-4 anim-slide-up" key={idx}>
        <p className="font-black text-3xl leading-snug">🔤 {q.prompt}</p>
        <p className="font-semibold text-ink/70 mt-1">
          {L(lang, "Kteb lforme kamla (bla accents? ma chi mouchkil)", "Type the full form (no accents? no problem)")}
        </p>
        <input
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") submit(); }}
          placeholder={L(lang, "Lforme… bhal: suis allé", "The form… e.g. suis allé")}
          autoCapitalize="none"
          autoCorrect="off"
          disabled={result !== null}
          className="mt-5 w-full rounded-2xl border-[3px] border-ink/15 bg-cream/60 px-5 py-4 text-xl font-extrabold outline-none focus:border-sky2"
        />
        {result !== null && (
          <div className={`mt-4 rounded-2xl px-4 py-3 font-bold anim-pop ${result ? "bg-good" : "bg-bad text-bad"}`}>
            {result ? "🎉 " : "🦊 "}
            {L(lang, `Lforme s7i7a hiya « ${q.answer} ».`, `The correct form is "${q.answer}".`)}
          </div>
        )}
      </div>
      {result === null ? (
        <ChunkyButton className="mt-4 w-full" color="#C62F3B" disabled={!typed.trim()} onClick={submit}>
          {t(lang, "check")}
        </ChunkyButton>
      ) : (
        <ChunkyButton
          className="mt-4 w-full"
          color="#C62F3B"
          onClick={() => {
            setTyped("");
            setResult(null);
            if (idx + 1 >= drill.length) setDone(true);
            else setIdx(idx + 1);
          }}
        >
          {t(lang, "continue")} →
        </ChunkyButton>
      )}
    </div>
  );
}
