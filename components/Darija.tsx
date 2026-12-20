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
import { pick as L } from "../lib/i18n";
import { normalizeFr } from "../lib/evaluate";
import { enroll } from "../lib/guided";
import { currentLevel, LEVEL_META } from "../lib/level";
import {
  genLoanQuiz, loanPool, loanProgress, loanSrsId, loanVerbSrsId, loanwordByDarija,
  type LoanQuizQuestion, type LoanVerb, type Loanword,
} from "../lib/darija";
import { loanCategoryMeta, loanVerbs, loanwords, type LoanCategory } from "../data/darija-loanwords";
import { loanDialogues } from "../data/darija-dialogues";
import { ChunkyButton, Confetti, GhostButton, ProgressBar } from "./ui";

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
    { id: "kalemat", label: `📚 ${L(lang, "Kalemat", "Words", "Mots")} (${loanwords.length})` },
    { id: "verbes", label: `🏃 Verbes (${loanVerbs.length})` },
    { id: "conversations", label: `💬 Conversations (${loanDialogues.length})` },
    { id: "quiz", label: `🎯 ${L(lang, "Ch7al kat3raf deja?", "How much do you already know?", "Tu sais déjà combien ?")}` },
  ];
  return (
    <div>
      <h2 className="text-3xl font-black">🇲🇦🇫🇷 Français f Darija dyalek</h2>
      <p className="font-semibold text-ink/70 mt-1">
        {L(lang,
          "Nta deja kat3raf français! Hadou kalemat katgolhom kol nhar b Darija — w homa f l7a9i9a français.",
          "You already speak French! These are words you say every day in Darija — and they're really French.",
          "Tu parles déjà français ! Ce sont des mots que tu dis chaque jour en darija — et ils sont vraiment français.")}
      </p>
      <div className="bg-paper rounded-3xl shadow-card p-4 mt-4">
        <div className="flex flex-wrap items-center gap-2 font-black">
          <span className="rounded-full text-white px-3 py-1" style={{ backgroundColor: LEVEL_META[level].color }}>{level}</span>
          <span>🎯 {prog.enrolled}/{prog.total} {L(lang, "f révision", "in review", "en révision")}</span>
          <span>🏆 {prog.mastered} {L(lang, "t7afdou", "mastered", "maîtrisés")}</span>
        </div>
        <div className="mt-2"><ProgressBar value={prog.total ? prog.enrolled / prog.total : 0} color="#C1272D" /></div>
        <p className="text-sm font-semibold text-ink/65 mt-2">
          {L(lang,
            "⚠️ Lkalemat kaytbdlou 3la hsab lmdina (Casablanca ≠ Tanger ≠ Agadir). Ila chi kelma ghalta f mdintek, goulha lina!",
            "⚠️ Darija forms vary by region (Casablanca ≠ Tangier ≠ Agadir). If a word is wrong in your city, flag it!",
            "⚠️ Les formes varient selon la région. Si un mot est faux dans ta ville, dis-le !")}
        </p>
      </div>
      <div className="flex gap-2 mt-4 overflow-x-auto no-scrollbar pb-1" role="tablist">
        {tabs.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}
            className={`shrink-0 rounded-full px-4 py-2.5 min-h-[44px] font-extrabold ${tab === t.id ? "bg-ink text-cream" : "bg-paper text-ink/70 shadow-card"}`}>
            {t.label}
          </button>
        ))}
      </div>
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
    back: `${w.darija} ${w.arabic} — ${w.english}`, example: w.exampleFr, source: "🇲🇦 Darija",
  }]));
}

