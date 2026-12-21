"use client";

/**
 * Pedagogy training for street French: noticing, word families,
 * pronunciation, hearing-in-head, speed ladder, retell, repair,
 * one-minute fluency, micro-reading, diagnosis + prescription.
 * French taught stays French; Darija explanation pure Arabic script.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import type { HelpLang } from "../lib/types";
import { dayKey, type ProgressState } from "../lib/storage";
import { pick as L } from "../lib/i18n";
import { personalize } from "../lib/identity";
import { lookupWord, type LookupResult } from "../lib/lookup";
import { haptic } from "../lib/soul";
import { checkStreetTyped } from "../lib/street";
import { withPhraseStage } from "../lib/street-method";
import {
  MODE_LABEL, SKILL_LABEL, canDoMilestones, checkGap, checkRetell,
  collocationFamilies, diagnose, fluencyTopics, gapItems, ladderRounds,
  microReadings, minimalPairs, noticingItems, pedagogyStats,
  pronunciationGuide, repairPhrases, withSkillResult,
  type PedagogyMode,
} from "../lib/street-pedagogy";
import { CompanionReaction } from "./Soul";
import { Btn, Heading, Meta, Panel, Pill, Progress, Row } from "./ui";

type Update = (fn: (s: ProgressState) => ProgressState) => void;
type OnWord = (r: LookupResult) => void;

function TapText({ text, onWord, className = "" }: { text: string; onWord: OnWord; className?: string }) {
  return (
    <span className={className}>
      {personalize(text).split(/(\s+)/).map((token, i) =>
        token.trim() ? (
          <button key={i} type="button" onClick={() => onWord(lookupWord(token))}
            className="rounded px-0.5 underline decoration-dotted decoration-muted/60 underline-offset-4">{token}</button>
        ) : <span key={i}>{token}</span>)}
    </span>
  );
}

function Shell({ mode, lang, onExit, children }: {
  mode: PedagogyMode; lang: HelpLang; onExit: () => void; children: React.ReactNode;
}) {
  return (
    <div className="pb-10 max-w-3xl mx-auto">
      <Btn variant="link" onClick={onExit}>← {L(lang, "فرنسية الشارع والعبارات", "Street French", "Français de rue")}</Btn>
      <Heading title={L(lang, MODE_LABEL[mode].darija, MODE_LABEL[mode].en, MODE_LABEL[mode].fr)} />
      <Meta className="mt-1">{L(lang, MODE_LABEL[mode].descDarija, MODE_LABEL[mode].en, MODE_LABEL[mode].fr)}</Meta>
      {children}
    </div>
  );
}

function Done({ lang, pct, onExit }: { lang: HelpLang; pct: number; onExit: () => void }) {
  return (
    <Panel className="mt-4 anim-pop">
      <CompanionReaction lang={lang} event="finish" seed={pct} />
      <p className="font-semibold text-lg mt-2">{pct}%</p>
      <Btn variant="primary" className="mt-3" onClick={onExit}>
        {L(lang, "رجع", "Back", "Retour")}
      </Btn>
    </Panel>
  );
}

const inputCls = "mt-3 w-full rounded-xl border border-line bg-surface2 px-4 py-3 text-base font-semibold outline-none focus:border-muted";

/* ---------------- noticing ---------------- */

