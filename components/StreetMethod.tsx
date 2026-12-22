"use client";

/**
 * Street speaking method + the book.
 * Daily session: read aloud fast -> substitution -> answer in 5 seconds ->
 * real situation -> mistakes return through SRS. The book is a real long
 * read: cover, contents, chapters of continuous prose, exact-paragraph
 * bookmark, tap any word, register notes, end-of-chapter challenge.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import type { HelpLang } from "../lib/types";
import { dayKey, type ProgressState } from "../lib/storage";
import { pick as L } from "../lib/i18n";
import { personalize } from "../lib/identity";
import { lookupWord, type LookupResult } from "../lib/lookup";
import { haptic } from "../lib/soul";
import { checkSimAnswer, withSimResult } from "../lib/street-plan";
import {
  STAGE_LABEL, bookProgressPct, bookStats, bookWordCount, chapterMinutes,
  checkFastAnswer, phraseStage, speakChunks, streetBookChapters,
  streetProductionMetrics, streetSessionForDay, substitutionDrills,
  withBookChapterDone, withBookParagraph, withPhraseStage,
  withStreetMistake, withStreetSessionDone, type BookChapter,
} from "../lib/street-method";
import { checkStreetTyped, type StreetPhrase } from "../lib/street";
import { AddToDictionaryButton } from "./Dictionary";
import { CompanionReaction } from "./Soul";
import { Celebration, JourneyStops, RewardScene } from "./StreetWorld";
import { streetWorldState } from "../lib/street-world";
import { Btn, Heading, Meta, Panel, Pill, Progress, Row } from "./ui";

type Update = (fn: (s: ProgressState) => ProgressState) => void;
type OnWord = (r: LookupResult) => void;

export function TapFr({ text, onWord, className = "" }: { text: string; onWord: OnWord; className?: string }) {
  const shown = personalize(text);
  return (
    <span className={className}>
      {shown.split(/(\s+)/).map((token, i) =>
        token.trim() ? (
          <button key={i} type="button" onClick={() => onWord(lookupWord(token))}
            className="rounded px-0.5 underline decoration-dotted decoration-muted/50 underline-offset-4">
            {token}
          </button>
        ) : <span key={i}>{token}</span>)}
    </span>
  );
}

const PHASES = [
  { darija: "اقرأ بصوت عالي", en: "Read aloud fast", fr: "Lis à voix haute" },
  { darija: "بدل كلمة وحدة", en: "Change one word", fr: "Change un mot" },
  { darija: "جاوب في خمس ثواني", en: "Answer in 5 seconds", fr: "Réponds en 5 secondes" },
  { darija: "موقف حقيقي", en: "Real situation", fr: "Situation réelle" },
] as const;

/* ---------------- daily street session ---------------- */

