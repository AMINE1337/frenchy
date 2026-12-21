"use client";

/**
 * 🇲🇦🇫🇷 Français f Darija dyalek — loanwords Moroccans already say daily.
 * Tabs: Kalemat (search/categories/flashcards) · Verbes · Conversations
 * (Darija ⇄ French, tap highlighted word) · Quiz "Ch7al kat3raf deja?".
 * Mastered items enroll into the unified SRS (guided review).
 */
import { useMemo, useState } from "react";
import type { HelpLang } from "../lib/types";
import type { ProgressState } from "../lib/storage";
import { darijaAr, pick as L } from "../lib/i18n";
import { normalizeFr } from "../lib/evaluate";
import { enroll } from "../lib/guided";
import { currentLevel } from "../lib/level";
import {
  genLoanQuiz, loanPool, loanProgress, loanSrsId, loanVerbSrsId, loanwordByDarija,
  type LoanQuizQuestion, type LoanVerb, type Loanword,
} from "../lib/darija";
import { loanCategoryMeta, loanVerbs, loanwords, type LoanCategory } from "../data/darija-loanwords";
import { loanDialogues } from "../data/darija-dialogues";
import { Btn, Card, Confetti, Empty, Field, Heading, Panel, Pill, Progress, Tabs } from "./ui";

type Tab = "kalemat" | "verbes" | "conversations" | "quiz";

export function DarijaSection({
  lang, state, update, onXp,
}: {
  lang: HelpLang;
  state: ProgressState;
  update: (fn: (s: ProgressState) => ProgressState) => void;
  onXp: (xp: number) => void;
}) {
  const [tab, setTab] = useState<Tab>("kalemat");
  const level = currentLevel(state);
  const prog = loanProgress(state);
  const tabs: { id: Tab; label: string }[] = [
    { id: "kalemat", label: `${L(lang, "Kalemat", "Words", "Mots")} (${loanwords.length})` },
    { id: "verbes", label: `Verbes (${loanVerbs.length})` },
    { id: "conversations", label: `Conversations (${loanDialogues.length})` },
    { id: "quiz", label: `${L(lang, "Ch7al kat3raf deja?", "How much do you already know?", "Tu sais déjà combien ?")}` },
  ];
  return (
    <div>
      <Heading title={L(lang, "الفرنسية في الدارجة ديالك", "French in your Darija", "Le français dans ta darija")} />
      <p className="font-semibold text-muted mt-1">
        {L(lang,
          "Nta deja kat3raf français! Hadou kalemat katgolhom kol nhar b Darija — w homa f l7a9i9a français.",
          "You already speak French! These are words you say every day in Darija — and they're really French.",
          "Tu parles déjà français ! Ce sont des mots que tu dis chaque jour en darija — et ils sont vraiment français.")}
      </p>
      <Panel className="mt-4">
        <div className="flex flex-wrap items-center gap-2 font-semibold">
          <Pill>{level}</Pill>
          <span>{prog.enrolled}/{prog.total} {L(lang, "f révision", "in review", "en révision")}</span>
          <span>{prog.mastered} {L(lang, "t7afdou", "mastered", "maîtrisés")}</span>
        </div>
        <div className="mt-2"><Progress value={prog.total ? prog.enrolled / prog.total : 0} /></div>
        <p className="text-sm font-semibold text-muted mt-2">
          {L(lang,
            "⚠️ Lkalemat kaytbdlou 3la hsab lmdina (Casablanca ≠ Tanger ≠ Agadir). Ila chi kelma ghalta f mdintek, goulha lina!",
            "⚠️ Darija forms vary by region (Casablanca ≠ Tangier ≠ Agadir). If a word is wrong in your city, flag it!",
            "⚠️ Les formes varient selon la région. Si un mot est faux dans ta ville, dis-le !")}
        </p>
      </Panel>
      <Tabs
        className="mt-4"
        items={tabs}
        value={tab}
        onChange={(id) => setTab(id as Tab)}
      />
      {tab === "kalemat" && <WordsTab lang={lang} state={state} update={update} onXp={onXp} />}
      {tab === "verbes" && <VerbsTab lang={lang} state={state} update={update} onXp={onXp} />}
      {tab === "conversations" && <DialoguesTab lang={lang} />}
      {tab === "quiz" && <QuizTab lang={lang} state={state} update={update} onXp={onXp} />}
    </div>
  );
}