function Noticing({ lang, update, onExit, onWord }: Props) {
  const seed = useMemo(() => Number(dayKey(new Date()).replaceAll("-", "")), []);
  const items = useMemo(() => noticingItems(8, seed), [seed]);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const item = items[i];
  if (!item) {
    const pct = Math.round((score / Math.max(1, items.length)) * 100);
    return <Shell mode="noticing" lang={lang} onExit={onExit}><Done lang={lang} pct={pct} onExit={onExit} /></Shell>;
  }
  const options = [item.phrase.street, item.phrase.safe];
  return (
    <Shell mode="noticing" lang={lang} onExit={onExit}>
      <div className="flex items-center gap-3 mt-4">
        <div className="flex-1"><Progress value={i / items.length} /></div>
        <span className="font-semibold text-muted text-sm">{i + 1}/{items.length}</span>
      </div>
      <Panel className="mt-4">
        <Meta>{L(lang, "مع صاحبك، شنو غادي تقول بصح؟", "With a friend, what would you really say?", "Avec un ami, tu dis quoi ?")}</Meta>
        <p dir="auto" className="font-semibold text-lg mt-1">{item.phrase.meaningDarija}</p>
        <div className="grid gap-2.5 mt-4">
          {options.map((opt) => (
            <button key={opt} type="button" disabled={picked !== null}
              onClick={() => {
                setPicked(opt);
                const ok = opt === item.phrase.street;
                if (ok) setScore((s) => s + 1);
                haptic(ok ? 14 : 30);
              }}
              className={`text-left rounded-2xl border px-4 py-3 font-semibold text-lg break-words min-h-[52px] pressable ${
                picked === opt ? (opt === item.phrase.street ? "border-leaf bg-good" : "border-bad bg-bad") : "border-line bg-surface2"}`}>
              « {personalize(opt)} »
            </button>
          ))}
        </div>
        {picked !== null && (
          <div className="mt-4 anim-pop grid gap-2">
            <div className="grid sm:grid-cols-2 gap-2.5">
              <div className="rounded-2xl bg-surface2 px-4 py-3">
                <Meta>{L(lang, "آمنة في كل بلاصة", "Safe anywhere", "Sûre partout")}</Meta>
                <p className="font-semibold break-words"><TapText text={item.phrase.safe} onWord={onWord} /></p>
              </div>
              <div className="rounded-2xl bg-surface2 px-4 py-3">
                <Meta>{L(lang, "ديال الشارع", "Street version", "Version de rue")}</Meta>
                <p className="font-semibold break-words"><TapText text={item.phrase.street} onWord={onWord} /></p>
              </div>
            </div>
            {item.changedStreet.length > 0 && (
              <p dir="auto" className="font-semibold text-muted">
                {L(lang, "شنو تبدل: ", "What changed: ", "Ce qui change : ")}
                {item.changedSafe.join("، ") || "—"} ← {item.changedStreet.join("، ")}
              </p>
            )}
            {item.contractions.length > 0 && (
              <p className="font-semibold text-muted">
                {L(lang, "الاختصارات: ", "Contractions: ", "Contractions : ")}{item.contractions.join(" · ")}
              </p>
            )}
            <p dir="auto" className="font-semibold">{item.phrase.whenDarija}</p>
            <Btn variant="primary" onClick={() => {
              setPicked(null);
              if (i + 1 >= items.length) {
                update((s) => withSkillResult(s, "noticing",
                  Math.round((score / items.length) * 100), 20));
              }
              setI(i + 1);
            }}>
              {L(lang, "اللي جاية", "Next", "Suivante")}
            </Btn>
          </div>
        )}
      </Panel>
    </Shell>
  );
}

/* ---------------- families + repair (learn lists with recall) ---------------- */

function Families({ lang, update, onExit, onWord }: Props) {
  const [open, setOpen] = useState<string>(collocationFamilies[0]?.id ?? "");
  return (
    <Shell mode="families" lang={lang} onExit={onExit}>
      {collocationFamilies.map((fam) => (
        <Panel key={fam.id} className="mt-3">
          <button type="button" className="w-full text-left pressable" aria-expanded={open === fam.id}
            onClick={() => setOpen(open === fam.id ? "" : fam.id)}>
            <span className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold text-xl">« {fam.baseFr} »</span>
              <span dir="auto" className="font-semibold text-muted">{fam.titleDarija}</span>
              <span aria-hidden className="ml-auto text-muted">{open === fam.id ? "▾" : "›"}</span>
            </span>
          </button>
          {open === fam.id && (
            <div className="mt-3 anim-slide-up">
              <p dir="auto" className="font-semibold text-muted">{fam.noteDarija}</p>
              <div className="divide-y divide-line mt-2">
                {fam.items.map((it) => (
                  <div key={it.fr} className="py-2.5">
                    <p className="font-semibold text-lg break-words"><TapText text={it.fr} onWord={onWord} /></p>
                    <p dir="auto" className="font-semibold text-muted">{it.meaningDarija}</p>
                    <p className="font-semibold break-words mt-0.5">« <TapText text={it.exampleFr} onWord={onWord} /> »</p>
                  </div>
                ))}
              </div>
              <Btn variant="secondary" className="mt-2"
                onClick={() => update((s) => withSkillResult(s, "families", 80, 10))}>
                {L(lang, "قريتها بصوت عالي", "I read it aloud", "Je l'ai lue à voix haute")}
              </Btn>
            </div>
          )}
        </Panel>
      ))}
    </Shell>
  );
}