export function DailyStreetSession({ lang, state, update, onExit, onWord, onMistake }: {
  lang: HelpLang; state: ProgressState; update: Update; onExit: () => void; onWord: OnWord;
  onMistake?: (m: { prompt: string; yourAnswer: string; correct: string }) => void;
}) {
  const today = dayKey(new Date());
  const plan = useMemo(() => streetSessionForDay(state, today), [today]); // eslint-disable-line react-hooks/exhaustive-deps
  const drills = useMemo(() => plan.frames.flatMap((f) => substitutionDrills(f)), [plan]);
  const [phase, setPhase] = useState(0);
  const [idx, setIdx] = useState(0);
  const [text, setText] = useState("");
  const [feedback, setFeedback] = useState<null | { ok: boolean; close: boolean; answer: string; note?: string }>(null);
  const [score, setScore] = useState(0);
  const [total, setTotal] = useState(0);
  const [fast, setFast] = useState(0);
  const [seconds, setSeconds] = useState(5);
  const [done, setDone] = useState(false);
  const metrics = streetProductionMetrics(state);

  // 5-second timer for the fast phase
  useEffect(() => {
    if (phase !== 2 || feedback || done) return;
    setSeconds(5);
    const t = setInterval(() => setSeconds((s) => {
      if (s <= 1) { clearInterval(t); return 0; }
      return s - 1;
    }), 1000);
    return () => clearInterval(t);
  }, [phase, idx, feedback, done]);

  const record = (ok: boolean, phrase?: StreetPhrase, typed = "") => {
    setTotal((t) => t + 1);
    if (ok) setScore((s) => s + 1);
    if (phrase) {
      if (ok) update((s) => withPhraseStage(s, phrase.id, phase === 2 ? 2 : 1));
      else {
        update((s) => withStreetMistake(s, phrase));
        onMistake?.({ prompt: phrase.meaningDarija, yourAnswer: typed, correct: phrase.street });
      }
    }
  };

  const next = (count: number) => {
    setFeedback(null); setText("");
    if (idx + 1 < count) setIdx(idx + 1);
    else if (phase < 3) { setPhase(phase + 1); setIdx(0); }
    else {
      update((s) => withStreetSessionDone(
        withSimResult(s, plan.simulation.id, total ? Math.round((score / Math.max(1, total)) * 100) : 100),
        today, { score, total, fast }));
      setDone(true);
    }
  };

  if (done) {
    const pct = total ? Math.round((score / total) * 100) : 100;
    const world = streetWorldState(state);
    return (
      <div className="pb-10">
        <Btn variant="link" onClick={onExit}>← {L(lang, "فرنسية الشارع والعبارات", "Street French", "Français de rue")}</Btn>
        <JourneyStops lang={lang} phase={PHASES.length}
          labels={PHASES.map((p) => L(lang, p.darija, p.en, p.fr))} />
        <div className="mt-4">
          <RewardScene lang={lang} xp={30}
            stars={pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 40 ? 1 : 0}
            nextPlace={world.next} onExit={onExit} />
        </div>
        <Panel className="mt-3 anim-slide-up">
          <p dir="auto" className="font-semibold break-words">
            {L(lang, "هادي هي الطريقة: هضرتي، ماشي غير قريتي", "That is the way: you spoke, not just read.", "Tu as parlé, pas seulement lu.")}
          </p>
          <div className="grid gap-1 mt-3 font-semibold">
            <div>{score}/{total} {L(lang, "جواب صحيح", "correct answers", "bonnes réponses")}</div>
            <div>{metrics.producible} {L(lang, "عبارة تقدر تقولها بلا ما تشوفها", "phrases you can say unseen", "phrases dites sans les voir")}</div>
            <div>{metrics.fastSituations + fast} {L(lang, "موقف جاوبتي فيه بسرعة", "fast situations answered", "situations répondues vite")}</div>
            <Meta>{L(lang, "الأخطاء غادي ترجع ليك غدا، وإلا عاودتيها ترجع بعد أسبوع",
              "Mistakes come back tomorrow; repeat one and it returns next week.",
              "Les erreurs reviennent demain, puis la semaine prochaine.")}</Meta>
          </div>
        </Panel>
      </div>
    );
  }

  const header = (
    <>
      <Btn variant="link" onClick={onExit}>← {L(lang, "فرنسية الشارع والعبارات", "Street French", "Français de rue")}</Btn>
      <Heading title={L(lang, "حصة الشارع ديال اليوم", "Today's street session", "Séance de rue du jour")} />
      <JourneyStops lang={lang} phase={phase}
        labels={PHASES.map((p) => L(lang, p.darija, p.en, p.fr))} />
      <Meta className="mt-2">
        {plan.minutes} {L(lang, "دقائق · هضر بصوت عالي، ماشي غير في راسك",
          "minutes · speak aloud, not just in your head", "minutes · parle à voix haute")}
      </Meta>
    </>
  );

  if (phase === 0) {
    const phrase = plan.readAloud[idx];
    return (
      <div className="pb-10">{header}
        <Panel className="mt-4" title={`${idx + 1}/${plan.readAloud.length}`}>
          <p dir="auto" className="font-semibold text-muted break-words">
            {L(lang, phrase.meaningDarija, phrase.meaningEn, phrase.safe)}
          </p>
          <div className="flex flex-wrap gap-2 mt-3">
            {speakChunks(phrase.street).map((c, i) => (
              <span key={i} className="rounded-xl bg-surface2 px-3 py-2 font-semibold text-xl">{personalize(c)}</span>
            ))}
          </div>
          <Meta className="mt-3">{L(lang, "قولها بصوت عالي ثلاثة مرات، كل مرة أسرع",
            "Say it aloud three times, faster each time.", "Dis-la trois fois, plus vite à chaque fois.")}</Meta>
          <div className="flex flex-wrap gap-2 mt-4">
            <Btn variant="primary" onClick={() => {
              haptic(12); record(true, phrase); next(plan.readAloud.length);
            }}>{L(lang, "قلتها بصوت عالي", "I said it aloud", "Je l'ai dite")}</Btn>
            <Btn variant="secondary" onClick={() => { record(false, phrase); next(plan.readAloud.length); }}>
              {L(lang, "صعيبة عليا", "Too hard", "Trop dur")}
            </Btn>
          </div>
        </Panel>
      </div>
    );
  }

  if (phase === 1) {
    const drill = drills[idx];
    return (
      <div className="pb-10">{header}
        <Panel className="mt-4" title={`${idx + 1}/${drills.length}`}>
          <p className="font-semibold text-lg break-words">« {personalize(drill.previousFr)} »</p>
          <p dir="auto" className="font-semibold mt-2 break-words">
            {L(lang, `دابا بدل غير كلمة وحدة: ${drill.promptDarija}`,
              `Now change one word: ${drill.promptEn}`,
              `Change un mot : ${drill.promptEn}`)}
          </p>
          <Meta className="mt-1">{L(lang, drill.frame.meaningDarija, drill.frame.meaningEn, drill.frame.meaningEn)}</Meta>
          {!feedback ? (
            <form className="mt-3 flex gap-2" onSubmit={(e) => {
              e.preventDefault();
              const r = checkStreetTyped(text, [drill.answerFr]);
              record(r.correct, undefined, text);
              setFeedback({ ok: r.correct, close: r.close, answer: drill.answerFr });
            }}>
              <input value={text} onChange={(e) => setText(e.target.value)} autoFocus
                placeholder={L(lang, "قولها بصوتك، من بعد كتبها", "Say it aloud, then type it", "Dis-la, puis écris-la")}
                className="flex-1 min-w-0 rounded-xl border border-line bg-surface2 px-4 py-3 font-semibold outline-none focus:border-muted" />
              <Btn variant="primary" type="submit">{L(lang, "جاوب", "Answer", "Répondre")}</Btn>
            </form>
          ) : (
            <div className="mt-3 grid gap-2">
              <p className={`font-semibold ${feedback.ok ? "text-good" : "text-bad"}`}>
                {feedback.ok
                  ? L(lang, "صحيح، هكذا كتولي تلقائية", "Right — that is how it becomes automatic.", "Juste, ça devient automatique.")
                  : L(lang, feedback.close ? "قريبة، شوف الفرق" : "ماشي هي، شوف الجواب وعاودها بصوتك",
                      feedback.close ? "Close — see the difference." : "Not quite — see it and say it aloud.",
                      "Presque — regarde et répète.")}
              </p>
              {feedback.ok ? <Celebration xp={10} /> : <CompanionReaction lang={lang} event="wrong" seed={idx} quiet />}
              <p className="font-semibold text-lg">« <TapFr text={feedback.answer} onWord={onWord} /> »</p>
              <Btn variant="primary" onClick={() => next(drills.length)}>{L(lang, "التالي", "Next", "Suivant")}</Btn>
            </div>
          )}
        </Panel>
      </div>
    );
  }

  if (phase === 2) {
    const phrase = plan.fast[idx];
    return (
      <div className="pb-10">{header}
        <Panel className="mt-4" title={`${idx + 1}/${plan.fast.length}`}>
          <div className="flex items-center gap-3">
            <span className={`text-3xl font-bold tabular-nums ${seconds === 0 ? "text-bad" : ""}`}>{seconds}</span>
            <Progress value={seconds / 5} />
          </div>
          <p dir="auto" className="font-semibold text-xl mt-3 break-words">
            {L(lang, phrase.meaningDarija, phrase.meaningEn, phrase.meaningEn)}
          </p>
          <Meta className="mt-1">{L(lang, "قولها بصوت عالي قبل ما يسالي الوقت، من بعد كتبها",
            "Say it aloud before time runs out, then type it.", "Dis-la avant la fin du temps, puis écris-la.")}</Meta>
          {!feedback ? (
            <form className="mt-3 flex gap-2" onSubmit={(e) => {
              e.preventDefault();
              const r = checkFastAnswer(text, phrase);
              if (r.correct && seconds > 0) setFast((f) => f + 1);
              record(r.correct, phrase, text);
              setFeedback({ ok: r.correct, close: r.close, answer: phrase.street });
            }}>
              <input value={text} onChange={(e) => setText(e.target.value)} autoFocus
                placeholder={L(lang, "كتب شنو قلتي", "Type what you said", "Écris ce que tu as dit")}
                className="flex-1 min-w-0 rounded-xl border border-line bg-surface2 px-4 py-3 font-semibold outline-none focus:border-muted" />
              <Btn variant="primary" type="submit">{L(lang, "جاوب", "Answer", "Répondre")}</Btn>
            </form>
          ) : (
            <div className="mt-3 grid gap-2">
              <p className={`font-semibold ${feedback.ok ? "text-good" : "text-bad"}`}>
                {feedback.ok
                  ? L(lang, "خرجات ليك بوحدها، هادا هو الهدف", "It came out by itself — that is the goal.", "Elle est sortie toute seule.")
                  : L(lang, "غادي ترجع ليك غدا حتى تخرج بوحدها", "It will come back tomorrow until it comes out by itself.", "Elle reviendra demain.")}
              </p>
              {feedback.ok ? <Celebration xp={10} /> : <CompanionReaction lang={lang} event="wrong" seed={idx} quiet />}
              <p className="font-semibold text-lg">« <TapFr text={feedback.answer} onWord={onWord} /> »</p>
              <Btn variant="primary" onClick={() => next(plan.fast.length)}>{L(lang, "التالي", "Next", "Suivant")}</Btn>
            </div>
          )}
        </Panel>
      </div>
    );
  }

  const sim = plan.simulation;
  const step = sim.steps[idx];
  return (
    <div className="pb-10">{header}
      <Panel className="mt-4" title={`${idx + 1}/${sim.steps.length}`}>
        <p dir="auto" className="font-semibold break-words">{sim.titleDarija} · {sim.settingDarija}</p>
        <p className="font-semibold text-xl mt-3 break-words">« <TapFr text={step.npcFr} onWord={onWord} /> »</p>
        {!feedback ? (
          <form className="mt-3 flex gap-2" onSubmit={(e) => {
            e.preventDefault();
            const r = checkSimAnswer(text, sim, idx);
            record(r.correct, undefined, text);
            if (!r.correct) onMistake?.({ prompt: step.npcFr, yourAnswer: text, correct: step.expectedFr[0] });
            setFeedback({
              ok: r.correct, close: r.close, answer: step.expectedFr[0],
              note: r.wrongRegister
                ? L(lang, "هاد الصيغة ديال الأصحاب، ماشي لهاد المقام", "That form is for friends, not for this situation.", "Forme d'amis, pas pour cette situation.")
                : step.registerNoteDarija,
            });
          }}>
            <input value={text} onChange={(e) => setText(e.target.value)} autoFocus
              placeholder={L(lang, "جاوب بصوتك، من بعد كتب جوابك", "Answer aloud, then type it", "Réponds à voix haute, puis écris")}
              className="flex-1 min-w-0 rounded-xl border border-line bg-surface2 px-4 py-3 font-semibold outline-none focus:border-muted" />
            <Btn variant="primary" type="submit">{L(lang, "جاوب", "Answer", "Répondre")}</Btn>
          </form>
        ) : (
          <div className="mt-3 grid gap-2">
            <p className={`font-semibold ${feedback.ok ? "text-good" : "text-bad"}`}>
              {feedback.ok
                ? L(lang, "جواب في محلو", "Right answer, right level.", "Bonne réponse, bon niveau.")
                : L(lang, "شوف الجواب وعاودو بصوتك", "See the answer and say it aloud.", "Regarde et répète à voix haute.")}
            </p>
            <p className="font-semibold text-lg">« <TapFr text={feedback.answer} onWord={onWord} /> »</p>
            {feedback.note && <Meta>{feedback.note}</Meta>}
            <Btn variant="primary" onClick={() => next(sim.steps.length)}>
              {idx + 1 < sim.steps.length
                ? L(lang, "التالي", "Next", "Suivant")
                : L(lang, "سالي الحصة", "Finish the session", "Terminer")}
            </Btn>
          </div>
        )}
      </Panel>
    </div>
  );
}