function WordCard({ w, lang, enrolled, onEnroll }: { w: Loanword; lang: HelpLang; enrolled: boolean; onEnroll: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="bg-paper rounded-3xl shadow-card p-4">
      <button type="button" onClick={() => setOpen(!open)} className="w-full text-left min-h-[44px]">
        <div className="flex flex-wrap items-baseline gap-x-2">
          <span className="font-black text-xl">{w.darija}</span>
          <span className="font-bold text-ink/70" dir="rtl" lang="ar">{w.arabic}</span>
          <span aria-hidden>→</span>
          <span className="font-black text-xl text-[#0B6B8A] dark:text-sky-300">{w.french}</span>
          {w.shift !== "same" && <span className="text-xs font-black bg-[#9A3412] text-white rounded-full px-2 py-0.5">⚠️ faux ami</span>}
          <span className="ml-auto text-xs font-black bg-bubble rounded-full px-2 py-0.5">{w.level}</span>
        </div>
        <div className="font-semibold text-ink/65 mt-0.5">{w.english}</div>
      </button>
      {open && (
        <div className="mt-2 space-y-1.5 anim-slide-up">
          <p className="font-semibold">🗣️ Darija: <b>{w.pronDarija}</b> · 🇫🇷 Français: <b>{w.pronFr}</b></p>
          <p className="font-semibold text-ink/75">{L(lang, w.noteDarija, w.noteEn, w.noteEn)}</p>
          <p className="bg-bubble rounded-2xl px-3 py-2 font-semibold">🇲🇦 {w.exampleDarija}</p>
          <p className="bg-bubble rounded-2xl px-3 py-2 font-semibold">🇫🇷 {w.exampleFr}</p>
          <button type="button" disabled={enrolled} onClick={onEnroll}
            className="pressable rounded-full px-4 py-2 min-h-[44px] font-extrabold bg-[#178A4C] text-white disabled:opacity-50">
            {enrolled ? `✅ ${L(lang, "F révision", "In review", "En révision")}` : `➕ ${L(lang, "Zidha l révision", "Add to review", "Ajouter à la révision")}`}
          </button>
        </div>
      )}
    </div>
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
      <input value={query} onChange={(e) => setQuery(e.target.value)} type="search"
        placeholder={L(lang, "🔎 9alleb: tomobil, biro, formaj…", "🔎 Search: tomobil, biro, formaj…", "🔎 Chercher : tomobil, biro…")}
        className="w-full rounded-2xl bg-paper shadow-card px-4 py-3 font-semibold text-base" />
      <div className="flex gap-2 mt-3 overflow-x-auto no-scrollbar pb-1">
        <button type="button" onClick={() => setCat("all")} className={`shrink-0 rounded-full px-3.5 py-2 min-h-[44px] font-extrabold text-sm ${cat === "all" ? "bg-ink text-cream" : "bg-paper shadow-card"}`}>
          {L(lang, "Kolchi", "All", "Tout")} ({loanPool(level).length})
        </button>
        {(Object.keys(loanCategoryMeta) as LoanCategory[]).map((c) => (
          <button key={c} type="button" onClick={() => setCat(c)} className={`shrink-0 rounded-full px-3.5 py-2 min-h-[44px] font-extrabold text-sm ${cat === c ? "bg-ink text-cream" : "bg-paper shadow-card"}`}>
            {loanCategoryMeta[c].emoji} {L(lang, loanCategoryMeta[c].darija, loanCategoryMeta[c].english, loanCategoryMeta[c].francais)}
          </button>
        ))}
        <button type="button" onClick={() => setCat("faux")} className={`shrink-0 rounded-full px-3.5 py-2 min-h-[44px] font-extrabold text-sm ${cat === "faux" ? "bg-[#9A3412] text-white" : "bg-paper shadow-card"}`}>
          ⚠️ Faux amis
        </button>
      </div>

      {card && (
        <div className="rounded-3xl p-5 mt-4 text-white shadow-card" style={{ background: "linear-gradient(135deg,#9A3412,#C1272D)" }}>
          <div className="text-sm font-black text-white/85">🃏 FLASHCARD · {L(lang, "chno hiya b français?", "what is it in French?", "en français ?")}</div>
          <div className="text-3xl font-black mt-1">{card.darija} <span className="text-2xl" dir="rtl" lang="ar">{card.arabic}</span></div>
          <div className="font-semibold text-white/85">{card.exampleDarija}</div>
          {revealed ? (
            <div className="mt-3 anim-slide-up">
              <div className="text-2xl font-black">🇫🇷 {card.french}</div>
              <div className="font-semibold text-white/90">{card.exampleFr}</div>
              <div className="flex flex-wrap gap-2 mt-3">
                <button type="button" className="pressable rounded-full bg-white text-[#1E2A32] font-black px-4 py-2.5 min-h-[44px]"
                  onClick={() => { enrollWord(update, card); onXp(2); setRevealed(false); setFlash(flash + 1); }}>
                  ✅ {L(lang, "3reft-ha!", "I knew it!", "Je savais !")}
                </button>
                <button type="button" className="pressable rounded-full bg-black/30 text-white font-black px-4 py-2.5 min-h-[44px]"
                  onClick={() => { enrollWord(update, card); setRevealed(false); setFlash(flash + 1); }}>
                  🤔 {L(lang, "Ma 3reftch — zidha l révision", "Didn't know — add to review", "Je ne savais pas")}
                </button>
              </div>
            </div>
          ) : (
            <button type="button" className="pressable rounded-full bg-white text-[#1E2A32] font-black px-5 py-2.5 min-h-[44px] mt-3" onClick={() => setRevealed(true)}>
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
          <p className="font-semibold text-ink/65 text-center">…{pool.length - 80} {L(lang, "kalemat khrin — sta3mel l9alb wla catégories", "more words — use search or categories", "autres mots — utilise la recherche")}</p>
        )}
        {pool.length === 0 && <p className="font-bold text-ink/70 text-center py-6">{L(lang, "Ma l9ina walo 🤔", "Nothing found 🤔", "Rien trouvé 🤔")}</p>}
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
      <p className="font-semibold text-ink/70">
        {L(lang,
          "Hadou af3al français wllaou darija: kan- + verbe, ghadi n- + verbe. B français, lverbe kaytbdel 3la hsab chkoun.",
          "French verbs that became Darija: kan- + verb, ghadi n- + verb. In French the verb changes with the person.",
          "Des verbes français devenus darija. En français, le verbe change selon la personne.")}
      </p>
      <div className="grid gap-2.5 mt-3">
        {loanVerbs.map((v: LoanVerb) => {
          const enrolled = !!state.srs?.[loanVerbSrsId(v.id)];
          return (
            <div key={v.id} className="bg-paper rounded-3xl shadow-card p-4">
              <button type="button" onClick={() => setOpen(open === v.id ? null : v.id)} className="w-full text-left min-h-[44px]">
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <span className="font-black text-xl">{v.darija}</span>
                  <span className="font-bold text-ink/70" dir="rtl" lang="ar">{v.arabic}</span>
                  <span aria-hidden>→</span>
                  <span className="font-black text-xl text-[#0B6B8A] dark:text-sky-300">{v.french}</span>
                  <span className="ml-auto text-xs font-black bg-bubble rounded-full px-2 py-0.5">{v.level}</span>
                </div>
                <div className="font-semibold text-ink/65">{v.english}</div>
              </button>
              {open === v.id && (
                <div className="mt-2 space-y-1.5 anim-slide-up">
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="bg-bubble rounded-2xl px-2 py-2"><div className="text-xs font-black text-ink/65">DABA</div><b>{v.present}</b></div>
                    <div className="bg-bubble rounded-2xl px-2 py-2"><div className="text-xs font-black text-ink/65">GHADI</div><b>{v.future}</b></div>
                    <div className="bg-bubble rounded-2xl px-2 py-2"><div className="text-xs font-black text-ink/65">SALIT</div><b>{v.past}</b></div>
                  </div>
                  <p className="font-semibold">🇫🇷 je → <b>{v.frenchJe}</b></p>
                  <p className="bg-bubble rounded-2xl px-3 py-2 font-semibold">🇲🇦 {v.exampleDarija}</p>
                  <p className="bg-bubble rounded-2xl px-3 py-2 font-semibold">🇫🇷 {v.exampleFr}</p>
                  <button type="button" disabled={enrolled}
                    onClick={() => {
                      update((s) => enroll(s, [{ id: loanVerbSrsId(v.id), kind: "verb", front: v.french, back: `${v.darija} — ${v.english}`, example: v.exampleFr, source: "🇲🇦 Darija" }]));
                      onXp(1);
                    }}
                    className="pressable rounded-full px-4 py-2 min-h-[44px] font-extrabold bg-[#178A4C] text-white disabled:opacity-50">
                    {enrolled ? `✅ ${L(lang, "F révision", "In review", "En révision")}` : `➕ ${L(lang, "Zidou l révision", "Add to review", "Ajouter à la révision")}`}
                  </button>
                </div>
              )}
            </div>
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
    <span>
      {parts.map((p, i) => p.loan ? (
        <button key={i} type="button" onClick={() => onTap(p.t)}
          className="font-black underline decoration-[#C1272D] decoration-2 underline-offset-2 rounded px-0.5 bg-[#C1272D]/10">
          {p.t}
        </button>
      ) : <span key={i}>{p.t}</span>)}
    </span>
  );
}

function DialoguesTab({ lang }: { lang: HelpLang }) {
  const [openId, setOpenId] = useState<string | null>(loanDialogues[0]?.id ?? null);
  const [showFr, setShowFr] = useState(true);
  const [tapped, setTapped] = useState<Loanword | null>(null);
  return (
    <div className="mt-3">
      <p className="font-semibold text-ink/70">
        {L(lang,
          "Mohadatat b Darija m3emrin b français (lkalemat l7amra). Klik 3la ay kelma bach tchouf aselha.",
          "Darija conversations full of French (red words). Tap any highlighted word to see its origin.",
          "Conversations en darija pleines de français (mots en rouge). Touche un mot pour voir son origine.")}
      </p>
      <button type="button" onClick={() => setShowFr(!showFr)} aria-pressed={showFr}
        className="pressable rounded-full px-4 py-2 min-h-[44px] font-extrabold bg-paper shadow-card mt-2">
        {showFr ? "🇫🇷 " + L(lang, "Khbi français (testi rassek)", "Hide French (test yourself)", "Cacher le français") : "🇫🇷 " + L(lang, "Werini français", "Show French", "Montrer le français")}
      </button>
      {tapped && (
        <div className="bg-paper rounded-3xl shadow-card p-4 mt-3 anim-slide-up border-2 border-[#C1272D]">
          <div className="font-black text-lg">{tapped.darija} <span dir="rtl" lang="ar">{tapped.arabic}</span> → <span className="text-[#0B6B8A] dark:text-sky-300">{tapped.french}</span></div>
          <p className="font-semibold text-ink/75">{L(lang, tapped.noteDarija, tapped.noteEn, tapped.noteEn)}</p>
          <p className="font-semibold">🇫🇷 {tapped.exampleFr}</p>
          <button type="button" onClick={() => setTapped(null)} className="font-extrabold text-ink/65 mt-1 min-h-[44px]">✕ {L(lang, "Sed", "Close", "Fermer")}</button>
        </div>
      )}
      <div className="grid gap-2.5 mt-3">
        {loanDialogues.map((d) => (
          <div key={d.id} className="bg-paper rounded-3xl shadow-card overflow-hidden">
            <button type="button" onClick={() => setOpenId(openId === d.id ? null : d.id)}
              className="w-full text-left px-4 py-3.5 min-h-[52px] flex items-center gap-2">
              <span className="text-2xl">{d.emoji}</span>
              <span className="font-black">{L(lang, d.titleDarija, d.titleEn, d.titleFr)}</span>
              <span className="ml-auto font-black text-ink/65">{openId === d.id ? "▲" : "▼"}</span>
            </button>
            {openId === d.id && (
              <div className="px-4 pb-4 grid gap-2.5 anim-slide-up">
                {d.turns.map((t, i) => (
                  <div key={i} className={`rounded-2xl px-3.5 py-2.5 max-w-[92%] ${i % 2 ? "bg-bubble ml-auto" : "bg-cream"}`}>
                    <div className="text-xs font-black text-ink/60">{t.speaker}</div>
                    <p className="font-semibold leading-relaxed">
                      <Highlighted text={t.darija} forms={t.loanwords}
                        onTap={(form) => setTapped(loanwordByDarija(form) ?? null)} />
                    </p>
                    {showFr && <p className="font-semibold text-[#0B6B8A] dark:text-sky-300 mt-1">🇫🇷 {t.french}</p>}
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
      <div className="bg-paper rounded-3xl shadow-card p-6 text-center mt-3 space-y-3">
        <div className="text-6xl" aria-hidden>🇲🇦🇫🇷</div>
        <p className="font-black text-xl">{L(lang, "Ch7al kat3raf deja?", "How much do you already know?", "Tu sais déjà combien ?")}</p>
        <p className="font-semibold text-ink/70">
          {L(lang,
            `10 as2ila: khammen asel lkelma, beddel ljomla mn Darija l français. Daba 3ndek ${prog.enrolled} kelma f révision w ${prog.mastered} t7afdou.`,
            `10 questions: guess the origin, transform Darija sentences into French. You have ${prog.enrolled} words in review, ${prog.mastered} mastered.`,
            `10 questions. Tu as ${prog.enrolled} mots en révision, ${prog.mastered} maîtrisés.`)}
        </p>
        <ChunkyButton color="#C1272D" onClick={() => { setQuestions(genLoanQuiz(state)); setIdx(0); setScore(0); setPicked(null); }}>
          {L(lang, "Bda lquiz ▶", "Start the quiz ▶", "Commencer ▶")}
        </ChunkyButton>
      </div>
    );
  }
  if (idx >= questions.length) {
    return (
      <div className="bg-paper rounded-3xl shadow-card p-6 text-center mt-3 space-y-3 relative overflow-hidden">
        {score >= 7 && <Confetti />}
        <div className="text-6xl" aria-hidden>{score >= 8 ? "🏆" : score >= 5 ? "🎉" : "💪"}</div>
        <p className="font-black text-2xl">{score}/{questions.length}</p>
        <p className="font-semibold text-ink/70">
          {L(lang,
            score >= 8 ? "Nta deja kat3raf français bzaf! Ghir zid l9awa3id w ghadi tehdar b tala9a." : "Mzyan! Lkalemat li ghlatti fihom dkhlou l révision dyalek automatiquement.",
            score >= 8 ? "You already know a lot of French! Add grammar and you'll speak fluently." : "Good! The words you missed were added to your review automatically.",
            score >= 8 ? "Tu connais déjà beaucoup de français !" : "Bien ! Les mots manqués sont en révision.")}
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <ChunkyButton color="#C1272D" onClick={() => { setQuestions(genLoanQuiz(state)); setIdx(0); setScore(0); setPicked(null); }}>
            🔁 {L(lang, "3awed", "Again", "Encore")}
          </ChunkyButton>
          <GhostButton onClick={() => setQuestions(null)}>{L(lang, "Rje3", "Back", "Retour")}</GhostButton>
        </div>
      </div>
    );
  }
  const q = questions[idx];
  const correct = picked === q.answer;
  return (
    <div className="mt-3">
      <div className="flex items-center gap-2 font-black text-ink/70">
        <span>{idx + 1}/{questions.length}</span>
        <span className="flex-1"><ProgressBar value={idx / questions.length} color="#C1272D" /></span>
        <span>⭐ {score}</span>
      </div>
      <div className="bg-paper rounded-3xl shadow-card p-5 mt-3">
        <p className="font-black text-lg leading-snug">{q.prompt}</p>
        <p className="font-semibold text-ink/65 mt-1">{q.sub}</p>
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
                className={`pressable text-left rounded-2xl px-4 py-3 min-h-[52px] font-extrabold border-2 ${
                  picked && isAnswer ? "bg-good border-transparent text-[#123524]"
                  : picked && isPicked ? "bg-bad border-transparent text-[#4A0E0E]"
                  : "bg-bubble border-transparent"}`}>
                {o}{picked && isAnswer ? " ✅" : picked && isPicked ? " ❌" : ""}
              </button>
            );
          })}
        </div>
        {picked && (
          <div className="mt-3 anim-slide-up">
            <p className={`rounded-2xl px-4 py-3 font-black ${correct ? "bg-good text-[#123524]" : "bg-bad text-[#4A0E0E]"}`}>
              {correct ? "🎉 " + L(lang, "S7i7! Kat3rafha deja", "Correct! You already knew it", "Correct ! Tu le savais déjà") : "🦊 " + L(lang, "La — daba 3reftiha, w dkhlat l révision", "Not quite — now you know it, and it's in your review", "Pas tout à fait — c'est en révision")}
            </p>
            <p className="font-semibold text-ink/75 mt-2">{L(lang, q.whyDarija, q.whyEn, q.whyEn)}</p>
            <ChunkyButton color="#C1272D" onClick={() => { setIdx(idx + 1); setPicked(null); }}>
              {L(lang, "Zid ▶", "Next ▶", "Suivant ▶")}
            </ChunkyButton>
          </div>
        )}
      </div>
    </div>
  );
}