function Repair({ lang, update, onExit, onWord }: Props) {
  const [i, setI] = useState(0);
  const [text, setText] = useState("");
  const [feedback, setFeedback] = useState<{ correct: boolean; close: boolean } | null>(null);
  const [score, setScore] = useState(0);
  const items = useMemo(() => repairPhrases.slice(0, 10), []);
  const item = items[i];
  if (!item) {
    const pct = Math.round((score / items.length) * 100);
    return <Shell mode="repair" lang={lang} onExit={onExit}><Done lang={lang} pct={pct} onExit={onExit} /></Shell>;
  }
  return (
    <Shell mode="repair" lang={lang} onExit={onExit}>
      <Panel className="mt-4">
        <Meta>{i + 1}/{items.length} · {L(lang, "قولها بصوت عالي، من بعد كتبها", "Say it aloud, then type it", "Dis-la, puis écris-la")}</Meta>
        <p dir="auto" className="font-semibold text-lg mt-2">{item.meaningDarija}</p>
        <p dir="auto" className="font-semibold text-muted">{item.whenDarija}</p>
        <input value={text} onChange={(e) => setText(e.target.value)} className={inputCls}
          placeholder={L(lang, "كتب العبارة هنا", "Type the phrase here", "Écris la phrase")} />
        {feedback === null ? (
          <Btn variant="primary" className="mt-3" onClick={() => {
            const r = checkStreetTyped(text, [item.fr, item.safeFr]);
            setFeedback(r);
            if (r.correct) setScore((s) => s + 1);
            haptic(r.correct ? 14 : 30);
          }}>{L(lang, "شوف", "Check", "Vérifier")}</Btn>
        ) : (
          <div className="mt-3 anim-pop">
            <p className="font-semibold text-lg break-words">
              {feedback.correct ? "✓ " : ""}« <TapText text={item.fr} onWord={onWord} /> »
            </p>
            <p className="font-semibold text-muted break-words">
              {L(lang, "الصيغة الآمنة: ", "Safe form: ", "Forme sûre : ")}« {personalize(item.safeFr)} »
            </p>
            <Btn variant="primary" className="mt-3" onClick={() => {
              setText(""); setFeedback(null);
              if (i + 1 >= items.length) {
                update((s) => withSkillResult(s, "repair",
                  Math.round((score / items.length) * 100), 20));
              }
              setI(i + 1);
            }}>{L(lang, "اللي جاية", "Next", "Suivante")}</Btn>
          </div>
        )}
      </Panel>
      <Panel className="mt-3" title={L(lang, "كل عبارات الإنقاذ", "All rescue phrases", "Toutes les phrases de secours")}>
        <div className="divide-y divide-line">
          {repairPhrases.map((r) => (
            <Row key={r.id} title={`« ${personalize(r.fr)} »`} meta={r.meaningDarija} />
          ))}
        </div>
      </Panel>
    </Shell>
  );
}

/* ---------------- pronunciation + dictation ---------------- */