function enrollWord(update: (fn: (s: ProgressState) => ProgressState) => void, w: Loanword) {
  update((s) => enroll(s, [{
    id: loanSrsId(w.id), kind: "word", front: w.french,
    back: w.english, backDarija: `${w.darija} ${w.arabic}`, example: w.exampleFr, source: "🇲🇦 Darija",
  }]));
}

function WordCard({ w, lang, enrolled, onEnroll }: { w: Loanword; lang: HelpLang; enrolled: boolean; onEnroll: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <Card>
      <button type="button" onClick={() => setOpen(!open)} className="w-full text-left min-h-[44px]">
        <div className="flex flex-wrap items-baseline gap-x-2">
          <span className="font-semibold text-2xl" dir="rtl" lang="ar">{w.arabic}</span>
          <span className="font-bold text-muted text-sm">{w.darija}</span>
          <span aria-hidden>→</span>
          <span className="font-semibold text-xl text-ink">{w.french}</span>
          {w.shift !== "same" && <span className="text-xs font-semibold bg-[#9A3412] text-white rounded-full px-2 py-0.5">⚠️ faux ami</span>}
          <span className="ml-auto text-xs font-semibold bg-surface2 rounded-full px-2 py-0.5">{w.level}</span>
        </div>
        <div className="font-semibold text-muted mt-0.5">{w.english}</div>
      </button>
      {open && (
        <div className="mt-2 space-y-1.5 anim-slide-up">
          <p className="font-semibold">🗣️ Darija: <b>{w.pronDarija}</b> · 🇫🇷 Français: <b>{w.pronFr}</b></p>
          <p className="font-semibold text-ink2">{L(lang, w.noteDarija, w.noteEn, w.noteEn)}</p>
          <p className="bg-surface2 rounded-2xl px-3 py-2 font-semibold" dir="rtl" lang="ar">{darijaAr(w.exampleDarija)}</p>
          <p className="bg-surface2 rounded-2xl px-3 py-2 font-semibold">{w.exampleFr}</p>
          <Btn variant="outline" disabled={enrolled} onClick={onEnroll}>
            {enrolled ? `✅ ${L(lang, "F révision", "In review", "En révision")}` : `➕ ${L(lang, "Zidha l révision", "Add to review", "Ajouter à la révision")}`}
          </Btn>
        </div>
      )}
    </Card>
  );
}

