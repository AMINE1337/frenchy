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
import {
  STAGE_LABEL, bookProgressPct, bookStats, bookWordCount, chapterMinutes,
  phraseStage, streetBookChapters, streetProductionMetrics,
  withBookChapterDone, withBookParagraph, type BookChapter,
} from "../lib/street-method";
import {
  ADULT_PHASES, adultSessionForDay, checkAdultChoice,
  withAdultMistake, withAdultSessionDone, withAdultTaskStage, type AdultTask,
} from "../lib/street-adult";
import { AddToDictionaryButton } from "./Dictionary";
import { CompanionReaction } from "./Soul";
import { Celebration, JourneyStops, RewardScene } from "./StreetWorld";
import { streetWorldState } from "../lib/street-world";
import { Btn, Heading, Meta, Panel, Pill, Progress, Row } from "./ui";
import { VoiceRecorder } from "./VoiceRecorder";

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

const REGISTER_LABEL = {
  safe: { darija: "آمن", en: "Safe", fr: "Sûr" },
  street: { darija: "شارع", en: "Street", fr: "Rue" },
  understand: { darija: "فهم غير", en: "Understand only", fr: "À comprendre" },
} as const;

const KIND_LABEL: Record<AdultTask["kind"], { darija: string; en: string; fr: string }> = {
  choose: { darija: "اختار الرد الطبيعي", en: "Choose the natural reply", fr: "Choisis la réponse naturelle" },
  complete: { darija: "كمل الحوار", en: "Complete the dialogue", fr: "Complète le dialogue" },
  transform: { darija: "حوّل الصيغة", en: "Transform the form", fr: "Transforme la forme" },
  fix: { darija: "صلح الجملة الغريبة", en: "Fix the unnatural sentence", fr: "Corrige la phrase étrange" },
  analyse: { darija: "حلل المعنى الحقيقي", en: "Analyse the real meaning", fr: "Analyse le sens réel" },
  register: { darija: "اختار المقام الصحيح", en: "Choose the right register", fr: "Choisis le bon registre" },
  continue: { darija: "كمل الموقف", en: "Continue the situation", fr: "Continue la situation" },
  justify: { darija: "علل اختيارك", en: "Justify the choice", fr: "Justifie le choix" },
  timed: { darija: "إنتاج سريع بلا تحضير", en: "Fast unseen production", fr: "Production rapide" },
};

/* ---------------- daily street session: adult tasks, per level ---------------- */