function Pronunciation({ lang, update, onExit, onWord }: Props) {
  const seed = useMemo(() => Number(dayKey(new Date()).replaceAll("-", "")), []);
  const items = useMemo(() => noticingItems(6, seed + 3).map((n) => n.phrase), [seed]);
  const [i, setI] = useState(0);
  const phrase = items[i];
  if (!phrase) {
    return <Shell mode="pronunciation" lang={lang} onExit={onExit}><Done lang={lang} pct={100} onExit={onExit} /></Shell>;
  }
  const guide = pronunciationGuide(phrase.street);
  return (
    <Shell mode="pronunciation" lang={lang} onExit={onExit}>
      <Panel className="mt-4">
        <Meta>{i + 1}/{items.length} · {L(lang, "قراها بصوت عالي ثلاثة مرات، كل مرة أسرع", "Read it aloud three times, faster each time", "Lis-la trois fois, plus vite")}</Meta>
        <p className="font-semibold text-2xl leading-relaxed break-words mt-3">
          <TapText text={phrase.street} onWord={onWord} />
        </p>
        <div className="grid gap-2 mt-4 font-semibold">
          <div>{L(lang, "الإيقاع: ", "Rhythm: ", "Rythme : ")}<span className="break-words">{guide.rhythm}</span></div>
          {guide.respelling && <div>{L(lang, "النطق المكتوب: ", "Written pronunciation: ", "Prononciation écrite : ")}<span className="break-words">{guide.respelling}</span></div>}
          {guide.liaisons.length > 0 && (
            <div>{L(lang, "الربط بين الكلمات: ", "Linking sounds: ", "Liaisons : ")}
              {guide.liaisons.map((x) => `${x.after}‿${x.sound}`).join(" · ")}</div>
          )}
          {guide.elisions.length > 0 && (
            <div>{L(lang, "الحذف: ", "Elisions: ", "Élisions : ")}{guide.elisions.join(" · ")}</div>
          )}
          <p dir="auto" className="text-muted">{phrase.meaningDarija}</p>
        </div>
        <Btn variant="primary" className="mt-4" onClick={() => {
          haptic(12);
          if (i + 1 >= items.length) update((s) => withSkillResult(s, "pronunciation", 100, 15));
          setI(i + 1);
        }}>{L(lang, "قلتها بصوت عالي", "I said it aloud", "Je l'ai dite à voix haute")}</Btn>
      </Panel>
      <Panel className="mt-3" title={L(lang, "أصوات كتشابه", "Sounds that look alike", "Sons qui se ressemblent")}>
        <div className="divide-y divide-line">
          {minimalPairs.map((p) => (
            <div key={p.id} className="py-2.5">
              <p className="font-semibold text-lg">
                <TapText text={p.aFr} onWord={onWord} /> · <TapText text={p.bFr} onWord={onWord} />
              </p>
              <p dir="auto" className="font-semibold text-muted">
                {p.aMeaningDarija} / {p.bMeaningDarija} — {p.noteDarija}
              </p>
            </div>
          ))}
        </div>
      </Panel>
    </Shell>
  );
}

function Dictation({ lang, update, onExit, onWord }: Props) {
  const seed = useMemo(() => Number(dayKey(new Date()).replaceAll("-", "")), []);
  const items = useMemo(() => gapItems(8, seed), [seed]);
  const [i, setI] = useState(0);
  const [text, setText] = useState("");
  const [feedback, setFeedback] = useState<{ correct: boolean; close: boolean } | null>(null);
  const [score, setScore] = useState(0);
  const item = items[i];
  if (!item) {
    const pct = Math.round((score / Math.max(1, items.length)) * 100);
    return <Shell mode="dictation" lang={lang} onExit={onExit}><Done lang={lang} pct={pct} onExit={onExit} /></Shell>;
  }
  const guide = pronunciationGuide(item.phrase.street);
  return (
    <Shell mode="dictation" lang={lang} onExit={onExit}>
      <Panel className="mt-4">
        <Meta>{i + 1}/{items.length} · {L(lang, "شوف النطق وخمن الكلمة الناقصة", "See the pronunciation, guess the missing word", "Vois la prononciation, devine le mot")}</Meta>
        {guide.respelling && <p className="font-semibold text-muted mt-2 break-words">{guide.respelling}</p>}
        <p className="font-semibold text-2xl break-words mt-2">{personalize(item.gapped)}</p>
        <p dir="auto" className="font-semibold text-muted mt-1">{item.phrase.meaningDarija}</p>
        <input value={text} onChange={(e) => setText(e.target.value)} className={inputCls}
          placeholder={L(lang, "الكلمة الناقصة", "The missing word", "Le mot manquant")} />
        {feedback === null ? (
          <Btn variant="primary" className="mt-3" onClick={() => {
            const r = checkGap(text, item);
            setFeedback(r);
            if (r.correct) setScore((s) => s + 1);
            haptic(r.correct ? 14 : 30);
          }}>{L(lang, "شوف", "Check", "Vérifier")}</Btn>
        ) : (
          <div className="mt-3 anim-pop">
            <p className="font-semibold text-lg break-words">
              {feedback.correct ? "✓ " : ""}« <TapText text={item.phrase.street} onWord={onWord} /> »
            </p>
            <Btn variant="primary" className="mt-3" onClick={() => {
              setText(""); setFeedback(null);
              if (i + 1 >= items.length) {
                update((s) => withSkillResult(s, "dictation",
                  Math.round((score / items.length) * 100), 20));
              }
              setI(i + 1);
            }}>{L(lang, "اللي جاية", "Next", "Suivante")}</Btn>
          </div>
        )}
      </Panel>
    </Shell>
  );
}