function WordsTab({ lang, state, update, onXp }: {
  lang: HelpLang; state: ProgressState;
  update: (fn: (s: ProgressState) => ProgressState) => void; onXp: (xp: number) => void;
}) {
  const [cat, setCat] = useState<LoanCategory | "all" | "faux">("all");
  const [query, setQuery] = useState("");
  const [flash, setFlash] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const level = currentLevel(state);
  const pool = useMemo(() => {
    let list = loanPool(level);
    if (cat === "faux") list = list.filter((w) => w.shift !== "same");
    else if (cat !== "all") list = list.filter((w) => w.category === cat);
    const q = normalizeFr(query);
    if (q.length >= 2) {
      list = loanwords.filter((w) => normalizeFr(`${w.darija} ${w.french} ${w.english}`).includes(q));
    }
    return list;
  }, [cat, query, level]);
  const card = pool.length ? pool[flash % pool.length] : null;
  return (
    <div className="mt-3">
      <Field>
        <input value={query} onChange={(e) => setQuery(e.target.value)} type="search"
        placeholder={L(lang, "🔎 9alleb: tomobil, biro, formaj…", "🔎 Search: tomobil, biro, formaj…", "🔎 Chercher : tomobil, biro…")}
        className="w-full rounded-xl bg-surface2 border border-line px-4 py-3 font-semibold text-base" />
      </Field>
      <div className="flex gap-2 mt-3 overflow-x-auto no-scrollbar pb-1">
        <button type="button" onClick={() => setCat("all")} className={`shrink-0 rounded-full px-3.5 py-2 min-h-[44px] font-semibold text-sm ${cat === "all" ? "bg-primary text-onPrimary" : "bg-surface"}`}>
          {L(lang, "Kolchi", "All", "Tout")} ({loanPool(level).length})
        </button>
        {(Object.keys(loanCategoryMeta) as LoanCategory[]).map((c) => (
          <button key={c} type="button" onClick={() => setCat(c)} className={`shrink-0 rounded-full px-3.5 py-2 min-h-[44px] font-semibold text-sm ${cat === c ? "bg-primary text-onPrimary" : "bg-surface"}`}>
            {loanCategoryMeta[c].emoji} {L(lang, loanCategoryMeta[c].darija, loanCategoryMeta[c].english, loanCategoryMeta[c].francais)}
          </button>
        ))}
        <button type="button" onClick={() => setCat("faux")} className={`shrink-0 rounded-full px-3.5 py-2 min-h-[44px] font-semibold text-sm ${cat === "faux" ? "bg-primary text-onPrimary" : "bg-surface"}`}>
          ⚠️ Faux amis
        </button>
      </div>

      {/* moment: flashcard gradient; shadow kept on the floating card */}
      {card && (
        <div className="rounded-2xl p-5 mt-4 text-white shadow-float" style={{ background: "linear-gradient(135deg,#9A3412,#C1272D)" }}>
          <div className="text-sm font-semibold text-white/85">🃏 FLASHCARD · {L(lang, "chno hiya b français?", "what is it in French?", "en français ?")}</div>
          <div className="text-3xl font-semibold mt-1"><span dir="rtl" lang="ar">{card.arabic}</span> <span className="text-lg opacity-80">{card.darija}</span></div>
          <div className="font-semibold text-white/85" dir="rtl" lang="ar">{darijaAr(card.exampleDarija)}</div>
          {revealed ? (
            <div className="mt-3 anim-slide-up">
              <div className="text-2xl font-semibold">🇫🇷 {card.french}</div>
              <div className="font-semibold text-white/90">{card.exampleFr}</div>
              <div className="flex flex-wrap gap-2 mt-3">
                <button type="button" className="pressable rounded-full bg-white text-[#1E2A32] font-semibold px-4 py-2.5 min-h-[44px]"
                  onClick={() => { enrollWord(update, card); onXp(2); setRevealed(false); setFlash(flash + 1); }}>
                  ✅ {L(lang, "3reft-ha!", "I knew it!", "Je savais !")}
                </button>
                <button type="button" className="pressable rounded-full bg-black/30 text-white font-semibold px-4 py-2.5 min-h-[44px]"
                  onClick={() => { enrollWord(update, card); setRevealed(false); setFlash(flash + 1); }}>
                  🤔 {L(lang, "Ma 3reftch — zidha l révision", "Didn't know — add to review", "Je ne savais pas")}
                </button>
              </div>
            </div>
          ) : (
            <button type="button" className="pressable rounded-full bg-white text-[#1E2A32] font-semibold px-5 py-2.5 min-h-[44px] mt-3" onClick={() => setRevealed(true)}>
              👀 {L(lang, "Werini", "Show me", "Montrer")}
            </button>
          )}
        </div>
      )}

      <div className="grid gap-2.5 mt-4">
        {pool.slice(0, 80).map((w) => (
          <WordCard key={w.id} w={w} lang={lang} enrolled={!!state.srs?.[loanSrsId(w.id)]}
            onEnroll={() => { enrollWord(update, w); onXp(1); }} />
        ))}
        {pool.length > 80 && (
          <p className="font-semibold text-muted text-center">…{pool.length - 80} {L(lang, "kalemat khrin — sta3mel l9alb wla catégories", "more words — use search or categories", "autres mots — utilise la recherche")}</p>
        )}
        {pool.length === 0 && <Empty>{L(lang, "Ma l9ina walo 🤔", "Nothing found 🤔", "Rien trouvé 🤔")}</Empty>}
      </div>
    </div>
  );
}