/* ---------------- the book ---------------- */

export function BookCover({ lang, state, onOpen, onExit }: {
  lang: HelpLang; state: ProgressState; onOpen: (id: string) => void; onExit: () => void;
}) {
  const stats = bookStats();
  const pct = bookProgressPct(state);
  const bookmark = state.streetBookBookmark;
  const resumeChapter = streetBookChapters.find((c) => c.id === bookmark?.chapterId)
    ?? streetBookChapters.find((c) => !state.streetBookProgress?.[c.id]?.done)
    ?? streetBookChapters[0];
  return (
    <div className="pb-10">
      <Btn variant="link" onClick={onExit}>← {L(lang, "فرنسية الشارع والعبارات", "Street French", "Français de rue")}</Btn>
      <div className="mt-3 rounded-3xl bg-primary text-onPrimary px-6 py-8 anim-pop">
        <p className="font-semibold text-onPrimary/80">
          {L(lang, "رواية قصيرة بهضرة الشارع الحقيقية", "A short novel in real street French", "Roman court en vrai français de rue")}
        </p>
        <h2 className="text-3xl font-bold mt-2 break-words">
          {L(lang, "كتاب الحومة", "The Neighbourhood Book", "Le livre du quartier")}
        </h2>
        <p className="font-semibold text-onPrimary/85 mt-2 break-words">
          {stats.chapters} {L(lang, "فصل", "chapters", "chapitres")} · {stats.words.toLocaleString()}{" "}
          {L(lang, "كلمة", "words", "mots")} · {stats.minutes}{" "}
          {L(lang, "دقيقة ديال القراءة", "minutes of reading", "minutes de lecture")}
        </p>
        <div className="mt-4"><Progress value={pct / 100} /></div>
        <p className="font-semibold mt-2">{pct}% {L(lang, "قريتي من الكتاب", "of the book read", "du livre lu")}</p>
        {resumeChapter && (
          <Btn variant="secondary" className="mt-4" onClick={() => onOpen(resumeChapter.id)}>
            {bookmark
              ? L(lang, "كمّل منين وقفتي", "Continue where you stopped", "Continuer où tu t'es arrêté")
              : L(lang, "ابدا القراءة", "Start reading", "Commencer")}
          </Btn>
        )}
      </div>
      <Panel className="mt-4" title={L(lang, "الفصول", "Chapters", "Chapitres")} count={stats.chapters}>
        <div className="divide-y divide-line">
          {streetBookChapters.map((c, i) => {
            const p = state.streetBookProgress?.[c.id];
            return (
              <Row key={c.id} onClick={() => onOpen(c.id)}
                leading={<span className="font-semibold text-muted w-6 text-center">{i + 1}</span>}
                title={L(lang, c.titleDarija, c.titleFr, c.titleFr)}
                meta={`${c.level} · ${bookWordCount(c).toLocaleString()} ${L(lang, "كلمة", "words", "mots")} · ${chapterMinutes(c)} ${L(lang, "دقيقة", "min", "min")}`}
                trailing={p?.done
                  ? <span className="font-semibold text-good">✓</span>
                  : p && p.best > 0
                    ? <span className="font-semibold text-muted text-sm">{p.best}%</span>
                    : <span aria-hidden className="text-muted">›</span>} />
            );
          })}
        </div>
      </Panel>
    </div>
  );
}