/* ---------------- speed ladder ---------------- */

function Ladder({ lang, state, update, onExit, onWord }: Props) {
  const seed = useMemo(() => Number(dayKey(new Date()).replaceAll("-", "")), []);
  const [rounds] = useState(() => ladderRounds(state, seed));
  const [round, setRound] = useState(0);
  const [left, setLeft] = useState<number | null>(null);
  const [said, setSaid] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => () => { if (timer.current) clearInterval(timer.current); }, []);
  const current = rounds[round];
  if (!current) {
    return <Shell mode="ladder" lang={lang} onExit={onExit}><Done lang={lang} pct={100} onExit={onExit} /></Shell>;
  }
  function start() {
    setLeft(current.seconds);
    if (timer.current) clearInterval(timer.current);
    timer.current = setInterval(() => {
      setLeft((v) => {
        if (v === null || v <= 1) {
          if (timer.current) clearInterval(timer.current);
          return 0;
        }
        return v - 1;
      });
    }, 1000);
  }
  return (
    <Shell mode="ladder" lang={lang} onExit={onExit}>
      <Panel className="mt-4">
        <div className="flex items-center gap-3">
          <div className="flex-1"><Progress value={round / rounds.length} /></div>
          <span className="font-semibold text-muted text-sm">
            {round + 1}/{rounds.length} · {current.seconds} {L(lang, "ثانية", "seconds", "secondes")}
          </span>
        </div>
        <Meta className="mt-3">
          {L(lang, "قول كل عبارة بصوت عالي قبل ما يسالي الوقت، القديمة والجديدة مخلطة",
            "Say every phrase aloud before time runs out, old and new mixed.",
            "Dis chaque phrase avant la fin du temps.")}
        </Meta>
        <div className="grid gap-2 mt-3">
          {current.phrases.map((p) => (
            <p key={p.id} className="font-semibold text-lg break-words rounded-2xl bg-surface2 px-4 py-2.5">
              <TapText text={p.street} onWord={onWord} />
            </p>
          ))}
        </div>
        {left === null ? (
          <Btn variant="primary" className="mt-4 w-full" onClick={start}>
            {L(lang, "ابدا الوقت", "Start the timer", "Lancer le temps")}
          </Btn>
        ) : (
          <div className="mt-4">
            <p className="font-semibold text-3xl text-center">{left}</p>
            <div className="flex flex-wrap gap-2 mt-3">
              <Btn variant="primary" onClick={() => {
                if (timer.current) clearInterval(timer.current);
                setLeft(null);
                setSaid((s) => s + current.phrases.length);
                update((s) => {
                  let next = s;
                  for (const p of current.phrases) next = withPhraseStage(next, p.id, 2);
                  if (round + 1 >= rounds.length) next = withSkillResult(next, "ladder", 100, 25);
                  return next;
                });
                setRound(round + 1);
              }}>
                {L(lang, "قلتهم كلهم", "I said them all", "Je les ai toutes dites")}
              </Btn>
              <Btn variant="secondary" onClick={() => {
                if (timer.current) clearInterval(timer.current);
                setLeft(null);
                setRound(round + 1);
              }}>
                {L(lang, "ما كملتش", "Not finished", "Pas fini")}
              </Btn>
            </div>
            {said > 0 && <Meta className="mt-2">{said} {L(lang, "عبارة تقالت بسرعة", "phrases said fast", "phrases dites vite")}</Meta>}
          </div>
        )}
      </Panel>
    </Shell>
  );
}