function VerbsTab({ lang, state, update, onXp }: {
  lang: HelpLang; state: ProgressState;
  update: (fn: (s: ProgressState) => ProgressState) => void; onXp: (xp: number) => void;
}) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div className="mt-3">
      <p className="font-semibold text-muted">
        {L(lang,
          "Hadou af3al français wllaou darija: kan- + verbe, ghadi n- + verbe. B français, lverbe kaytbdel 3la hsab chkoun.",
          "French verbs that became Darija: kan- + verb, ghadi n- + verb. In French the verb changes with the person.",
          "Des verbes français devenus darija. En français, le verbe change selon la personne.")}
      </p>
      <div className="grid gap-2.5 mt-3">
        {loanVerbs.map((v: LoanVerb) => {
          const enrolled = !!state.srs?.[loanVerbSrsId(v.id)];
          return (
            <Card key={v.id}>
              <button type="button" onClick={() => setOpen(open === v.id ? null : v.id)} className="w-full text-left min-h-[44px]">
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <span className="font-semibold text-xl" dir="rtl" lang="ar">{darijaAr(v.darija)}</span>
                  <span className="font-bold text-muted" dir="rtl" lang="ar">{v.arabic}</span>
                  <span aria-hidden>→</span>
                  <span className="font-semibold text-xl text-ink">{v.french}</span>
                  <span className="ml-auto text-xs font-semibold bg-surface2 rounded-full px-2 py-0.5">{v.level}</span>
                </div>
                <div className="font-semibold text-muted">{v.english}</div>
              </button>
              {open === v.id && (
                <div className="mt-2 space-y-1.5 anim-slide-up">
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="bg-surface2 rounded-2xl px-2 py-2"><div className="text-xs font-semibold text-muted">DABA</div><b>{v.present}</b></div>
                    <div className="bg-surface2 rounded-2xl px-2 py-2"><div className="text-xs font-semibold text-muted">GHADI</div><b>{v.future}</b></div>
                    <div className="bg-surface2 rounded-2xl px-2 py-2"><div className="text-xs font-semibold text-muted">SALIT</div><b>{v.past}</b></div>
                  </div>
                  <p className="font-semibold">🇫🇷 je → <b>{v.frenchJe}</b></p>
                  <p className="bg-surface2 rounded-2xl px-3 py-2 font-semibold" dir="rtl" lang="ar">{darijaAr(v.exampleDarija)}</p>
                  <p className="bg-surface2 rounded-2xl px-3 py-2 font-semibold">🇫🇷 {v.exampleFr}</p>
                  <Btn variant="outline" disabled={enrolled}
                    onClick={() => {
                      update((s) => enroll(s, [{ id: loanVerbSrsId(v.id), kind: "verb", front: v.french, back: v.english, backDarija: v.darija, example: v.exampleFr, source: "🇲🇦 Darija" }]));
                      onXp(1);
                    }}
                    >
                    {enrolled ? `✅ ${L(lang, "F révision", "In review", "En révision")}` : `➕ ${L(lang, "Zidou l révision", "Add to review", "Ajouter à la révision")}`}
                  </Btn>
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function Highlighted({ text, forms, onTap }: { text: string; forms: string[]; onTap: (form: string) => void }) {
  const parts: { t: string; loan: boolean }[] = [{ t: text, loan: false }];
  for (const form of [...forms].sort((a, b) => b.length - a.length)) {
    for (let i = 0; i < parts.length; i++) {
      if (parts[i].loan) continue;
      const idx = parts[i].t.toLowerCase().indexOf(form.toLowerCase());
      if (idx < 0) continue;
      const before = parts[i].t.slice(0, idx);
      const hit = parts[i].t.slice(idx, idx + form.length);
      const after = parts[i].t.slice(idx + form.length);
      parts.splice(i, 1,
        ...(before ? [{ t: before, loan: false }] : []),
        { t: hit, loan: true },
        ...(after ? [{ t: after, loan: false }] : []));
      break;
    }
  }
  return (
    <span dir="rtl" lang="ar">
      {parts.map((p, i) => p.loan ? (
        <button key={i} type="button" onClick={() => onTap(p.t)}
          className="font-semibold underline decoration-[#C1272D] decoration-2 underline-offset-2 rounded px-0.5 bg-[#C1272D]/10">
          {loanwordByDarija(p.t)?.arabic ?? darijaAr(p.t)}
        </button>
      ) : <span key={i}>{darijaAr(p.t)}</span>)}
    </span>
  );
}

function DialoguesTab({ lang }: { lang: HelpLang }) {
  const [openId, setOpenId] = useState<string | null>(loanDialogues[0]?.id ?? null);
  const [showFr, setShowFr] = useState(true);
  const [tapped, setTapped] = useState<Loanword | null>(null);
  return (
    <div className="mt-3">
      <p className="font-semibold text-muted">
        {L(lang,
          "Mohadatat b Darija m3emrin b français (lkalemat l7amra). Klik 3la ay kelma bach tchouf aselha.",
          "Darija conversations full of French (red words). Tap any highlighted word to see its origin.",
          "Conversations en darija pleines de français (mots en rouge). Touche un mot pour voir son origine.")}
      </p>
      <button type="button" onClick={() => setShowFr(!showFr)} aria-pressed={showFr}
        className="pressable rounded-full px-4 py-2 min-h-[44px] font-semibold bg-surface border border-line mt-2">
        {showFr ? L(lang, "Khbi français (testi rassek)", "Hide French (test yourself)", "Cacher le français") : L(lang, "Werini français", "Show French", "Montrer le français")}
      </button>
      {tapped && (
        <Card className="p-4 mt-3 anim-slide-up">
          <div className="font-semibold text-lg">{tapped.darija} <span dir="rtl" lang="ar">{tapped.arabic}</span> → <span className="text-ink">{tapped.french}</span></div>
          <p className="font-semibold text-ink2">{L(lang, tapped.noteDarija, tapped.noteEn, tapped.noteEn)}</p>
          <p className="font-semibold">{tapped.exampleFr}</p>
          <button type="button" onClick={() => setTapped(null)} className="font-semibold text-muted mt-1 min-h-[44px]">✕ {L(lang, "Sed", "Close", "Fermer")}</button>
        </Card>
      )}
      <div className="grid gap-2.5 mt-3">
        {loanDialogues.map((d) => (
          <div key={d.id} className="bg-surface border border-line rounded-2xl overflow-hidden">
            <button type="button" onClick={() => setOpenId(openId === d.id ? null : d.id)}
              className="w-full text-left px-4 py-3.5 min-h-[52px] flex items-center gap-2">
              <span className="font-semibold">{L(lang, d.titleDarija, d.titleEn, d.titleFr)}</span>
              <span className="ml-auto font-semibold text-muted">{openId === d.id ? "▲" : "▼"}</span>
            </button>
            {openId === d.id && (
              <div className="px-4 pb-4 grid gap-2.5 anim-slide-up">
                {d.turns.map((t, i) => (
                  <div key={i} className={`rounded-2xl px-3.5 py-2.5 max-w-[92%] ${i % 2 ? "bg-surface2 ml-auto" : "bg-surface border border-line"}`}>
                    <div className="text-xs font-semibold text-muted">{t.speaker}</div>
                    <p className="font-semibold leading-relaxed">
                      <Highlighted text={t.darija} forms={t.loanwords}
                        onTap={(form) => setTapped(loanwordByDarija(form) ?? null)} />
                    </p>
                    {showFr && <p className="font-semibold text-ink mt-1">{t.french}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function QuizTab({ lang, state, update, onXp }: {
  lang: HelpLang; state: ProgressState;
  update: (fn: (s: ProgressState) => ProgressState) => void; onXp: (xp: number) => void;
}) {
  const [questions, setQuestions] = useState<LoanQuizQuestion[] | null>(null);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const prog = loanProgress(state);
  if (!questions) {
    return (
      <Card className="p-6 text-center mt-3 space-y-3">
        <p className="font-semibold text-xl">{L(lang, "Ch7al kat3raf deja?", "How much do you already know?", "Tu sais déjà combien ?")}</p>
        <p className="font-semibold text-muted">
          {L(lang,
            `10 as2ila: khammen asel lkelma, beddel ljomla mn Darija l français. Daba 3ndek ${prog.enrolled} kelma f révision w ${prog.mastered} t7afdou.`,
            `10 questions: guess the origin, transform Darija sentences into French. You have ${prog.enrolled} words in review, ${prog.mastered} mastered.`,
            `10 questions. Tu as ${prog.enrolled} mots en révision, ${prog.mastered} maîtrisés.`)}
        </p>
        <Btn variant="primary" onClick={() => { setQuestions(genLoanQuiz(state)); setIdx(0); setScore(0); setPicked(null); }}>
          {L(lang, "Bda lquiz ▶", "Start the quiz ▶", "Commencer ▶")}
        </Btn>
      </Card>
    );
  }
  if (idx >= questions.length) {
    return (
      <Card className="p-6 text-center mt-3 space-y-3 relative overflow-hidden">
        {score >= 7 && <Confetti />}
        <div className="text-6xl" aria-hidden>{score >= 8 ? "🏆" : score >= 5 ? "🎉" : "💪"}</div>
        <p className="font-semibold text-2xl">{score}/{questions.length}</p>
        <p className="font-semibold text-muted">
          {L(lang,
            score >= 8 ? "Nta deja kat3raf français bzaf! Ghir zid l9awa3id w ghadi tehdar b tala9a." : "Mzyan! Lkalemat li ghlatti fihom dkhlou l révision dyalek automatiquement.",
            score >= 8 ? "You already know a lot of French! Add grammar and you'll speak fluently." : "Good! The words you missed were added to your review automatically.",
            score >= 8 ? "Tu connais déjà beaucoup de français !" : "Bien ! Les mots manqués sont en révision.")}
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <Btn variant="primary" onClick={() => { setQuestions(genLoanQuiz(state)); setIdx(0); setScore(0); setPicked(null); }}>
            🔁 {L(lang, "3awed", "Again", "Encore")}
          </Btn>
          <Btn variant="secondary" onClick={() => setQuestions(null)}>{L(lang, "Rje3", "Back", "Retour")}</Btn>
        </div>
      </Card>
    );
  }
  const q = questions[idx];
  const correct = picked === q.answer;
  return (
    <div className="mt-3">
      <div className="flex items-center gap-2 font-semibold text-muted">
        <span>{idx + 1}/{questions.length}</span>
        <span className="flex-1"><Progress value={idx / questions.length} /></span>
        <span>⭐ {score}</span>
      </div>
      <Card className="p-5 mt-3">
        <p className="font-semibold text-lg leading-snug">{q.prompt}</p>
        <p className="font-semibold text-muted mt-1">{q.sub}</p>
        <div className="grid gap-2 mt-4">
          {q.options.map((o) => {
            const isAnswer = o === q.answer;
            const isPicked = o === picked;
            return (
              <button key={o} type="button" disabled={!!picked}
                onClick={() => {
                  setPicked(o);
                  if (isAnswer) { setScore(score + 1); onXp(3); }
                  const w = loanwords.find((x) => x.id === q.wordId);
                  if (w) enrollWord(update, w);
                }}
                className={`pressable text-left rounded-2xl px-4 py-3 min-h-[52px] font-semibold border-2 ${
                  picked && isAnswer ? "bg-good border-transparent text-[#123524]"
                  : picked && isPicked ? "bg-bad border-transparent text-[#4A0E0E]"
                  : "bg-surface2 border-transparent"}`}>
                {o}{picked && isAnswer ? " ✅" : picked && isPicked ? " ❌" : ""}
              </button>
            );
          })}
        </div>
        {picked && (
          <div className="mt-3 anim-slide-up">
            <p className={`rounded-2xl px-4 py-3 font-semibold ${correct ? "bg-good text-[#123524]" : "bg-bad text-[#4A0E0E]"}`}>
              {correct ? "🎉 " + L(lang, "S7i7! Kat3rafha deja", "Correct! You already knew it", "Correct ! Tu le savais déjà") : "🦊 " + L(lang, "La — daba 3reftiha, w dkhlat l révision", "Not quite — now you know it, and it's in your review", "Pas tout à fait — c'est en révision")}
            </p>
            <p className="font-semibold text-ink2 mt-2">{L(lang, q.whyDarija, q.whyEn, q.whyEn)}</p>
            <Btn variant="primary" onClick={() => { setIdx(idx + 1); setPicked(null); }}>
              {L(lang, "Zid ▶", "Next ▶", "Suivant ▶")}
            </Btn>
          </div>
        )}
      </Card>
    </div>
  );
}
