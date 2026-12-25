"use client";

import { useMemo, useState } from "react";
import type { Dialogue, HelpLang } from "../lib/types";
import { checkTyped, normalizeFr, shuffle } from "../lib/evaluate";
import { darijaAr, pick, t } from "../lib/i18n";
import { personalize } from "../lib/identity";
import { chunkFr, oralFr, pronunciationFr } from "../data/fr-explain";
import { dialogueKeyPhraseFr } from "../data/dialogue-fr";
import { Btn, Card, Confetti, Empty, Field, Heading, Mascot, Meta, Panel, PanelTitle, Pill, Progress, Row, Segmented, Stars, Tabs } from "./ui";
import { SessionResult } from "./PhraseBank";
import { chunks, generateOralQuiz, oralEntries } from "../data/oral";
import { oralLessons } from "../data/lessons-expand";
import { pronunciationLessons, readAloudSentences } from "../data/pronunciation";
import { stories, type Story } from "../data/stories";
import { delfMock, missions, placementQuestions, shadowingSentences, threeTenses } from "../data/methods";
import { generateConjugationDrill } from "../data/verbs";
import { starsForScore, type ProgressState } from "../lib/storage";
import { atMostLevel, chunkLevel, difficultyFor, oralLevel, sortByLevel, type LearnerLevel } from "../lib/level";
import { lookupWord, type LookupResult } from "../lib/lookup";
import { AddToDictionaryButton } from "./Dictionary";
import { inputFromLookup } from "../lib/dictionary";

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
  onFinish,
  onExit,
  onMistake,
}: {
  questions: McQuestion[];
  lang: HelpLang;
  emoji: string;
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
        <Btn variant="icon" onClick={onExit} aria-label="Exit">✕</Btn>
        <div className="flex-1"><Progress value={idx / questions.length} /></div>
        <span className="font-semibold text-muted">{idx + 1}/{questions.length}</span>
      </div>
      <Panel className="mt-4 anim-slide-up" key={idx}>
        <p className="font-semibold text-2xl leading-snug">{q.prompt}</p>
        {q.sub && <p className="font-semibold text-muted mt-1">{q.sub}</p>}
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
                className={`text-left rounded-2xl border px-4 sm:px-5 py-3.5 font-semibold text-base sm:text-lg break-words min-h-[52px] ${
                  picked && isAnswer
                    ? "border-leaf bg-good"
                    : picked && isPicked
                      ? "border-coral bg-bad anim-shake"
                      : "border-line bg-surface2 hover:border-muted"
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>
        {picked && (
          <div className={`mt-4 rounded-2xl px-4 py-3 font-semibold anim-pop ${picked === q.answer ? "bg-good" : "bg-bad text-bad"}`}>
            {picked === q.answer ? "🎉 " : "🦊 "}
            {L(lang, q.whyDarija, q.whyEn, q.whyFr)}
            {picked !== q.answer && <div className="mt-1">{t(lang, "correctAnswer")}: {q.answer}</div>}
          </div>
        )}
      </Panel>
      {picked && (
        <Btn variant="primary"
          className="mt-4 w-full"
          onClick={() => {
            setPicked(null);
            if (idx + 1 >= questions.length) setDone(true);
            else setIdx(idx + 1);
          }}
        >
          {t(lang, "continue")} →
        </Btn>
      )}
    </div>
  );
}

/* ---------------- Français oral ---------------- */

const ORAL_SECTION_META: Record<string, { emoji: string; darija: string; english: string; francais: string }> = {
  contractions: { emoji: "🗜️", darija: "الاختصارات", english: "Contractions", francais: "Mots courts" },
  reductions: { emoji: "✂️", darija: "تقصير الكلمات", english: "Reductions", francais: "Sons rapides" },
  fillers: { emoji: "💭", darija: "كلمات التفكير", english: "Fillers", francais: "Petits mots pour réfléchir" },
  reactions: { emoji: "😲", darija: "ردود الفعل", english: "Reactions", francais: "Réactions" },
  accord: { emoji: "🤝", darija: "الاتفاق والاختلاف", english: "Agree / disagree", francais: "D'accord ou pas" },
  argot: { emoji: "😎", darija: "كلمات الشارع", english: "Friendly slang", francais: "Argot gentil" },
  verlan: { emoji: "🔄", darija: "قلب الكلمات (غير فهم)", english: "Verlan (recognize)", francais: "Verlan (comprendre)" },
  expressions: { emoji: "💬", darija: "العبارات", english: "Expressions", francais: "Expressions" },
  connecteurs: { emoji: "🔗", darija: "الروابط", english: "Connectors", francais: "Connecteurs" },
  quantite: { emoji: "⚖️", darija: "الكمية والقوة", english: "Quantity / intensity", francais: "Quantité" },
  temps: { emoji: "⏰", darija: "الوقت", english: "Time words", francais: "Le temps" },
};

const CHUNK_GROUP_META: Record<string, { emoji: string; label: string; darija: string }> = {
  salutations: { emoji: "👋", label: "Salutations", darija: "التحيات" },
  presentation: { emoji: "🙋", label: "Se présenter", darija: "التعريف بالنفس" },
  demander: { emoji: "🙏", label: "Demander poliment", darija: "الطلب بأدب" },
  accepter: { emoji: "✅", label: "Accepter", darija: "القبول" },
  refuser: { emoji: "🚫", label: "Refuser / s'excuser", darija: "الرفض والاعتذار" },
  excuses: { emoji: "😔", label: "Excuses", darija: "الاعتذار" },
  clarifier: { emoji: "❓", label: "Clarifier", darija: "التوضيح" },
  politesse: { emoji: "🎩", label: "Politesse", darija: "الأدب" },
  quotidien: { emoji: "🏠", label: "Quotidien", darija: "الحياة اليومية" },
  telephone: { emoji: "📞", label: "Téléphone", darija: "الهاتف" },
  travail: { emoji: "💼", label: "Travail", darija: "الخدمة" },
  entretien: { emoji: "🤝", label: "Entretien", darija: "مقابلة الخدمة" },
  banque: { emoji: "🏦", label: "Banque & papiers", darija: "البنك والوثائق" },
  logement: { emoji: "🔑", label: "Logement", darija: "السكن" },
  transport: { emoji: "🚆", label: "Transport & chemin", darija: "المواصلات والطريق" },
  courses: { emoji: "🛒", label: "Courses & marché", darija: "التقضية والسوق" },
  restaurant: { emoji: "🍽️", label: "Restaurant", darija: "المطعم" },
  sante: { emoji: "💊", label: "Santé & pharmacie", darija: "الصحة والصيدلية" },
  urgence: { emoji: "🚨", label: "Urgence & problème", darija: "الحالات المستعجلة" },
  "rendez-vous": { emoji: "📅", label: "Rendez-vous", darija: "المواعيد" },
  remercier: { emoji: "🙏", label: "Remercier", darija: "الشكر" },
  amis: { emoji: "👯", label: "Amis & inviter", darija: "الأصحاب والدعوة" },
  sentiments: { emoji: "❤️", label: "Sentiments", darija: "المشاعر" },
  opinions: { emoji: "💡", label: "Opinions", darija: "الآراء" },
  raconter: { emoji: "📖", label: "Raconter hier/demain", darija: "حكاية البارح وغدا" },
  association: { emoji: "🤲", label: "Association & aide", darija: "الجمعية والمساعدة" },
};

export function OralSection({ lang, level = "A1", onFinish, onExit, onMistake, onOpenPhrasebook, favoriteOral = [], onToggleOral, favoritePhrases = [], onTogglePhrase }: { lang: HelpLang; level?: LearnerLevel; onFinish: Finish; onExit: () => void; onMistake?: (m: { prompt: string; yourAnswer: string; correct: string }) => void; favoriteOral?: string[]; onToggleOral?: (id: string) => void; favoritePhrases?: string[]; onTogglePhrase?: (fr: string) => void; onOpenPhrasebook?: () => void }) {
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
    (showAllLevels || section === "favorites" || oralLevel(e) === level) &&
    (section === "all" || e.section === section || (section === "favorites" && favoriteOral.includes(e.id))) &&
    (q.length < 2 || normalizeFr(`${e.written} ${e.oral} ${e.darija} ${e.english} ${e.francais ?? ""} ${e.example ?? ""}`).includes(q))), oralLevel, level);
  const shownChunks = sortByLevel(chunks.filter((c) =>
    (showAllLevels || group === "favorites" || chunkLevel(c) === level) &&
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
    return <McQuiz key={quizKey} questions={questions} lang={lang} emoji="🗣️" onFinish={onFinish} onExit={() => setQuizKey(null)} onMistake={onMistake} />;
  }
  const chip = (active: boolean) => `shrink-0 rounded-full px-3.5 py-2 font-semibold text-sm min-h-[44px] ${active ? "bg-primary text-onPrimary" : "bg-surface text-muted"}`;
  return (
    <div className="pb-10">
      <Btn variant="link" onClick={onExit}>← {t(lang, "home")}</Btn>
      <Heading title="Français oral" />
      {onOpenPhrasebook && (
        <Btn variant="link" onClick={onOpenPhrasebook}>
          {L(lang, "عبارات جاهزة", "Phrasebook", "Phrases prêtes")} ›
        </Btn>
      )}
      <div className="flex items-center gap-2 mt-3 flex-wrap">
        <Pill>{level}</Pill>
        <Meta className="flex-1">{entries.length} {L(lang, "عبارة", "expressions", "expressions")} · {shownChunks.length} {L(lang, "جملة جاهزة", "ready chunks", "phrases prêtes")}</Meta>
        <Btn variant={showAllLevels ? "primary" : "secondary"} onClick={() => setShowAllLevels(!showAllLevels)}>
          {showAllLevels ? L(lang, `Ghir ${level}`, `Only ${level}`, `Seulement ${level}`) : L(lang, "Chouf kolchi", "Show all levels", "Tous les niveaux")}
        </Btn>
      </div>
      {dayPhrase && (
        <div className="bg-surface2 rounded-2xl px-4 py-3 mt-4">
          <div className="font-semibold text-sm text-muted">⭐ {L(lang, "عبارة اليوم", "Phrase of the day", "La phrase du jour")}</div>
          <div className="font-semibold text-xl break-words">« {dayPhrase.fr} »</div>
          <div className="font-semibold text-muted break-words">{L(lang, dayPhrase.darija, dayPhrase.english, dayPhrase.francais ?? chunkFr[dayPhrase.id] ?? dayPhrase.fr)}</div>
        </div>
      )}
      <Panel className="mt-4" title={<>{L(lang, "دروس الهضرة", "Oral lessons", "Leçons d'oral")}</>} count={oralLessons.length}>
        <div className="divide-y divide-line">
          {oralLessons.map((l) => (
            <Row
              key={l.id}
              onClick={() => { setTab("entries"); setSection(l.sectionId); }}
              title={<>{L(lang, l.titleDarija, l.titleEn, l.titleFr)}</>}
              meta={L(lang, l.goalDarija, l.goalEn, l.goalEn)}
              trailing={<span aria-hidden className="text-muted">›</span>}
            />
          ))}
        </div>
      </Panel>
      <Tabs items={[{ value: "entries", label: `${L(lang, "العبارات", "Expressions", "Expressions")} (${oralEntries.length})` }, { value: "chunks", label: `${L(lang, "جمل جاهزة", "Ready chunks", "Phrases prêtes")} (${chunks.length})` }]} value={tab} onChange={(v) => setTab(v as "entries" | "chunks")} />
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={`${L(lang, "9alleb: chuis, boulot, loyer…", "Search: chuis, boulot, loyer…", "Chercher un mot…")}`}
        aria-label="Search oral French"
        className="mt-3 w-full rounded-xl border border-line bg-surface2 px-4 py-3 text-base font-semibold outline-none focus:border-muted"
      />
      {tab === "entries" ? (
        <>
          <div className="flex gap-2 mt-3 overflow-x-auto no-scrollbar pb-1">
            <button type="button" onClick={() => setSection("all")} className={chip(section === "all")}>{L(lang, "Kolchi", "All", "Tout")}</button>
            <button type="button" onClick={() => setSection("favorites")} className={chip(section === "favorites")}>⭐ {L(lang, "Favorites", "Favorites", "Préférées")}</button>
            {sections.map((id) => {
              const meta = ORAL_SECTION_META[id] ?? { emoji: "🗣️", darija: id, english: id, francais: id };
              const count = oralEntries.filter((e) => e.section === id).length;
              return (
                <button key={id} type="button" onClick={() => setSection(id)} className={chip(section === id)}>
                  {L(lang, meta.darija, meta.english, meta.francais)} ({count})
                </button>
              );
            })}
          </div>
          <div className="grid gap-2.5 mt-3">
            {entries.map((e) => (
              <Row key={e.id} className="bg-surface rounded-2xl px-4 py-3">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <span className="font-semibold text-muted line-through decoration-coral/60 break-words">{e.written}</span>
                  <span className="text-lg">→</span>
                  <span className="font-semibold text-xl break-words">« {e.oral} »</span>
                  <Pill>{oralLevel(e)}</Pill>
                  <span className={`text-xs font-semibold rounded-full px-2 py-0.5 ${e.register === "attention" ? "bg-bad text-bad" : e.register === "amis" ? "bg-surface2 text-ink2" : "bg-good"}`}>
                    {e.register === "amis" ? "amis" : e.register === "attention" ? "attention" : "neutre"}
                  </span>
                  <button type="button" aria-label="Favorite" onClick={() => onToggleOral?.(e.id)} className={`ml-auto text-2xl min-w-[44px] min-h-[44px] ${favoriteOral.includes(e.id) ? "" : "opacity-30 grayscale"}`}>⭐</button>
                </div>
                <div className="font-semibold text-ink2 mt-0.5 break-words">{L(lang, e.darija, e.english, e.francais ?? oralFr[e.id]?.meaning ?? e.written)}</div>
                {e.example && <div className="font-semibold text-muted italic break-words">« {e.example} »</div>}
                <div className="font-semibold text-muted text-sm break-words">{L(lang, e.noteDarija, e.noteEn, oralFr[e.id]?.note ?? e.francais ?? e.noteEn)}</div>
              </Row>
            ))}
            {entries.length === 0 && <Empty title={L(lang, "Ma l9ina walo.", "Nothing found.", "Rien trouvé.")} />}
          </div>
        </>
      ) : (
        <>
          <div className="flex gap-2 mt-3 overflow-x-auto no-scrollbar pb-1">
            <button type="button" onClick={() => setGroup("all")} className={chip(group === "all")}>{L(lang, "Kolchi", "All", "Tout")}</button>
            <button type="button" onClick={() => setGroup("favorites")} className={chip(group === "favorites")}>⭐ {L(lang, "Favorites", "Favorites", "Préférées")}</button>
            {groups.map((id) => {
              const meta = CHUNK_GROUP_META[id] ?? { emoji: "🧱", label: id };
              const count = chunks.filter((c) => c.group === id).length;
              return (
                <button key={id} type="button" onClick={() => setGroup(id)} className={chip(group === id)}>
                  {L(lang, meta.darija ?? meta.label, meta.label, meta.label)} ({count})
                </button>
              );
            })}
          </div>
          <div className="grid gap-2.5 mt-3">
            {shownChunks.map((c) => (
              <Row key={c.id} className="bg-surface rounded-2xl px-4 py-3 flex items-start gap-2">
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-lg break-words">🇫🇷 {c.fr}{" "}
                    <Pill>{chunkLevel(c)}</Pill>
                  </div>
                  <div className="font-semibold text-muted break-words">{L(lang, c.darija, c.english, c.francais ?? chunkFr[c.id] ?? c.fr)}</div>
                  {(c.whenDarija || c.whenEn) && <div className="font-semibold text-muted text-sm break-words">{L(lang, c.whenDarija ?? "", c.whenEn ?? "", c.francais ?? c.whenEn ?? "")}</div>}
                </div>
                <button type="button" aria-label="Favorite" onClick={() => onTogglePhrase?.(c.fr)} className={`text-2xl min-w-[44px] min-h-[44px] shrink-0 ${favoritePhrases.includes(c.fr) ? "" : "opacity-30 grayscale"}`}>⭐</button>
              </Row>
            ))}
            {shownChunks.length === 0 && <Empty title={L(lang, "Ma l9ina walo.", "Nothing found.", "Rien trouvé.")} />}
          </div>
        </>
      )}
      <Btn variant="primary" className="mt-6 w-full" onClick={() => setQuizKey(Date.now())}>
        ❓ {L(lang, "Quiz oral — 12 as2ila", "Oral quiz — 12 questions", "Quiz oral — 12 questions")}
      </Btn>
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
        emoji=""
        onFinish={onFinish}
        onExit={() => setQuizId(null)}
      />
    );
  }
  if (lesson) {
    return (
      <div className="pb-10">
        <Btn variant="link" onClick={() => setOpenId(null)}>← Prononciation</Btn>
        <h2 className="text-3xl font-semibold mt-2">{personalize(lesson.titleFr)}</h2>
        <p className="font-semibold text-muted mt-1">{L(lang, lesson.introDarija, lesson.introEn, pronunciationFr[lesson.id] ?? lesson.introEn)}</p>
        <Panel className="mt-4">
          <PanelTitle>{L(lang, "Kifach tdir fomek", "What your mouth does", "Ta bouche, simplement")}</PanelTitle>
          <ul className="mt-2 space-y-1.5 font-semibold text-ink2">
            {lang === "francais"
              ? <li>• {pronunciationFr[lesson.id]}</li>
              : (lang === "darija" ? lesson.tipsDarija.map(darijaAr) : lesson.tipsEn).map((tip, i) => <li key={i}>• {tip}</li>)}
          </ul>
        </Panel>
        <div className="grid gap-2 mt-4">
          {lesson.examples.map((ex, i) => (
            <Row key={i} className="bg-surface rounded-2xl px-4 py-3">
              <span className="font-semibold text-lg">{ex.fr}</span>
              <span className="font-semibold text-muted"> — {L(lang, ex.noteDarija, ex.noteEn)}</span>
            </Row>
          ))}
          {lesson.pairs?.map((p, i) => (
            <div key={`p${i}`} className="bg-surface2 rounded-2xl px-4 py-3 font-semibold">
              {p.a} <span className="text-muted">vs</span> {p.b}
              <span className="block font-semibold text-muted text-sm">{L(lang, p.darija, p.english)}</span>
            </div>
          ))}
        </div>
        <Btn variant="primary" className="mt-6 w-full" onClick={() => setQuizId(lesson.id)}>
          ❓ {L(lang, "Quiz dyal had ders", "Quiz for this lesson")}
        </Btn>
      </div>
    );
  }
  return (
    <div className="pb-10">
      <Btn variant="link" onClick={onExit}>← {t(lang, "home")}</Btn>
      <Heading title="Prononciation" />
      <p className="font-semibold text-muted mt-1">
        {L(lang, "Bla sout: guide maktoub b les sons, les liaisons w les lettres muettes.", "No audio: a written guide to sounds, liaisons and silent letters.", "Sans son : un guide écrit des sons, des liaisons et des lettres muettes.")}
      </p>
      {onOpenReading && (
        <Card onClick={onOpenReading} className="w-full mt-5 text-left">
          
          <div className="font-semibold text-lg mt-1">{L(lang, "Apprendre à lire · Nt3allem n9ra", "Learn to read French", "Apprendre à lire")}</div>
          <Meta>{L(lang, "Carte des sons, décodeur, mots pièges, homophones w textes b soutek.", "Sound map, decoder, tricky words, homophones and read-aloud texts.", "Carte des sons, décodeur, mots pièges, homophones et textes à voix haute.")}</Meta>
        </Card>
      )}
      <div className="grid sm:grid-cols-2 gap-3 mt-5">
        {pronunciationLessons.map((l) => (
          <Card key={l.id} onClick={() => setOpenId(l.id)} className="text-left">
            
            <div className="font-semibold text-lg mt-2">{personalize(l.titleFr)}</div>
            <Meta>{L(lang, l.titleDarija, l.titleEn, pronunciationFr[l.id] ?? l.titleEn)}</Meta>
          </Card>
        ))}
      </div>

      <Panel className="mt-8"><PanelTitle>{L(lang, "9ra b sout 3ali (chunk b chunk)", "Read aloud (chunk by chunk)", "Lis à voix haute, morceau par morceau")}</PanelTitle>
      <p className="font-semibold text-muted text-sm mt-1">
        {L(lang, "9iss bach yban chunk jdid, w 9rah b soutek. ‿ = liaison, w l7orof li ma katnet9ch mktoba f note.", "Tap to reveal each chunk and read it out loud. ‿ = liaison; silent letters are explained in the note.")}
      </p>
      <div className="bg-surface2 rounded-2xl p-5 mt-3">
        <div className="flex flex-wrap gap-2">
          {read.chunks.map((c, i) => (
            <span key={i} className={`rounded-xl px-3 py-2 font-semibold text-lg transition ${i < revealed ? "bg-good" : "bg-control text-transparent select-none"}`}>
              {c}
            </span>
          ))}
        </div>
        {revealed >= read.chunks.length && (
          <div className="mt-4 font-semibold text-muted anim-pop">
            <div>{read.liaisonMarks}</div>
            <div className="text-sm text-muted mt-1">{L(lang, read.silentNoteDarija, read.silentNoteEn)}</div>
            <div className="mt-1">{L(lang, read.darija, read.english)}</div>
          </div>
        )}
        <div className="flex gap-2 mt-4">
          {revealed < read.chunks.length ? (
            <Btn variant="primary" className="flex-1" onClick={() => setRevealed(revealed + 1)}>
              {L(lang, "Chunk jdid", "Next chunk")}
            </Btn>
          ) : (
            <Btn variant="primary" className="flex-1" onClick={() => { setReadIdx(readIdx + 1); setRevealed(0); }}>
              ➡️ {L(lang, "Jomla okhra", "Another sentence")}
            </Btn>
          )}
          <Btn variant="secondary" onClick={() => setRevealed(0)}>↺</Btn>
        </div>
      </div>
      </Panel>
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
      <Btn variant="link" onClick={onExit}>← {t(lang, "home")}</Btn>
      <Heading title="Phrasebook" />
      <p className="font-semibold text-muted mt-1">
        {all.length} {L(lang, "jomal jahza l lhudra. ⭐ bach tkhali li bghiti.", "ready sentences for speaking. ⭐ to keep the ones you love.", "phrases prêtes pour parler. ⭐ pour garder tes préférées.")}
      </p>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={`${L(lang, "9alleb b français, darija wla english…", "Search French, Darija or English…", "Chercher en français simple…")}`} aria-label="Search phrases"
        className="mt-4 w-full rounded-xl border border-line bg-surface2 px-5 py-3.5 text-lg font-semibold outline-none focus:border-muted"
      />
      <div className="flex gap-2 mt-3 overflow-x-auto no-scrollbar pb-1">
        {groups.map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => setGroup(g)}
            className={`shrink-0 rounded-full px-4 py-2 font-semibold capitalize ${group === g ? "bg-primary text-onPrimary" : "bg-surface text-muted"}`}
          >
            {g === "all" ? "Tout" : g === "favorites" ? "Favorites" : (CHUNK_GROUP_META[g]?.label ?? g)}
          </button>
        ))}
      </div>
      <Btn variant="link" onClick={() => window.print()} className="no-print mt-3">{L(lang, "Tbe3 phrasebook", "Print phrasebook", "Imprimer les phrases")}</Btn>
      <div className="grid gap-2 mt-4 print-area">
        {shown.map((p) => (
          <Row key={p.fr} className="bg-surface rounded-2xl px-4 py-3 flex items-start gap-3">
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-lg">🇫🇷 {p.fr}</div>
              <div className="font-semibold text-muted break-words">{L(lang, p.darija, p.english, p.francais)}</div>
            </div>
            <button
              type="button"
              aria-label="Favorite"
              onClick={() => onTogglePhrase(p.fr)}
              className={`text-2xl ${favoritePhrases.includes(p.fr) ? "" : "opacity-30 grayscale"}`}
            >
              ⭐
            </button>
          </Row>
        ))}
        {shown.length === 0 && <Empty title={L(lang, "Ma l9ina walo.", "Nothing found.", "Rien trouvé.")} />}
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
      <Btn variant="link" onClick={onExit}>← {t(lang, "home")}</Btn>
      <Heading title="Histoires" />
      <p className="font-semibold text-muted mt-1">
        {L(lang, "12 histoires fictives m3a Adam f Paris — lkhedma, lbanka, ssakan, shab… w Lina! 9iss kelma s3iba bach tchouf tarjama.", "12 fictional stories with Adam in Paris — work, bank, housing, friends… and Lina! Tap a hard word for its translation.", "12 histoires fictives avec Adam à Paris : le travail, la banque, le logement, les amis… et Lina ! Touche un mot difficile pour voir l'explication simple.")}
      </p>
      <div className="grid gap-3 mt-5">
        {stories.map((s, i) => {
          const p = progress[s.id];
          return (
            <Card
              key={s.id}
              onClick={() => onOpen(s)}
              className="text-left flex items-center gap-4"
            >
              <span className="text-5xl">{s.emoji}</span><span aria-hidden className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: s.color }} />
              <span className="flex-1 min-w-0">
                <span className="block font-semibold text-lg">{i + 1}. {personalize(s.titleFr)}</span>
                <span className="block font-semibold text-muted">{L(lang, s.titleDarija, s.titleEn, "Histoire en français facile")}</span>
                {p?.done && <span className="block font-semibold text-leafdark">✓ {p.best}%</span>}
              </span>
              {p?.done ? <Stars n={starsForScore(p.best)} size="text-base" /> : <span className="text-2xl">▶️</span>}
            </Card>
          );
        })}
      </div>
    </div>
  );
}

export function StoryPlayer({
  story,
  lang,
  state,
  update,
  favoritePhrases,
  onTogglePhrase,
  onFinish,
  onExit,
}: {
  story: Story;
  lang: HelpLang;
  state?: ProgressState;
  update?: (fn: (s: ProgressState) => ProgressState) => void;
  favoritePhrases: string[];
  onTogglePhrase: (fr: string) => void;
  onFinish: Finish;
  onExit: () => void;
}) {
  const [phase, setPhase] = useState<"read" | "quiz" | "done">("read");
  const [tapped, setTapped] = useState<LookupResult | null>(null);
  const [qIdx, setQIdx] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);

  const glossaryMap = useMemo(() => {
    const map = new Map<string, { word: string; darija: string; english: string }>();
    for (const g of story.glossary) map.set(normalizeFr(g.word), g);
    return map;
  }, [story]);

  const renderParagraph = (rawPara: string, pi: number) => { const para = personalize(rawPara); return (
    <p key={pi} className="text-[17px] sm:text-lg leading-[1.75] font-medium break-words">
      {para.split(/(\s+)/).map((token, i) => {
        if (!token.trim()) return <span key={i}>{token}</span>;
        const clean = normalizeFr(token);
        const g = clean ? glossaryMap.get(clean) : undefined;
        return (
          <button
            key={i}
            type="button"
            onClick={() => setTapped(lookupWord(token))}
            className={g ? "font-semibold underline decoration-dotted decoration-sky2 decoration-2 underline-offset-4" : ""}
          >
            {token}
          </button>
        );
      })}
    </p>
  ); };

  if (phase === "done") {
    const pct = Math.round((correct / story.questions.length) * 100);
    const xp = correct * 10 + 20;
    return (
      <div className="anim-pop pb-10">
        {pct >= 70 && <Confetti />}
        <div className="text-center py-4">
          <div className="text-8xl anim-bounce-soft">{story.emoji}</div>
          <h2 className="text-3xl font-semibold mt-3">{personalize(story.titleFr)}</h2>
          <div className="mt-2"><Stars n={starsForScore(pct)} size="text-3xl" /></div>
          <p className="font-semibold text-ink2 mt-2">{correct}/{story.questions.length} ({pct}%) · +{xp} XP ⭐</p>
        </div>
        <Panel className="mt-4"><PanelTitle>{t(lang, "keyPhrases")}</PanelTitle>
        <div className="grid gap-2 mt-3">
          {story.keyPhrases.map((kp) => (
            <Row key={kp.fr} className="bg-surface rounded-2xl px-4 py-3 flex items-start gap-3">
              <div className="flex-1">
                <span className="font-semibold">🇫🇷 {kp.fr}</span>
                <span className="block font-semibold text-muted break-words">{L(lang, kp.darija, kp.english, dialogueKeyPhraseFr[kp.fr] ?? "Phrase à garder pour parler.")}</span>
              </div>
              <button type="button" aria-label="Favorite" onClick={() => onTogglePhrase(kp.fr)} className={`text-2xl ${favoritePhrases.includes(kp.fr) ? "" : "opacity-30 grayscale"}`}>⭐</button>
            </Row>
          ))}
        </div></Panel>
        <Btn variant="primary" className="mt-6 w-full" onClick={() => onFinish({ pct, xp })}>
          {t(lang, "continue")} →
        </Btn>
      </div>
    );
  }

  if (phase === "quiz") {
    const q = story.questions[qIdx];
    return (
      <div className="pb-10">
        <div className="flex items-center gap-3 mb-3">
          <Btn variant="icon" onClick={onExit} aria-label="Exit">✕</Btn>
          <div className="flex-1"><Progress value={qIdx / story.questions.length} /></div>
          <span className="font-semibold text-muted">{qIdx + 1}/{story.questions.length}</span>
        </div>
        <Panel className="mt-4 anim-slide-up" key={qIdx}>
          <p className="font-semibold text-xl">{q.q}</p>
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
                className={`text-left rounded-2xl border px-4 sm:px-5 py-3.5 font-semibold text-base sm:text-lg break-words min-h-[52px] ${
                  picked !== null && i === q.answer ? "border-leaf bg-good" : picked === i ? "border-coral bg-bad anim-shake" : "border-line bg-surface2 hover:border-muted"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
          {picked !== null && (
            <div className={`mt-4 rounded-2xl px-4 py-3 font-semibold anim-pop ${picked === q.answer ? "bg-good" : "bg-bad text-bad"}`}>
              🦊 {L(lang, q.whyDarija, q.whyEn, `La bonne réponse : « ${q.options[q.answer]} ». C'est dans l'histoire.`)}
            </div>
          )}
        </Panel>
        {picked !== null && (
          <Btn variant="primary" className="mt-4 w-full" onClick={() => {
            setPicked(null);
            if (qIdx + 1 >= story.questions.length) setPhase("done");
            else setQIdx(qIdx + 1);
          }}>
            {t(lang, "continue")} →
          </Btn>
        )}
      </div>
    );
  }

  return (
    <div className="pb-10">
      <Btn variant="link" onClick={onExit}>← Histoires</Btn>
      <Panel className="mt-3">
        <span className="text-6xl">{story.emoji}</span><span aria-hidden className="ml-2 inline-block h-2 w-2 rounded-full align-middle" style={{ backgroundColor: story.color }} />
        <h2 className="font-semibold text-3xl mt-2">{personalize(story.titleFr)}</h2>
        <div className="font-semibold text-ink2">{L(lang, story.titleDarija, story.titleEn, "Lis doucement. Touche les mots difficiles.")}</div>
      </Panel>
      <p className="font-semibold text-muted text-sm mt-3">{L(lang, "كليكي على أي كلمة باش تشوف المعنى وتزيدها لقاموسك.", "Tap any word to see its meaning and save it to your dictionary.", "Touche n'importe quel mot pour voir son sens et le garder dans ton dictionnaire.")}</p>
      <div className="bg-surface rounded-2xl p-4 sm:p-5 mt-2 space-y-4">
        {story.paragraphs.map(renderParagraph)}
      </div>
      {tapped && (
        <div className="fixed bottom-[calc(var(--bottom-nav-h)+env(safe-area-inset-bottom)+1rem)] md:bottom-8 left-1/2 -translate-x-1/2 z-40 bg-primary text-onPrimary rounded-2xl px-4 sm:px-5 py-3 shadow-float anim-pop w-[calc(100vw-1.5rem)] max-w-[520px]">
          <div className="flex items-start gap-2">
            <span className="font-semibold text-lg break-words flex-1">{tapped.title} <span className="text-xs bg-onPrimary/20 rounded-full px-2 py-0.5">{tapped.pos}</span></span>
            <button type="button" onClick={() => setTapped(null)} className="font-semibold min-w-[44px] min-h-[44px]" aria-label="Close">✕</button>
          </div>
          {tapped.detail && <div className="text-sm text-onPrimary/85 break-words">{tapped.detail}</div>}
          <div dir="rtl" lang="ar" className="font-semibold break-words">{darijaAr(tapped.darija)}</div>
          <div className="font-semibold break-words">{tapped.english}</div>
          <div className="text-onPrimary/85 break-words">{tapped.defFr}</div>
          {state && update && (
            <div className="mt-2">
              <AddToDictionaryButton lang={lang} state={state} update={update} input={inputFromLookup(tapped, story.titleFr)} variant="secondary" />
            </div>
          )}
        </div>
      )}
      <Panel className="mt-4">
        <PanelTitle>Glossaire</PanelTitle>
        <div className="grid sm:grid-cols-2 gap-x-4 gap-y-1 mt-2 font-semibold">
          {story.glossary.map((g) => (
            <div key={g.word} className="break-words flex items-center gap-2">
              <span className="flex-1 min-w-0"><span className="font-semibold">{g.word}</span> — <span dir="rtl" lang="ar">{darijaAr(g.darija)}</span></span>
              {state && update && <AddToDictionaryButton lang={lang} state={state} update={update} input={inputFromLookup(lookupWord(g.word), story.titleFr)} variant="link" />}
            </div>
          ))}
        </div>
      </Panel>
      <Btn variant="primary" className="mt-6 w-full" onClick={() => setPhase("quiz")}>
        ❓ {L(lang, "As2ila 3la l'histoire", "Questions about the story", "Questions sur l'histoire")}
      </Btn>
    </div>
  );
}