/* ---------------- retell + fluency ---------------- */

function Retell({ lang, update, onExit, onWord }: Props) {
  const seed = useMemo(() => Number(dayKey(new Date()).replaceAll("-", "")) % fluencyTopics.length, []);
  const [idx, setIdx] = useState(seed);
  const [text, setText] = useState("");
  const [result, setResult] = useState<ReturnType<typeof checkRetell> | null>(null);
  const topic = fluencyTopics[idx % fluencyTopics.length];
  return (
    <Shell mode="retell" lang={lang} onExit={onExit}>
      <Panel className="mt-4">
        <p dir="auto" className="font-semibold text-lg">{topic.titleDarija}</p>
        <p className="font-semibold text-xl break-words mt-2">« <TapText text={topic.promptFr} onWord={onWord} /> »</p>
        <Meta className="mt-3">{L(lang, "جمل تعاونك تبدا:", "Starters to help you:", "Pour commencer :")}</Meta>
        <div className="grid gap-1 mt-1">
          {topic.startersFr.map((s) => (
            <p key={s} className="font-semibold break-words">« <TapText text={s} onWord={onWord} /> »</p>
          ))}
        </div>
        <Meta className="mt-3">
          {L(lang, "هضر بصوت عالي دقيقة، من بعد كتب شنو قلتي. خاصك تستعمل هاد الكلمات:",
            "Talk aloud for a minute, then write what you said. Use these words:",
            "Parle une minute, puis écris. Utilise ces mots :")}
        </Meta>
        <div className="flex flex-wrap gap-1.5 mt-2">
          {topic.keywordsFr.map((k) => <Pill key={k}>{k}</Pill>)}
        </div>
        <textarea value={text} onChange={(e) => setText(e.target.value)} rows={5} className={inputCls}
          placeholder={L(lang, "كتب هضرتك هنا", "Write your talk here", "Écris ton texte")} />
        {result === null ? (
          <Btn variant="primary" className="mt-3" onClick={() => {
            const r = checkRetell(text, topic.keywordsFr);
            setResult(r);
            update((s) => withSkillResult(s, "retell", r.longEnough ? r.pct : Math.round(r.pct / 2), 20));
            haptic(r.pct >= 60 ? 14 : 30);
          }}>{L(lang, "شوف", "Check", "Vérifier")}</Btn>
        ) : (
          <div className="mt-3 anim-pop grid gap-1">
            <p className="font-semibold text-lg">{result.pct}% · {result.hits.length}/{topic.keywordsFr.length}</p>
            {!result.longEnough && (
              <p dir="auto" className="font-semibold text-muted">
                {L(lang, "قصيرة شوية، زيد جمل أخرى المرة الجاية", "A bit short, add more sentences next time.", "Un peu court, ajoute des phrases.")}
              </p>
            )}
            {result.missing.length > 0 && (
              <p className="font-semibold text-muted">
                {L(lang, "باقي ما استعملتيش: ", "Not used yet: ", "Pas encore utilisés : ")}{result.missing.join(" · ")}
              </p>
            )}
            <Btn variant="primary" className="mt-2" onClick={() => {
              setText(""); setResult(null); setIdx(idx + 1);
            }}>{L(lang, "موضوع آخر", "Another topic", "Autre sujet")}</Btn>
          </div>
        )}
      </Panel>
    </Shell>
  );
}