export function DailyStreetSession({ lang, state, update, onExit, onWord, onMistake }: {
  lang: HelpLang; state: ProgressState; update: Update; onExit: () => void; onWord: OnWord;
  onMistake?: (m: { prompt: string; yourAnswer: string; correct: string }) => void;
}) {
  const today = dayKey(new Date());
  const level = state.profile?.level ?? "A1";
  const plan = useMemo(() => adultSessionForDay(state, today), [today, level]); // eslint-disable-line react-hooks/exhaustive-deps
  const [phase, setPhase] = useState(0);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<null | {
    correct: boolean; close: boolean; missing: string[]; wrongRegister: boolean;
  }>(null);
  const [score, setScore] = useState(0);
  const [total, setTotal] = useState(0);
  const [fast, setFast] = useState(0);
  const [seconds, setSeconds] = useState(plan.timedSeconds);
  const [done, setDone] = useState(false);
  const metrics = streetProductionMetrics(state);
  const task: AdultTask = plan.phases[phase][idx];

  useEffect(() => {
    if (phase !== 3 || feedback || done) return;
    setSeconds(plan.timedSeconds);
    const t = setInterval(() => setSeconds((s) => {
      if (s <= 1) { clearInterval(t); return 0; }
      return s - 1;
    }), 1000);
    return () => clearInterval(t);
  }, [phase, idx, feedback, done, plan.timedSeconds]);

  const record = (ok: boolean, answer: string) => {
    setTotal((t) => t + 1);
    if (ok) {
      setScore((s) => s + 1);
      if (phase === 3) setFast((f) => f + 1);
      update((s) => withAdultTaskStage(s, task, phase === 3 ? 2 : 1));
    } else {
      update((s) => withAdultMistake(s, task));
      onMistake?.({ prompt: task.promptFr, yourAnswer: answer, correct: task.modelFr });
    }
  };

  const next = () => {
    setFeedback(null); setPicked(null);
    if (idx + 1 < plan.phases[phase].length) setIdx(idx + 1);
    else if (phase < 3) { setPhase(phase + 1); setIdx(0); }
    else {
      update((s) => withAdultSessionDone(s, today, { score, total, fast }));
      setDone(true);
    }
  };

  const header = (
    <>
      <Btn variant="link" onClick={onExit}>← {L(lang, "فرنسية الشارع والعبارات", "Street French", "Français de rue")}</Btn>
      <Heading title={L(lang, "حصة الشارع ديال اليوم", "Today's street session", "Séance de rue du jour")} />
      <div className="flex flex-wrap items-center gap-2 mt-2">
        <Pill>{plan.level}{plan.level === "B2"
          ? ` · ${L(lang, "تحدي، ماشي درس كامل", "challenge, not a full course", "défi, pas un cours complet")}` : ""}</Pill>
        <Meta>{plan.minutes} {L(lang, "دقيقة · مهام ديال الكبار: حلل، حوّل، جاوب، أنتج",
          "minutes · adult tasks: analyse, transform, reply, produce",
          "minutes · tâches d'adulte : analyse, transforme, réponds, produis")}</Meta>
      </div>
      <JourneyStops lang={lang} phase={done ? ADULT_PHASES.length : phase}
        labels={ADULT_PHASES.map((p) => L(lang, p.darija, p.en, p.fr))} />
    </>
  );

  if (done) {
    const pct = total ? Math.round((score / total) * 100) : 100;
    const world = streetWorldState(state);
    return (
      <div className="pb-10">{header}
        <div className="mt-4">
          <RewardScene lang={lang} xp={30}
            stars={pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 40 ? 1 : 0}
            nextPlace={world.next} onExit={onExit} />
        </div>
        <Panel className="mt-3 anim-slide-up">
          <p dir="auto" className="font-semibold break-words">
            {L(lang, "خدمتي على مواقف حقيقية بمستواك، ماشي تمارين ديال الدراري",
              "You worked real situations at your level, not kids' exercises.",
              "Tu as travaillé de vraies situations, à ton niveau.")}
          </p>
          <div className="grid gap-1 mt-3 font-semibold">
            <div>{score}/{total} {L(lang, "جواب صحيح", "correct answers", "bonnes réponses")} · {plan.level}</div>
            <div>{metrics.producible} {L(lang, "عبارة تقدر تقولها بلا ما تشوفها", "phrases you can say unseen", "phrases dites sans les voir")}</div>
            <Meta>{L(lang, "الأخطاء غادي ترجع ليك غدا، وإلا عاودتيها ترجع بعد أسبوع",
              "Mistakes come back tomorrow; repeat one and it returns next week.",
              "Les erreurs reviennent demain, puis la semaine prochaine.")}</Meta>
          </div>
        </Panel>
      </div>
    );
  }

  const reg = REGISTER_LABEL[task.register];
  const kind = KIND_LABEL[task.kind];
  return (
    <div className="pb-10">{header}
      <Panel className="mt-4 anim-slide-up"
        title={`${phase * 2 + idx + 1}/${plan.tasks.length} · ${L(lang, kind.darija, kind.en, kind.fr)}`}>
        <div className="flex flex-wrap items-center gap-2">
          <Pill>{L(lang, reg.darija, reg.en, reg.fr)}</Pill>
          <Pill>{plan.level}</Pill>
          {phase === 3 && (
            <span className={`ml-auto text-2xl font-bold tabular-nums ${seconds === 0 ? "text-bad" : ""}`}>
              {seconds}s
            </span>
          )}
        </div>
        {phase === 3 && <div className="mt-2"><Progress value={seconds / plan.timedSeconds} /></div>}
        <p dir="auto" className="font-semibold text-muted mt-3 break-words">
          {L(lang, task.situationDarija, task.situationEn, task.situationEn)}
        </p>
        <div className="rounded-2xl bg-surface2 px-4 py-3 mt-2">
          {task.promptFr.split("\n").map((line, i) => (
            <p key={i} className="font-semibold text-xl leading-8 break-words">
              <TapFr text={line} onWord={onWord} />
            </p>
          ))}
        </div>
        <p dir="auto" className="font-semibold mt-3 break-words">
          {L(lang, task.taskDarija, task.taskEn, task.taskEn)}
        </p>

        {!feedback && task.choices && (
          <div className="grid gap-2 mt-3">
            {task.choices.map((c, i) => (
              <Btn key={i} variant={picked === i ? "primary" : "secondary"}
                className="justify-start text-left min-h-[52px]"
                onClick={() => {
                  setPicked(i);
                  const r = checkAdultChoice(task, i);
                  record(r.correct, c.fr ?? c.en ?? "");
                  setFeedback(r);
                }}>
                <span dir="auto" className="break-words">
                  {c.fr ?? L(lang, c.darija ?? "", c.en ?? "", c.en ?? "")}
                </span>
              </Btn>
            ))}
          </div>
        )}

        {!feedback && !task.choices && (
          <div className="mt-3 grid gap-3">
            <p dir="auto" className="font-semibold break-words">
              {L(lang, "بلا كتابة: جاوب بصوت عالي، سجل صوتك وسمع راسك، من بعد بين النموذج وقارن بصراحة",
                "No writing: answer aloud, record and listen back, then reveal the model and compare honestly.",
                "Sans écrire : réponds à voix haute, enregistre-toi, puis révèle le modèle.")}
            </p>
            <VoiceRecorder lang={lang} resetKey={`${phase}-${idx}`} />
            <div className="flex flex-wrap gap-2">
              <Btn variant="primary" className="min-h-[52px]" onClick={() => {
                record(true, "(spoken)"); setFeedback({ correct: true, close: false, missing: [], wrongRegister: false });
              }}>
                {L(lang, "قلتها، بين النموذج", "I said it — reveal the model", "Je l'ai dite, révéler")}
              </Btn>
              <Btn variant="secondary" className="min-h-[52px]" onClick={() => {
                record(false, "(spoken)"); setFeedback({ correct: false, close: true, missing: task.keywords ?? [], wrongRegister: false });
              }}>
                {L(lang, "تعطلت، بين النموذج وغادي تعاود ليا", "I got stuck — reveal, bring it back", "Bloqué, révéler et à refaire")}
              </Btn>
            </div>
          </div>
        )}

        {feedback && (
          <div className="mt-4 grid gap-2 anim-pop">
            <p dir="auto" className={`font-semibold break-words ${feedback.correct ? "text-good" : "text-bad"}`}>
              {feedback.correct
                ? L(lang, "صحيح، هادا هو الرد الطبيعي في هاد المقام",
                    "Right — that is the natural reply in this situation.",
                    "Juste, c'est la réponse naturelle ici.")
                : feedback.wrongRegister
                  ? L(lang, "المعنى مفهوم، ولكن الصيغة ديال الصحاب ماشي لهاد المقام",
                      "Meaning understood, but that is friend form, not for this situation.",
                      "Sens compris, mais forme d'amis, pas pour cette situation.")
                  : feedback.close
                    ? L(lang, "قريب، ناقصاك كلمات مهمة في الجواب",
                        "Close — key words are missing from your answer.",
                        "Presque, il manque des mots clés.")
                    : L(lang, "ماشي هو الجواب الطبيعي، شوف علاش",
                        "Not the natural answer — see why.",
                        "Pas la réponse naturelle, regarde pourquoi.")}
            </p>
            {feedback.correct
              ? <Celebration xp={10} />
              : <CompanionReaction lang={lang} event="wrong" seed={phase * 2 + idx} quiet />}
            {feedback.missing.length > 0 && (
              <p className="font-semibold break-words">
                {L(lang, "الكلمات اللي خاصها تكون", "Words that had to be there", "Mots attendus")}
                {" : "}{feedback.missing.join(" · ")}
              </p>
            )}
            <p className="font-semibold text-lg break-words">
              « <TapFr text={task.modelFr} onWord={onWord} /> »
            </p>
            <p dir="auto" className="font-semibold text-muted leading-7 break-words">
              {L(lang, task.whyDarija, task.whyEn, task.whyEn)}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <AddToDictionaryButton lang={lang} state={state} update={update}
                input={{ fr: task.modelFr, pos: "expression", darija: task.whyDarija,
                  english: task.whyEn, defFr: task.modelFr, example: task.modelFr,
                  source: "فرنسية الشارع والعبارات" }} />
              <Btn variant="primary" className="min-h-[52px]" onClick={() => { haptic(12); next(); }}>
                {phase === 3 && idx === 1
                  ? L(lang, "سالي الحصة", "Finish the session", "Terminer")
                  : L(lang, "التالي", "Next", "Suivant")}
              </Btn>
            </div>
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
        <Meta className="mt-1">{L(lang, "بلا كتابة: قول الجواب بصوت عالي، سجل صوتك، من بعد بين الجواب وقارن",
          "No writing: say the answer aloud, record it, then reveal and compare.", "Sans écrire : dis la réponse, enregistre-toi, puis révèle.")}</Meta>
        {challengeFeedback === null ? (
          <div className="mt-3 grid gap-3">
            <VoiceRecorder lang={lang} resetKey={chapter.id} />
            <div className="flex flex-wrap gap-2">
              <Btn variant="primary" onClick={() => setChallengeFeedback(true)}>
                {L(lang, "قلتها، بين الجواب", "I said it — reveal", "Je l'ai dite, révéler")}
              </Btn>
              <Btn variant="secondary" onClick={() => setChallengeFeedback(false)}>
                {L(lang, "تعطلت، بين الجواب", "I got stuck — reveal", "Bloqué, révéler")}
              </Btn>
            </div>
          </div>
        ) : (
          <div className="mt-3 grid gap-2">
            <p className={`font-semibold ${challengeFeedback ? "text-good" : "text-bad"}`}>
              {challengeFeedback
                ? L(lang, "مزيان، هادي ولات ديالك. عاودها مع النموذج مرة أخرى", "Good — that one is yours now. Say it with the model once more.", "Bien, elle est à toi. Redis-la avec le modèle.")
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