export function BookReader({ id, lang, state, update, onExit, onWord, onNextChapter }: {
  id: string; lang: HelpLang; state: ProgressState; update: Update;
  onExit: () => void; onWord: OnWord; onNextChapter: (id: string) => void;
}) {
  const chapter: BookChapter | undefined = streetBookChapters.find((c) => c.id === id);
  const [showNotes, setShowNotes] = useState(true);
  const [challengeText, setChallengeText] = useState("");
  const [challengeFeedback, setChallengeFeedback] = useState<null | boolean>(null);
  const bookmarkRef = useRef<HTMLParagraphElement | null>(null);
  const bookmark = state.streetBookBookmark?.chapterId === id ? state.streetBookBookmark.paragraph : null;

  useEffect(() => {
    if (bookmark && bookmark > 0) {
      bookmarkRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
    }
    // only on chapter open
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (!chapter) return null;
  const index = streetBookChapters.indexOf(chapter);
  const nextChapter = streetBookChapters[index + 1];
  const prog = state.streetBookProgress?.[chapter.id];

  return (
    <div className="pb-10">
      <Btn variant="link" onClick={onExit}>← {L(lang, "كتاب الحومة", "The Neighbourhood Book", "Le livre du quartier")}</Btn>
      <Heading title={L(lang, chapter.titleDarija, chapter.titleFr, chapter.titleFr)} />
      <Meta className="mt-1">
        {L(lang, "الفصل", "Chapter", "Chapitre")} {index + 1}/{streetBookChapters.length} · {chapter.level} ·{" "}
        {bookWordCount(chapter).toLocaleString()} {L(lang, "كلمة", "words", "mots")} · {chapterMinutes(chapter)}{" "}
        {L(lang, "دقيقة", "minutes", "minutes")}
        {prog?.done ? ` · ${L(lang, "ساليتيه ✓", "finished ✓", "terminé ✓")}` : ""}
      </Meta>
      <div className="flex flex-wrap gap-2 mt-3">
        <Btn variant={showNotes ? "primary" : "secondary"} onClick={() => setShowNotes(!showNotes)}>
          {L(lang, "شرح المقام", "Register notes", "Notes de registre")}
        </Btn>
        <Meta className="self-center">
          {L(lang, "كليكي على فقرة باش تحفظ بلاصتك، وعلى كلمة باش تشوف معناها",
            "Tap a paragraph to save your place, a word for its meaning.",
            "Touche un paragraphe pour garder ta place, un mot pour son sens.")}
        </Meta>
      </div>

      <article className="mt-5 max-w-3xl mx-auto">
        {chapter.paragraphs.map((p, i) => (
          <div key={i} className="mb-5">
            <p
              ref={bookmark === i ? bookmarkRef : undefined}
              onClick={() => update((s) => withBookParagraph(s, chapter.id, i))}
              className={`text-lg leading-9 break-words cursor-pointer rounded-xl px-3 py-1 -mx-3 ${
                bookmark === i ? "bg-surface2 outline outline-1 outline-line" : ""}`}
            >
              <TapFr text={p.fr} onWord={onWord} />
            </p>
            {showNotes && p.noteDarija && lang === "darija" && (
              <p dir="rtl" lang="ar" className="text-[15px] font-semibold text-muted leading-7 mt-1 px-3 break-words">
                {p.noteDarija}
              </p>
            )}
          </div>
        ))}
      </article>

      <Panel className="mt-6 max-w-3xl mx-auto" title={L(lang, "عبارات هاد الفصل", "Phrases from this chapter", "Phrases du chapitre")}>
        <div className="grid gap-3">
          {chapter.keyPhrases.map((k) => (
            <div key={k.fr} className="flex flex-wrap items-center gap-2">
              <span className="font-semibold break-words">« <TapFr text={k.fr} onWord={onWord} /> »</span>
              <span dir="auto" className="font-semibold text-muted break-words">
                {lang === "darija" ? k.meaningDarija : ""}
              </span>
              <span className="ml-auto">
                <AddToDictionaryButton lang={lang} state={state} update={update}
                  input={{ fr: k.fr, pos: "expression", darija: k.meaningDarija, english: "",
                    defFr: k.fr, example: k.fr, source: "كتاب الحومة" }} />
              </span>
            </div>
          ))}
        </div>
      </Panel>

      <Panel className="mt-4 max-w-3xl mx-auto" title={L(lang, "تحدي نهاية الفصل", "End-of-chapter challenge", "Défi de fin de chapitre")}>
        <p dir="auto" className="font-semibold break-words">{chapter.challengeDarija}</p>
        <Meta className="mt-1">{L(lang, "قول الجواب بصوت عالي، من بعد كتبو بلا ما تشوفو",
          "Say the answer aloud, then type it without looking.", "Dis la réponse, puis écris-la sans regarder.")}</Meta>
        {challengeFeedback === null ? (
          <form className="mt-3 flex gap-2" onSubmit={(e) => {
            e.preventDefault();
            const r = checkStreetTyped(challengeText, [chapter.challengeFr]);
            setChallengeFeedback(r.correct || r.close);
          }}>
            <input value={challengeText} onChange={(e) => setChallengeText(e.target.value)}
              placeholder={L(lang, "كتب شنو قلتي", "Type what you said", "Écris ce que tu as dit")}
              className="flex-1 min-w-0 rounded-xl border border-line bg-surface2 px-4 py-3 font-semibold outline-none focus:border-muted" />
            <Btn variant="primary" type="submit">{L(lang, "جاوب", "Answer", "Répondre")}</Btn>
          </form>
        ) : (
          <div className="mt-3 grid gap-2">
            <p className={`font-semibold ${challengeFeedback ? "text-good" : "text-bad"}`}>
              {challengeFeedback
                ? L(lang, "مزيان، هادي ولات ديالك", "Good — that one is yours now.", "Bien, elle est à toi.")
                : L(lang, "عاودها بصوتك حتى تخرج بوحدها", "Say it aloud until it comes out by itself.", "Répète-la jusqu'à ce qu'elle sorte seule.")}
            </p>
            <p className="font-semibold text-lg">« <TapFr text={chapter.challengeFr} onWord={onWord} /> »</p>
          </div>
        )}
        <div className="flex flex-wrap gap-2 mt-4">
          <Btn variant="primary" onClick={() => {
            haptic(16);
            update((s) => withBookChapterDone(s, chapter.id));
            if (nextChapter) onNextChapter(nextChapter.id); else onExit();
          }}>
            {nextChapter
              ? L(lang, "ساليت الفصل، الفصل الجاي", "Chapter done, next chapter", "Chapitre fini, suivant")
              : L(lang, "ساليت الكتاب", "I finished the book", "J'ai fini le livre")}
          </Btn>
          <Btn variant="secondary" onClick={onExit}>
            {L(lang, "رجع للفصول", "Back to chapters", "Retour aux chapitres")}
          </Btn>
        </div>
      </Panel>
    </div>
  );
}

/** Production-stage pill for a phrase (understand -> outside). */
export function StagePill({ lang, state, phraseId }: { lang: HelpLang; state: ProgressState; phraseId: string }) {
  const stage = phraseStage(state, phraseId);
  return <Pill>{L(lang, STAGE_LABEL[stage].darija, STAGE_LABEL[stage].en, STAGE_LABEL[stage].fr)}</Pill>;
}