function Fluency({ lang, update, onExit, onWord }: Props) {
  const seed = useMemo(() => Number(dayKey(new Date()).replaceAll("-", "")) % fluencyTopics.length, []);
  const [idx, setIdx] = useState(seed);
  const [left, setLeft] = useState<number | null>(null);
  const [grade, setGrade] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => () => { if (timer.current) clearInterval(timer.current); }, []);
  const topic = fluencyTopics[idx % fluencyTopics.length];
  return (
    <Shell mode="fluency" lang={lang} onExit={onExit}>
      <Panel className="mt-4">
        <p dir="auto" className="font-semibold text-lg">{topic.titleDarija}</p>
        <p className="font-semibold text-xl break-words mt-2">« <TapText text={topic.promptFr} onWord={onWord} /> »</p>
        <div className="grid gap-1 mt-3">
          {topic.startersFr.map((s) => (
            <p key={s} className="font-semibold break-words">« <TapText text={s} onWord={onWord} /> »</p>
          ))}
        </div>
        {left === null && grade === null && (
          <Btn variant="primary" className="mt-4 w-full" onClick={() => {
            setLeft(60);
            if (timer.current) clearInterval(timer.current);
            timer.current = setInterval(() => setLeft((v) => {
              if (v === null || v <= 1) {
                if (timer.current) clearInterval(timer.current);
                return 0;
              }
              return v - 1;
            }), 1000);
          }}>{L(lang, "ابدا الدقيقة", "Start the minute", "Lancer la minute")}</Btn>
        )}
        {left !== null && left > 0 && (
          <p className="font-semibold text-5xl text-center mt-5">{left}</p>
        )}
        {left === 0 && grade === null && (
          <div className="mt-4 anim-pop">
            <Meta>{L(lang, "كيفاش كانت هضرتك؟", "How was your talk?", "Comment c'était ?")}</Meta>
            <div className="flex flex-wrap gap-2 mt-2">
              {[
                { v: 40, darija: "وقفت بزاف", en: "Many stops" },
                { v: 70, darija: "مزيانة", en: "Good" },
                { v: 100, darija: "هضرت بلا وقوف", en: "No stops" },
              ].map((g) => (
                <Btn key={g.v} variant="secondary" onClick={() => {
                  setGrade(g.v);
                  update((s) => withSkillResult(s, "fluency", g.v, 20));
                  haptic(14);
                }}>{L(lang, g.darija, g.en, g.en)}</Btn>
              ))}
            </div>
          </div>
        )}
        {grade !== null && (
          <div className="mt-4 anim-pop">
            <CompanionReaction lang={lang} event="finish" seed={grade} />
            <Btn variant="primary" className="mt-3" onClick={() => {
              setLeft(null); setGrade(null); setIdx(idx + 1);
            }}>{L(lang, "موضوع آخر", "Another topic", "Autre sujet")}</Btn>
          </div>
        )}
      </Panel>
    </Shell>
  );
}

/* ---------------- micro-reading ---------------- */

function Micro({ lang, update, onExit, onWord }: Props) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const item = microReadings[i];
  if (!item) {
    const pct = Math.round((score / Math.max(1, microReadings.length)) * 100);
    return <Shell mode="micro" lang={lang} onExit={onExit}><Done lang={lang} pct={pct} onExit={onExit} /></Shell>;
  }
  return (
    <Shell mode="micro" lang={lang} onExit={onExit}>
      <Panel className="mt-4">
        <Meta>{i + 1}/{microReadings.length} · {item.kindDarija} · {item.titleDarija}</Meta>
        <div className="rounded-2xl bg-surface2 px-4 py-4 mt-3">
          <p className="font-semibold text-lg leading-relaxed break-words whitespace-pre-line">
            <TapText text={item.textFr} onWord={onWord} />
          </p>
        </div>
        <p dir="auto" className="font-semibold text-lg mt-4">{item.questionDarija}</p>
        <div className="grid gap-2.5 mt-3">
          {item.optionsDarija.map((opt, j) => (
            <button key={j} type="button" disabled={picked !== null}
              onClick={() => {
                setPicked(j);
                if (j === item.answerIndex) setScore((s) => s + 1);
                haptic(j === item.answerIndex ? 14 : 30);
              }}
              className={`text-left rounded-2xl border px-4 py-3 font-semibold break-words min-h-[52px] pressable ${
                picked === j ? (j === item.answerIndex ? "border-leaf bg-good" : "border-bad bg-bad") : "border-line bg-surface2"}`}>
              <span dir="auto">{opt}</span>
            </button>
          ))}
        </div>
        {picked !== null && (
          <div className="mt-4 anim-pop">
            <p dir="auto" className="font-semibold">{item.explainDarija}</p>
            <Btn variant="primary" className="mt-3" onClick={() => {
              setPicked(null);
              if (i + 1 >= microReadings.length) {
                update((s) => withSkillResult(s, "micro",
                  Math.round((score / microReadings.length) * 100), 20));
              }
              setI(i + 1);
            }}>{L(lang, "اللي جاية", "Next", "Suivante")}</Btn>
          </div>
        )}
      </Panel>
    </Shell>
  );
}