/* ---------------- Methods: quatre temps, shadowing, missions ---------------- */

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
        { label: "imparfait (avant, souvent)", text: item.imparfait },
        { label: "passé composé (hier, fini)", text: item.passeCompose },
        { label: "présent", text: item.present },
        { label: "futur simple", text: item.futurSimple },
      ];
      const from = Math.floor(Math.random() * 4);
      let to = Math.floor(Math.random() * 4);
      if (to === from) to = (to + 1) % 4;
      const answer = forms[to].text;
      const wrong = forms.filter((_, i) => i !== to).map((f) => f.text);
      const other = shuffle(threeTenses.filter((x) => x.id !== item.id))[0];
      return {
        prompt: `⏰ ${forms[from].label} → ${forms[to].label}`,
        sub: `« ${forms[from].text} »`,
        options: shuffle([answer, ...wrong.slice(0, 2), [other.imparfait, other.passeCompose, other.present, other.futurSimple][to]]),
        answer,
        whyDarija: `${item.darija} — imparfait: ${item.imparfait} · passé: ${item.passeCompose} · présent: ${item.present} · futur: ${item.futurSimple}`,
        whyEn: `${item.english} — imparfait: ${item.imparfait} · past: ${item.passeCompose} · present: ${item.present} · future: ${item.futurSimple}`,
        whyFr: `Imparfait : ${item.imparfait} · Passé : ${item.passeCompose} · Présent : ${item.present} · Futur : ${item.futurSimple}`,
      };
    });
  }, [gameKey]);

  if (gameKey !== null) {
    return <McQuiz key={gameKey} questions={troisQuestions} lang={lang} emoji="⏰" onFinish={(r) => onFinish("quatre-temps", r)} onExit={() => setGameKey(null)} />;
  }

  const shadow = shadowingSentences[shadowIdx % shadowingSentences.length];
  return (
    <div className="pb-10">
      <Btn variant="link" onClick={onExit}>← {t(lang, "home")}</Btn>
      <Heading title="Méthodes" />
      <Tabs items={[{ value: "trois", label: "Quatre temps" }, { value: "shadow", label: "Shadowing" }, { value: "missions", label: "Missions" }]} value={tab} onChange={(v) => setTab(v as typeof tab)} />

      {tab === "trois" && (
        <div className="mt-4">
          <Mascot lang={lang} line={L(lang, "Nafs ljomla f 4 azmina: imparfait (kent kan…), passé composé (sala), présent, futur!", "The same sentence in 4 tenses: imparfait (used to), passé composé (finished), present, future!", "La même phrase en 4 temps : imparfait, passé composé, présent, futur !")} />
          <div className="grid gap-2 mt-5">
            {threeTenses.slice(0, 3).map((item) => (
              <Row key={item.id} className="bg-surface rounded-2xl px-4 py-3 font-semibold">
                <div>🟣 {item.imparfait}</div>
                <div>🟠 {item.passeCompose}</div>
                <div>🟢 {item.present}</div>
                <div>🔵 {item.futurSimple}</div>
                <div className="text-muted text-sm mt-1">{L(lang, item.darija, item.english)}</div>
              </Row>
            ))}
          </div>
          <Btn variant="primary" className="mt-6 w-full" onClick={() => setGameKey(Date.now())}>
            ⏰ {L(lang, "L3ab: baddel zzaman (10 as2ila)", "Play: change the tense (10 questions)")}
          </Btn>
        </div>
      )}

      {tab === "shadow" && (
        <div className="mt-4">
          <p className="font-semibold text-muted">
            {L(lang, "Shadowing b nass: 9ra chunk, 3awdo b soutek b nafs rythme, w kammel. Bla sout dyal app — soutek nta howa lmohem!", "Text shadowing: read a chunk, repeat it aloud with the same rhythm, keep going. No app voice — your voice is the point!")}
          </p>
          <Panel className="mt-3">
            <div className="font-semibold text-muted text-sm">{L(lang, shadow.focusDarija, shadow.focusEn)}</div>
            <div className="flex flex-wrap gap-2 mt-3">
              {shadow.chunks.map((c, i) => (
                <span key={i} className={`rounded-xl px-3 py-2 font-semibold text-lg transition ${i < revealed ? "bg-good" : "bg-control text-transparent select-none"}`}>{c}</span>
              ))}
            </div>
            {revealed >= shadow.chunks.length && (
              <div className="mt-4 font-semibold text-muted anim-pop">
                <div className="font-semibold text-lg">{shadow.full}</div>
                <div>{L(lang, shadow.darija, shadow.english)}</div>
                <div className="mt-2">{L(lang, "Daba 9olha kamla b sout 3ali, 3 marrat, b sor3a!", "Now say it all out loud, 3 times, faster each time!")}</div>
              </div>
            )}
            <div className="flex gap-2 mt-4">
              {revealed < shadow.chunks.length ? (
                <Btn variant="primary" className="flex-1" onClick={() => setRevealed(revealed + 1)}>Chunk</Btn>
              ) : (
                <Btn variant="primary" className="flex-1" onClick={() => {
                  const doneCount = shadowDone + 1;
                  setShadowDone(doneCount);
                  setShadowIdx(shadowIdx + 1);
                  setRevealed(0);
                  if (doneCount >= 5) onFinish("shadowing", { pct: 100, xp: 40 });
                }}>
                  ✓ {L(lang, `Salit (${shadowDone + 1}/5)`, `Done (${shadowDone + 1}/5)`)}
                </Btn>
              )}
              <Btn variant="secondary" onClick={() => setRevealed(0)}>↺</Btn>
            </div>
          </Panel>
        </div>
      )}

      {tab === "missions" && (
        <div className="mt-4">
          <p className="font-semibold text-muted">
            {L(lang, "Missions dyal immersion f lhayat lha9i9iya. Dir wa7da lyoum w 3allem 3liha!", "Real-life immersion missions. Do one today and tick it off!")}
          </p>
          <div className="grid gap-2.5 mt-4">
            {missions.map((m) => {
              const doneToday = state.missionsDone[m.id] === today;
              return (
                <Row key={m.id} className={`rounded-2xl px-4 py-3 flex items-start gap-3 ${doneToday ? "bg-good" : "bg-surface"}`}>
                  
                  <div className="flex-1">
                    <div className="font-semibold">{L(lang, m.titleDarija, m.titleEn)}</div>
                    <div className="font-semibold text-muted text-sm">{L(lang, m.detailDarija, m.detailEn)}</div>
                    <div className="font-semibold text-leafdark text-sm mt-0.5">+{m.xp} XP</div>
                  </div>
                  <button
                    type="button"
                    disabled={doneToday}
                    onClick={() => onMission(m.id, m.xp)}
                    className={`rounded-full px-4 py-2 font-semibold ${doneToday ? "bg-good text-ink2" : "bg-primary text-onPrimary"}`}
                  >
                    {doneToday ? "✓" : L(lang, "Salit!", "Done!")}
                  </button>
                </Row>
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
    const total = placementQuestions.length;
    const pct = total ? correct / total : 0;
    const suggestion =
      pct < 0.35
        ? L(lang, "Niveau A1: bda mn lawal — Salutations → Se présenter.", "Level A1: start from the beginning — Greetings → Introducing yourself.", "Niveau A1 : commence par les salutations.")
        : pct < 0.6
          ? L(lang, "Niveau A1 9rib kamel / A2 badi: rakkez 3la passé composé, imparfait w mohadatat.", "Strong A1 / starting A2: focus on passé composé, imparfait and conversations.", "A1 solide / début A2 : passé composé, imparfait, conversations.")
          : pct < 0.8
            ? L(lang, "Niveau A2: histoires, oral w grammaire A2. B1 challenge maftou7 lik.", "Level A2: stories, oral French and A2 grammar. The B1 challenge is open.", "Niveau A2 : histoires, oral, grammaire A2. Challenge B1 ouvert.")
            : pct < 0.92
              ? L(lang, "Niveau B1 (challenge/extension): conditionnel, opinions, discussions.", "Level B1 (challenge/extension): conditionnel, opinions, discussions.", "Niveau B1 (challenge/extension) : conditionnel, opinions.")
              : L(lang, "Niveau B2 (challenge/extension): subjonctif, nuance, argumentation.", "Level B2 (challenge/extension): subjonctif, nuance, argumentation.", "Niveau B2 (challenge/extension) : subjonctif, nuance.");
    return (
      <SessionResult
        lang={lang}
        emoji=""
        title={L(lang, "Natijat test niveau", "Placement result", "Ton niveau")}
        lines={[`${correct}/${placementQuestions.length}`, suggestion]}
        xp={correct * 5 + 10}
        celebrate={correct >= 13}
        onDone={() => onFinish({ correct, total: placementQuestions.length })}
      />
    );
  }
  if (!q) return null;
  return (
    <div className="pb-10">
      <div className="flex items-center gap-3 mb-3">
        <Btn variant="icon" onClick={onExit} aria-label="Exit">✕</Btn>
        <div className="flex-1"><Progress value={idx / placementQuestions.length} /></div>
        <span className="font-semibold text-muted">{idx + 1}/{placementQuestions.length}</span>
      </div>
      <h2 className="text-2xl font-semibold">{L(lang, "Test dyal niveau", "Placement test", "Test de niveau")}</h2>
      <Panel className="mt-4 anim-slide-up" key={idx}>
        <p className="font-semibold text-xl">{q.q}</p>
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
              className={`text-left rounded-2xl border px-4 sm:px-5 py-3.5 font-semibold text-base sm:text-lg break-words min-h-[52px] ${
                picked !== null && i === q.answer ? "border-leaf bg-good" : picked === i ? "border-coral bg-bad anim-shake" : "border-line bg-surface2 hover:border-muted"
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </Panel>
      {picked !== null && (
        <Btn variant="primary" className="mt-4 w-full" onClick={() => {
          setPicked(null);
          if (idx + 1 >= placementQuestions.length) setDone(true);
          else setIdx(idx + 1);
        }}>
          {t(lang, "continue")} →
        </Btn>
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
        emoji=""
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
        emoji=""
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
      <Btn variant="link" onClick={onExit}>← {t(lang, "home")}</Btn>
      <Heading title="DELF A1" />
      <p className="font-semibold text-muted mt-1">
        {L(lang, "Mock test ghir Lecture + Écriture (bla écoute w bla oral, hit ma kaynach sout).", "Mock test: Reading + Writing only (no listening/speaking — there is no audio).", "Examen blanc : lecture et écriture seulement, sans écoute ni oral.")}
      </p>
      {phase === "read" && (
        <>
          <Panel className="mt-4">
            <PanelTitle>{delfMock.titleFr}</PanelTitle>
            <p className="text-lg leading-relaxed font-medium mt-3 whitespace-pre-line">{delfMock.readingText}</p>
          </Panel>
          <Btn variant="primary" className="mt-6 w-full" onClick={() => setPhase("quiz")}>
            ❓ {L(lang, "As2ila 3la nass", "Questions on the text")}
          </Btn>
        </>
      )}
      {phase === "write" && (
        <>
          <Panel className="mt-4">
            <PanelTitle>✍️ {L(lang, "Écriture", "Writing")}</PanelTitle>
            <p className="font-semibold text-ink2 mt-2">{L(lang, delfMock.writingPromptDarija, delfMock.writingPromptEn)}</p>
            <Field label={L(lang, "Écriture", "Writing")}>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={7}
              placeholder="Bonjour, je m'appelle…"
              className="mt-4 w-full rounded-xl border border-line bg-surface2 px-4 py-3 text-lg font-semibold outline-none focus:border-muted"
            />
            </Field>
            <div className="text-sm font-semibold text-muted mt-1">{text.trim() ? text.trim().split(/\s+/).length : 0} {t(lang, "words")}</div>
          </Panel>
          <Panel className="mt-4">
            <PanelTitle>✅ Checklist</PanelTitle>
            <div className="grid gap-2 mt-2">
              {(lang === "darija" ? delfMock.writingChecklistDarija.map(darijaAr) : delfMock.writingChecklistEn).map((item, i) => (
                <label key={i} className="flex items-start gap-2 font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={!!checked[i]}
                    onChange={() => setChecked((c) => { const n = [...c]; n[i] = !n[i]; return n; })}
                    className="mt-1 w-5 h-5 accent-current"
                  />
                  {item}
                </label>
              ))}
            </div>
          </Panel>
          {showModel ? (
            <Panel className="mt-4 anim-pop">
              <PanelTitle>{L(lang, "Modèle dyal jawb", "Model answer")}</PanelTitle>
              <p className="font-medium mt-2 whitespace-pre-line">{delfMock.modelAnswer}</p>
            </Panel>
          ) : (
            <Btn variant="secondary" className="mt-4 w-full" onClick={() => setShowModel(true)}>
              {L(lang, "Chouf modèle (ba3d ma tkteb!)", "See the model (after writing!)")}
            </Btn>
          )}
          <Btn variant="primary" className="mt-4 w-full" onClick={() => setPhase("done")}>
            {L(lang, "Sali l'examen", "Finish the exam")}
          </Btn>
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
        prompt: q.prompt,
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
    <Segmented className="mb-4" options={[{ value: "mc", label: `${L(lang, "Options", "Multiple choice")}` }, { value: "typing", label: `${L(lang, "Kteb lforme", "Type the form")}` }]} value={mode} onChange={(v) => { setMode(v as typeof mode); setRound((r) => r + 1); }} />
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
      <McQuiz key={round} questions={questions} lang={lang} emoji="" onFinish={onFinish} onExit={onExit} onMistake={onMistake} />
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
        <Btn variant="icon" onClick={onExit} aria-label="Exit">✕</Btn>
        <div className="flex-1"><Progress value={idx / drill.length} /></div>
        <span className="font-semibold text-muted">{idx + 1}/{drill.length}</span>
      </div>
      <Panel className="mt-4 anim-slide-up" key={idx}>
        <p className="font-semibold text-3xl leading-snug">{q.prompt}</p>
        <p className="font-semibold text-muted mt-1">
          {L(lang, "Kteb lforme kamla (bla accents? ma chi mouchkil)", "Type the full form (no accents? no problem)")}
        </p>
        <Field label={q.prompt}>
        <input
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") submit(); }}
          placeholder={L(lang, "Lforme… bhal: suis allé", "The form… e.g. suis allé")}
          autoCapitalize="none"
          autoCorrect="off"
          disabled={result !== null}
          className="mt-5 w-full rounded-xl border border-line bg-surface2 px-5 py-4 text-xl font-semibold outline-none focus:border-muted"
        />
        </Field>
        {result !== null && (
          <div className={`mt-4 rounded-2xl px-4 py-3 font-semibold anim-pop ${result ? "bg-good" : "bg-bad text-bad"}`}>
            {result ? "🎉 " : "🦊 "}
            {L(lang, `Lforme s7i7a hiya « ${q.answer} ».`, `The correct form is "${q.answer}".`)}
          </div>
        )}
      </Panel>
      {result === null ? (
        <Btn variant="primary" className="mt-4 w-full" disabled={!typed.trim()} onClick={submit}>
          {t(lang, "check")}
        </Btn>
      ) : (
        <Btn variant="primary"
          className="mt-4 w-full"
          onClick={() => {
            setTyped("");
            setResult(null);
            if (idx + 1 >= drill.length) setDone(true);
            else setIdx(idx + 1);
          }}
        >
          {t(lang, "continue")} →
        </Btn>
      )}
    </div>
  );
}