/* ---------------- diagnosis ---------------- */

function DiagnosisView({ lang, state, onExit, onMode }: Props & { onMode: (m: PedagogyMode) => void }) {
  const d = useMemo(() => diagnose(state), [state]);
  return (
    <Shell mode="diagnosis" lang={lang} onExit={onExit}>
      <Panel className="mt-4" title={L(lang, "وصفة اليوم", "Today's prescription", "Prescription du jour")}>
        <p dir="auto" className="font-semibold text-lg">{d.prescriptionDarija}</p>
        <Btn variant="primary" className="mt-3 w-full" onClick={() => onMode(d.prescriptionMode)}>
          {L(lang, MODE_LABEL[d.prescriptionMode].darija, MODE_LABEL[d.prescriptionMode].en, MODE_LABEL[d.prescriptionMode].fr)}
        </Btn>
      </Panel>
      <Panel className="mt-3" title={L(lang, "مهاراتك", "Your skills", "Tes compétences")}>
        <div className="grid gap-3">
          {(Object.keys(d.scores) as (keyof typeof d.scores)[]).map((k) => (
            <div key={k}>
              <div className="flex items-center gap-2">
                <span className="font-semibold">{L(lang, SKILL_LABEL[k].darija, SKILL_LABEL[k].en, SKILL_LABEL[k].en)}</span>
                {k === d.weakest && <Pill>{L(lang, "الأضعف", "Weakest", "Le plus faible")}</Pill>}
                <span className="ml-auto font-semibold text-muted text-sm">{d.scores[k]}%</span>
              </div>
              <Progress value={d.scores[k] / 100} />
            </div>
          ))}
        </div>
      </Panel>
      <Panel className="mt-3" title={L(lang, "شنو وليت نقدر ندير", "What I can do now", "Ce que je sais faire")}>
        <div className="divide-y divide-line">
          {d.canDo.map((c) => (
            <Row key={c.id}
              leading={<span className={`w-7 h-7 rounded-full flex items-center justify-center font-semibold text-sm ${c.done ? "bg-good" : "bg-surface2 text-muted"}`}>
                {c.done ? "✓" : "·"}
              </span>}
              title={c.titleDarija}
              meta={c.descDarija}
              trailing={<span className="font-semibold text-muted text-sm">{c.current}/{c.target}</span>} />
          ))}
        </div>
      </Panel>
    </Shell>
  );
}

/* ---------------- entry ---------------- */

interface Props {
  lang: HelpLang; state: ProgressState; update: Update;
  onExit: () => void; onWord: OnWord;
}

export function StreetPedagogy({ mode, lang, state, update, onExit, onWord, onMode }: Props & {
  mode: PedagogyMode; onMode: (m: PedagogyMode) => void;
}) {
  const props = { lang, state, update, onExit, onWord };
  switch (mode) {
    case "noticing": return <Noticing {...props} />;
    case "families": return <Families {...props} />;
    case "pronunciation": return <Pronunciation {...props} />;
    case "dictation": return <Dictation {...props} />;
    case "ladder": return <Ladder {...props} />;
    case "retell": return <Retell {...props} />;
    case "repair": return <Repair {...props} />;
    case "fluency": return <Fluency {...props} />;
    case "micro": return <Micro {...props} />;
    case "diagnosis": return <DiagnosisView {...props} onMode={onMode} />;
  }
}

export { pedagogyStats, canDoMilestones };
