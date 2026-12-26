"use client";

/**
 * فرنسية الشارع والعبارات — the big street-French section.
 * 10 categories, safe/street/understand register on every phrase,
 * mini-dialogues with roleplay, right-level game, fast recall,
 * street stories, daily street mission. Calm rows, soul feel,
 * pure Darija explanations, tap any French word for the dictionary.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import type { HelpLang } from "../lib/types";
import { currentStreak, dayKey, xpEarnedToday, type ProgressState } from "../lib/storage";
import { darijaAr, pick as L } from "../lib/i18n";
import { personalize } from "../lib/identity";
import { lookupWord, type LookupResult } from "../lib/lookup";
import { inputFromLookup } from "../lib/dictionary";
import { haptic } from "../lib/soul";
import {
  AUDIENCE_LABEL, REGISTER_LABEL, categoryMastery,
  checkStreetTyped, dialogueById, fastRecallItems, filterStreetPhrases,
  rightLevelQuestions, roleplayLines, storyById,
  streetCategories, streetDialogues, streetMissionForDay, streetStats, streetStories,
  withStreetMissionDone, withStreetPhraseKnown, withStreetResult, withStreetStoryResult,
  type StreetCategoryId, type StreetPhrase, type StreetRegister,
} from "../lib/street";
import { AddToDictionaryButton } from "./Dictionary";
import { DeepLessons, OutsideMissions, QuickReply, ReadingToolbar, RegisterMap, SeasonList, SeasonReader, Simulations, StreetPath, streetStoryPlaceKey, useReadingPlace } from "./StreetPlan";
import { streetPlanStats } from "../lib/street-plan";
import { bookProgressPct, bookStats, streetProductionMetrics } from "../lib/street-method";
import { BookCover, BookReader, DailyStreetSession } from "./StreetMethod";
import { StreetPedagogy } from "./StreetPedagogy";
import { RealAudioButton, StreetListening } from "./StreetListening";
import { StreetShadowing } from "./StreetShadowing";
import { HandsFree } from "./HandsFree";
import { MODE_LABEL, diagnose, type PedagogyMode } from "../lib/street-pedagogy";
import { Modal } from "./Modal";
import { CompanionReaction } from "./Soul";
import { BuildingsGrid, Celebration, CharacterFace, QuestCard, StreetHud, StreetScene } from "./StreetWorld";
import { questForDay, streetWorldState, type BuildingId } from "../lib/street-world";
import { identityFromState } from "../lib/identity";
import { Btn, Empty, Heading, Meta, Panel, Pill, Progress, Row, Segmented, Stars } from "./ui";
import type { StreetTarget } from "../lib/home-important";

type Update = (fn: (s: ProgressState) => ProgressState) => void;
type View =
  | { name: "home" }
  | { name: "category"; id: StreetCategoryId }
  | { name: "dialogues" }
  | { name: "dialogue"; id: string; mode: "read" | "play" }
  | { name: "right-level"; category?: StreetCategoryId }
  | { name: "fast"; category?: StreetCategoryId }
  | { name: "stories" }
  | { name: "story"; id: string }
  | { name: "deep" }
  | { name: "season" }
  | { name: "episode"; id: string }
  | { name: "simulations" }
  | { name: "quick" }
  | { name: "register-map" }
  | { name: "missions" }
  | { name: "path" }
  | { name: "session" }
  | { name: "book" }
  | { name: "chapter"; id: string }
  | { name: "pedagogy"; mode: PedagogyMode }
  | { name: "hands-free" }
  | { name: "listening" }
  | { name: "shadowing"; topic?: string };

const regLabel = (lang: HelpLang, r: StreetRegister) =>
  L(lang, REGISTER_LABEL[r].darija, REGISTER_LABEL[r].en, REGISTER_LABEL[r].fr);

function RegisterPill({ lang, register }: { lang: HelpLang; register: StreetRegister }) {
  const cls = register === "understand"
    ? "bg-bad text-bad"
    : register === "street"
      ? "bg-surface2 text-ink2"
      : "bg-good";
  return (
    <span className={`text-xs font-semibold rounded-full px-2 py-0.5 whitespace-nowrap ${cls}`}>
      {regLabel(lang, register)}
    </span>
  );
}

/** French text with every word tappable into the dictionary sheet. */
function TapText({ text, onWord, className = "" }: {
  text: string;
  onWord: (r: LookupResult) => void;
  className?: string;
}) {
  const shown = personalize(text);
  return (
    <span className={className}>
      {shown.split(/(\s+)/).map((token, i) =>
        token.trim() ? (
          <button
            key={i}
            type="button"
            onClick={() => onWord(lookupWord(token))}
            className="rounded px-0.5 underline decoration-dotted decoration-muted/60 underline-offset-4"
          >
            {token}
          </button>
        ) : (
          <span key={i}>{token}</span>
        ),
      )}
    </span>
  );
}

function WordSheet({ result, lang, state, update, onClose }: {
  result: LookupResult; lang: HelpLang; state: ProgressState; update: Update; onClose: () => void;
}) {
  return (
    <Modal
      label={result.title}
      onClose={onClose}
      maxWidthClass="max-w-3xl"
      surfaceClassName="bg-primary text-onPrimary"
      backdropClassName="bg-transparent"
      title={<span className="font-semibold text-2xl break-words">{result.title}</span>}
    >
      <div className="grid gap-1 font-semibold">
        <div dir="rtl" lang="ar" className="text-lg">{darijaAr(result.darija)}</div>
        <div>{result.english}</div>
        <div className="text-onPrimary/85">{result.defFr}</div>
        {result.example && <div className="text-onPrimary/80 italic">« {personalize(result.example)} »</div>}
        <div className="mt-2">
          <AddToDictionaryButton
            lang={lang} state={state} update={update}
            input={inputFromLookup(result, "فرنسية الشارع والعبارات")}
            variant="secondary"
          />
        </div>
      </div>
    </Modal>
  );
}

function PhraseCard({ phrase, lang, state, update, onWord }: {
  phrase: StreetPhrase; lang: HelpLang; state: ProgressState; update: Update;
  onWord: (r: LookupResult) => void;
}) {
  const [open, setOpen] = useState(false);
  const known = (state.streetSeen ?? []).includes(phrase.id);
  return (
    <div className="bg-surface border border-line rounded-2xl px-4 py-3">
      <button type="button" className="w-full text-left pressable" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-lg break-words">« {personalize(phrase.street)} »</span>
          <RegisterPill lang={lang} register={phrase.register} />
          {known && <span className="text-xs font-semibold text-muted">{L(lang, "تعلمتها ✓", "Known ✓", "Appris ✓")}</span>}
          <span aria-hidden className="ml-auto text-muted">{open ? "▾" : "›"}</span>
        </span>
        <span className="block font-semibold text-ink2 mt-0.5 break-words" dir="auto">
          {L(lang, phrase.meaningDarija, phrase.meaningEn, phrase.safe)}
        </span>
      </button>
      {open && (
        <div className="mt-3 grid gap-2 anim-slide-up">
          <div className="grid gap-1 text-[15px]">
            <div>
              <span className="font-semibold text-muted">{L(lang, "الآمنة: ", "Safe: ", "Sûre : ")}</span>
              <TapText text={phrase.safe} onWord={onWord} className="font-semibold" />
            </div>
            <div>
              <span className="font-semibold text-muted">{L(lang, "ديال الشارع: ", "Street: ", "Rue : ")}</span>
              <TapText text={phrase.street} onWord={onWord} className="font-semibold" />
            </div>
            {phrase.example && phrase.example !== phrase.street && (
              <div className="text-muted italic">
                « <TapText text={phrase.example} onWord={onWord} /> »
              </div>
            )}
            <div dir="auto" className="font-semibold text-muted break-words">
              {L(lang, phrase.whenDarija, phrase.whenEn, phrase.whenEn)}
            </div>
            {phrase.register === "understand" && (
              <div dir="auto" className="font-semibold text-bad break-words">
                {L(lang,
                  "هادي غير باش تفهمها ملي تسمعها. ما تقولهاش للمسؤول ولا لواحد ما كتعرفوش",
                  "Understand it when you hear it. Never say it to a boss or a stranger.",
                  "À comprendre seulement. Jamais à un chef ou à un inconnu.")}
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <RealAudioButton text={phrase.street} lang={lang} probe />
            {phrase.safe !== phrase.street && <RealAudioButton text={phrase.safe} lang={lang} />}
          </div>
          <div className="flex flex-wrap gap-2">
            <Btn
              variant={known ? "secondary" : "primary"}
              onClick={() => { haptic(12); update((s) => withStreetPhraseKnown(s, phrase)); }}
            >
              {known
                ? L(lang, "في المراجعة ✓", "In review ✓", "En révision ✓")
                : L(lang, "تعلمتها، زيدها للمراجعة", "I know it, add to review", "Je la connais, à réviser")}
            </Btn>
            <AddToDictionaryButton
              lang={lang} state={state} update={update}
              input={{
                fr: phrase.street, pos: "expression",
                darija: darijaAr(phrase.meaningDarija), english: phrase.meaningEn,
                defFr: phrase.safe, example: phrase.example,
                source: "فرنسية الشارع والعبارات",
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- training: right level ---------------- */

function RightLevelGame({ lang, update, category, onExit, onMistake }: {
  lang: HelpLang; state: ProgressState; update: Update; category?: StreetCategoryId;
  onExit: () => void; onMistake?: (m: { prompt: string; yourAnswer: string; correct: string }) => void;
}) {
  const [round, setRound] = useState(0);
  const questions = useMemo(() => { void round; return rightLevelQuestions(8, Math.random, category); }, [round, category]);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [correct, setCorrect] = useState(0);
  const [done, setDone] = useState(false);
  const q = questions[idx];

  const finish = (finalCorrect: number) => {
    const pct = Math.round((finalCorrect / questions.length) * 100);
    const xp = finalCorrect * 10 + 10;
    update((s) => withStreetResult(s, category ?? q.phrase.category, pct, xp));
    setDone(true);
  };

  if (done || !q) {
    const pct = questions.length ? Math.round((correct / questions.length) * 100) : 100;
    return (
      <Panel className="mt-4 anim-pop">
        <CompanionReaction lang={lang} event={pct >= 70 ? "finish" : "wrong"} seed={correct} />
        <div className="flex items-center gap-3 mt-2">
          <Stars n={pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 40 ? 1 : 0} />
          <span className="font-semibold text-lg">{correct}/{questions.length} ({pct}%)</span>
          <span className="font-semibold text-muted">+{correct * 10 + 10} XP</span>
        </div>
        <div className="flex flex-wrap gap-2 mt-4">
          <Btn variant="primary" onClick={() => { setRound(round + 1); setIdx(0); setPicked(null); setCorrect(0); setDone(false); }}>
            {L(lang, "عاود اللعب", "Play again", "Rejouer")}
          </Btn>
          <Btn variant="secondary" onClick={onExit}>{L(lang, "رجع", "Back", "Retour")}</Btn>
        </div>
      </Panel>
    );
  }
  return (
    <div className="pb-10">
      <div className="flex items-center gap-3 mb-3">
        <Btn variant="icon" onClick={onExit} aria-label="Exit">✕</Btn>
        <div className="flex-1"><Progress value={idx / questions.length} /></div>
        <span className="font-semibold text-muted">{idx + 1}/{questions.length}</span>
      </div>
      <Panel className="anim-slide-up" key={`${round}-${idx}`}>
        <p dir="auto" className="font-semibold text-muted break-words">
          {L(lang,
            `بغيتي تقول: ${darijaAr(q.phrase.meaningDarija)}`,
            `You want to say: ${q.phrase.meaningEn}`,
            `Tu veux dire : ${q.phrase.safe}`)}
        </p>
        <p dir="auto" className="font-semibold text-2xl leading-snug mt-1 break-words">
          {L(lang,
            `كتبهضر مع ${AUDIENCE_LABEL[q.audience].darija}. شنو تقول؟`,
            `You are talking to ${AUDIENCE_LABEL[q.audience].en.toLowerCase()}. What do you say?`,
            "Qu'est-ce que tu dis ?")}
        </p>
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
                  haptic(isAnswer ? 14 : 30);
                  if (isAnswer) setCorrect((c) => c + 1);
                  else onMistake?.({ prompt: q.phrase.meaningEn, yourAnswer: opt, correct: q.answer });
                }}
                className={`text-left rounded-2xl border px-4 py-3.5 font-semibold text-base sm:text-lg break-words min-h-[52px] pressable ${
                  picked && isAnswer
                    ? "border-leaf bg-good"
                    : picked && isPicked
                      ? "border-coral bg-bad anim-shake"
                      : "border-line bg-surface2 hover:border-muted"
                }`}
              >
                « {personalize(opt)} »
              </button>
            );
          })}
        </div>
        {picked && (
          <div dir="auto" className={`mt-4 rounded-2xl px-4 py-3 font-semibold anim-pop break-words ${picked === q.answer ? "bg-good" : "bg-bad text-bad"}`}>
            {picked === q.answer && <Celebration xp={10} />}
            {picked === q.answer
              ? L(lang, "صحيح! ", "Right! ", "Exact ! ")
              : L(lang, "قريبة! ", "Close! ", "Presque ! ")}
            {L(lang, q.whyDarija, q.whyEn, q.whyEn)}
            {picked !== q.answer && (
              <div className="mt-1">« {personalize(q.answer)} »</div>
            )}
          </div>
        )}
      </Panel>
      {picked && (
        <Btn
          variant="primary" className="mt-4 w-full"
          onClick={() => {
            const finalCorrect = correct;
            setPicked(null);
            if (idx + 1 >= questions.length) finish(finalCorrect);
            else setIdx(idx + 1);
          }}
        >
          {L(lang, "كمل", "Continue", "Continuer")} →
        </Btn>
      )}
    </div>
  );
}

/* ---------------- training: fast recall ---------------- */

function FastRecall({ lang, update, category, onExit, onMistake }: {
  lang: HelpLang; state: ProgressState; update: Update; category?: StreetCategoryId;
  onExit: () => void; onMistake?: (m: { prompt: string; yourAnswer: string; correct: string }) => void;
}) {
  const [round, setRound] = useState(0);
  const items = useMemo(() => { void round; return fastRecallItems(8, Math.random, category); }, [round, category]);
  const [idx, setIdx] = useState(0);
  const [text, setText] = useState("");
  const [result, setResult] = useState<{ correct: boolean; close: boolean } | null>(null);
  const [correct, setCorrect] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [done, setDone] = useState(false);
  const startedAt = useRef(Date.now());
  const item = items[idx];

  useEffect(() => {
    if (done) return;
    const t = setInterval(() => setSeconds(Math.floor((Date.now() - startedAt.current) / 1000)), 500);
    return () => clearInterval(t);
  }, [done, round]);

  if (done || !item) {
    const pct = items.length ? Math.round((correct / items.length) * 100) : 100;
    return (
      <Panel className="mt-4 anim-pop">
        <CompanionReaction lang={lang} event={pct >= 70 ? "finish" : "wrong"} seed={correct + seconds} />
        <div className="flex items-center gap-3 mt-2 flex-wrap">
          <Stars n={pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 40 ? 1 : 0} />
          <span className="font-semibold text-lg">{correct}/{items.length} ({pct}%)</span>
          <span className="font-semibold text-muted">{seconds}s · +{correct * 10 + 10} XP</span>
        </div>
        <div className="flex flex-wrap gap-2 mt-4">
          <Btn variant="primary" onClick={() => {
            setRound(round + 1); setIdx(0); setText(""); setResult(null); setCorrect(0);
            setSeconds(0); startedAt.current = Date.now(); setDone(false);
          }}>
            {L(lang, "عاود اللعب", "Play again", "Rejouer")}
          </Btn>
          <Btn variant="secondary" onClick={onExit}>{L(lang, "رجع", "Back", "Retour")}</Btn>
        </div>
      </Panel>
    );
  }

  const check = () => {
    if (result) return;
    const r = checkStreetTyped(text, item.answers);
    setResult(r);
    haptic(r.correct ? 14 : 30);
    if (r.correct) {
      setCorrect((c) => c + 1);
      update((s) => withStreetPhraseKnown(s, item.phrase));
    } else {
      onMistake?.({ prompt: item.promptEn, yourAnswer: text, correct: item.phrase.street });
    }
  };

  return (
    <div className="pb-10">
      <div className="flex items-center gap-3 mb-3">
        <Btn variant="icon" onClick={onExit} aria-label="Exit">✕</Btn>
        <div className="flex-1"><Progress value={idx / items.length} /></div>
        <span className="font-semibold text-muted">{idx + 1}/{items.length} · {seconds}s</span>
      </div>
      <Panel className="anim-slide-up" key={`${round}-${idx}`}>
        <p className="font-semibold text-muted">
          {L(lang, "قولها بسرعة كيفما في الشارع", "Say it fast, like in the street", "Dis-la vite, comme dans la rue")}
        </p>
        <p dir="auto" className="font-semibold text-2xl leading-snug mt-1 break-words">
          {L(lang, item.promptDarija, item.promptEn, item.phrase.safe)}
        </p>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { if (result) next(); else check(); } }}
          placeholder={L(lang, "كتب الجواب ديالك", "Type your answer", "Écris ta réponse")}
          aria-label="Your answer"
          autoFocus
          className="mt-4 w-full rounded-xl border border-line bg-surface2 px-4 py-3 text-base font-semibold outline-none focus:border-muted"
        />
        {result && (
          <div dir="auto" className={`mt-4 rounded-2xl px-4 py-3 font-semibold anim-pop break-words ${result.correct ? "bg-good" : "bg-bad text-bad"}`}>
            {result.correct
              ? L(lang, "صحيح! هكذا كتقال", "Right! That is how it is said.", "Exact ! C'est comme ça qu'on dit.")
              : result.close
                ? L(lang, "قريبة بزاف! شوف الفرق وعاودها بصوتك", "Very close! See the difference and say it aloud.", "Très proche ! Regarde la différence.")
                : L(lang, "قريبة! شوف الجواب وعاودو بصوتك", "Close! See the answer and say it aloud.", "Presque ! Regarde la réponse.")}
            <div className="mt-1 text-lg">« {personalize(item.phrase.street)} »</div>
            <div className="text-sm opacity-80">
              {L(lang, "الآمنة: ", "Safe: ", "Sûre : ")}« {personalize(item.phrase.safe)} »
            </div>
          </div>
        )}
      </Panel>
      {!result ? (
        <Btn variant="primary" className="mt-4 w-full" onClick={check}>
          {L(lang, "تأكد", "Check", "Vérifier")}
        </Btn>
      ) : (
        <Btn variant="primary" className="mt-4 w-full" onClick={next}>
          {L(lang, "كمل", "Continue", "Continuer")} →
        </Btn>
      )}
    </div>
  );

  function next() {
    setText("");
    setResult(null);
    if (idx + 1 >= items.length) {
      const pct = Math.round((correct / items.length) * 100);
      update((s) => withStreetResult(s, category ?? item.phrase.category, pct, correct * 10 + 10));
      setDone(true);
    } else {
      setIdx(idx + 1);
    }
  }
}

/* ---------------- dialogue read + roleplay ---------------- */

function DialogueView({ id, mode, lang, update, onExit, onWord, onMistake }: {
  id: string; mode: "read" | "play"; lang: HelpLang; state: ProgressState; update: Update;
  onExit: () => void; onWord: (r: LookupResult) => void;
  onMistake?: (m: { prompt: string; yourAnswer: string; correct: string }) => void;
}) {
  const dialogue = dialogueById(id);
  const [step, setStep] = useState(0);
  const [text, setText] = useState("");
  const [help, setHelp] = useState(0);
  const [feedback, setFeedback] = useState<{ correct: boolean; close: boolean } | null>(null);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [done, setDone] = useState(false);
  if (!dialogue) return null;
  const userLines = roleplayLines(dialogue);

  if (mode === "read") {
    return (
      <div className="pb-10">
        <Btn variant="link" onClick={onExit}>← {L(lang, "المحادثات", "Dialogues", "Dialogues")}</Btn>
        <Heading title={L(lang, dialogue.titleDarija, dialogue.titleEn, dialogue.titleEn)} />
        <Meta className="mt-1">{L(lang, dialogue.settingDarija, dialogue.titleEn, dialogue.titleEn)}</Meta>
        <div className="grid gap-2.5 mt-4">
          {dialogue.lines.map((line, i) => (
            <div key={i} className={`rounded-2xl px-4 py-3 max-w-[92%] ${line.speaker === "user" ? "bg-primary text-onPrimary ml-auto" : "bg-surface border border-line"}`}>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-semibold opacity-80">{personalize(line.name)}</span>
                <RegisterPill lang={lang} register={line.register} />
              </div>
              <div className="font-semibold text-lg break-words mt-0.5">
                <TapText text={line.fr} onWord={onWord} />
              </div>
              {line.noteDarija && (
                <div dir="auto" className="text-sm font-semibold opacity-85 break-words mt-0.5">
                  {L(lang, line.noteDarija, "", "")}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  const line = dialogue.lines[step];
  if (done || !line) {
    const pct = answered ? Math.round((score / answered) * 100) : 100;
    return (
      <Panel className="mt-4 anim-pop">
        <CompanionReaction lang={lang} event={pct >= 70 ? "finish" : "wrong"} seed={score} />
        <div className="flex items-center gap-3 mt-2">
          <Stars n={pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 40 ? 1 : 0} />
          <span className="font-semibold text-lg">{score}/{answered} ({pct}%)</span>
        </div>
        <Btn variant="primary" className="mt-4" onClick={onExit}>
          {L(lang, "رجع للمحادثات", "Back to dialogues", "Retour aux dialogues")}
        </Btn>
      </Panel>
    );
  }

  const advance = () => {
    setText(""); setHelp(0); setFeedback(null);
    if (step + 1 >= dialogue.lines.length) {
      const pct = answered ? Math.round((score / answered) * 100) : 100;
      update((s) => withStreetResult(s, dialogue.category, pct, score * 10 + 10));
      setDone(true);
    } else {
      setStep(step + 1);
    }
  };

  return (
    <div className="pb-10">
      <div className="flex items-center gap-3 mb-3">
        <Btn variant="icon" onClick={onExit} aria-label="Exit">✕</Btn>
        <div className="flex-1"><Progress value={step / dialogue.lines.length} /></div>
        <span className="font-semibold text-muted">{step + 1}/{dialogue.lines.length}</span>
      </div>
      <div className="grid gap-2.5">
        {dialogue.lines.slice(0, step).map((l, i) => (
          <div key={i} className={`rounded-2xl px-4 py-3 max-w-[92%] ${l.speaker === "user" ? "bg-primary text-onPrimary ml-auto" : "bg-surface border border-line"}`}>
            <div className="text-xs font-semibold opacity-80">{personalize(l.name)}</div>
            <div className="font-semibold break-words">« {personalize(l.fr)} »</div>
          </div>
        ))}
      </div>
      {line.speaker === "other" ? (
        <Panel className="mt-4 anim-slide-up" key={step}>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-muted">{personalize(line.name)}</span>
            <RegisterPill lang={lang} register={line.register} />
          </div>
          <p className="font-semibold text-xl break-words mt-1">
            <TapText text={line.fr} onWord={onWord} />
          </p>
          {line.noteDarija && (
            <p dir="auto" className="font-semibold text-muted break-words mt-1">
              {L(lang, line.noteDarija, "", "")}
            </p>
          )}
          <Btn variant="primary" className="mt-4 w-full" onClick={advance}>
            {L(lang, "دوري دابا", "My turn now", "À moi")}
          </Btn>
        </Panel>
      ) : (
        <Panel className="mt-4 anim-slide-up" key={step}>
          <p dir="auto" className="font-semibold text-muted break-words">
            {L(lang, "جاوب بصوتك، من بعد كتب الجواب", "Answer aloud first, then type it", "Réponds à voix haute, puis écris")}
          </p>
          {line.noteDarija && (
            <p dir="auto" className="font-semibold break-words mt-1">
              {L(lang, line.noteDarija, "", "")}
            </p>
          )}
          {help >= 1 && (
            <p className="font-semibold text-muted mt-2 break-words">
              {userLines.find((u) => u.index === step)?.chunks.join(" · ")}
            </p>
          )}
          {help >= 2 && (
            <p className="font-semibold mt-1 break-words">
              {line.fr.split(/\s+/).slice(0, 3).join(" ")}…
            </p>
          )}
          {help >= 3 && (
            <p className="font-semibold text-lg mt-1 break-words">« {personalize(line.fr)} »</p>
          )}
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !feedback) check(); }}
            placeholder={L(lang, "كتب الجواب ديالك", "Type your answer", "Écris ta réponse")}
            aria-label="Your answer"
            autoFocus
            className="mt-3 w-full rounded-xl border border-line bg-surface2 px-4 py-3 text-base font-semibold outline-none focus:border-muted"
          />
          {feedback && (
            <div dir="auto" className={`mt-3 rounded-2xl px-4 py-3 font-semibold anim-pop break-words ${feedback.correct ? "bg-good" : "bg-bad text-bad"}`}>
              {feedback.correct
                ? L(lang, "صحيح! عاودها بصوتك", "Right! Say it aloud once more.", "Exact ! Redis-la à voix haute.")
                : feedback.close
                  ? L(lang, "قريبة بزاف! شوف الفرق وعاودها بصوتك", "Very close! See the difference and say it aloud.", "Très proche !")
                  : L(lang, "قريبة! شوف الجواب وعاودو بصوتك", "Close! See the answer and say it aloud.", "Presque ! Regarde la réponse.")}
              <div className="mt-1 text-lg">« {personalize(line.fr)} »</div>
            </div>
          )}
          <div className="flex flex-wrap gap-2 mt-4">
            {!feedback ? (
              <>
                <Btn variant="primary" onClick={check}>{L(lang, "تأكد", "Check", "Vérifier")}</Btn>
                <Btn variant="secondary" onClick={() => setHelp(Math.min(3, help + 1))}>
                  {L(lang, "عاوني نجاوب", "Help me answer", "Aide-moi à répondre")}
                </Btn>
              </>
            ) : (
              <Btn variant="primary" className="w-full" onClick={advance}>
                {L(lang, "كمل", "Continue", "Continuer")} →
              </Btn>
            )}
          </div>
        </Panel>
      )}
    </div>
  );

  function check() {
    if (!line || feedback) return;
    const r = checkStreetTyped(text, [line.fr]);
    setFeedback(r);
    setAnswered((a) => a + 1);
    haptic(r.correct ? 14 : 30);
    if (r.correct) setScore((s) => s + 1);
    else onMistake?.({ prompt: dialogue?.titleEn ?? "", yourAnswer: text, correct: line.fr });
  }
}

/* ---------------- street story: continuous book-style reading ---------------- */

function StoryView({ id, lang, state, update, onExit, onWord }: {
  id: string; lang: HelpLang; state: ProgressState; update: Update;
  onExit: () => void; onWord: (r: LookupResult) => void;
}) {
  const story = storyById(id);
  const darija = lang === "darija";
  const { place, savePlace, clearPlace, readerRef, placeRef, progress } =
    useReadingPlace(streetStoryPlaceKey(id), story?.scenes.length ?? 0);
  const [showNotes, setShowNotes] = useState(true);
  const [choice, setChoice] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);
  if (!story) return null;
  const done = Boolean(state.streetStoriesProgress?.[story.id]?.done);

  return (
    <div className="pb-10">
      <div className="max-w-3xl mx-auto">
        <Btn variant="link" onClick={onExit}>← {L(lang, "قصص الشارع", "Street stories", "Histoires de rue")}</Btn>
        <Heading title={L(lang, story.titleDarija, story.titleEn, story.titleEn)} />
        <Meta className="mt-1">
          {darija ? `${story.placeDarija} · ` : ""}
          {story.scenes.length} {L(lang, "سطر", "lines", "lignes")}
          {done ? ` · ${L(lang, "ساليتيها ✓", "finished ✓", "terminé ✓")}` : ""}
        </Meta>
        <ReadingToolbar
          lang={lang}
          progress={finished ? 1 : progress}
          showNotes={darija ? showNotes : null}
          onToggleNotes={() => setShowNotes(!showNotes)}
          canRestart={place !== null && place > 0}
          onRestart={() => { clearPlace(); window.scrollTo({ top: 0, behavior: "smooth" }); }}
        />

      <div ref={readerRef} className="mt-2">
        <article className="grid gap-1">
          {story.scenes.map((scene, i) => {
            const isNarration = scene.speaker === "الراوي";
            const saved = place === i;
            const sameSpeaker = i > 0 && story.scenes[i - 1].speaker === scene.speaker;
            return (
              <div
                key={i}
                ref={saved ? placeRef : undefined}
                aria-current={saved || undefined}
                onClick={() => savePlace(i)}
                className={`cursor-pointer rounded-2xl px-3 py-2.5 -mx-3 transition-colors ${
                  isNarration && i > 0 ? "mt-3" : ""
                } ${
                  saved
                    ? "bg-surface2 shadow-[inset_3px_0_0_rgb(var(--accent))]"
                    : "hover:bg-surface2/60"
                }`}
              >
                {!isNarration && !sameSpeaker && (
                  <div className="text-xs font-bold uppercase tracking-[0.14em] text-muted mb-0.5">
                    {personalize(scene.speaker)}
                  </div>
                )}
                {isNarration ? (
                  <p className="text-lg leading-9 break-words">
                    <TapText text={scene.text} onWord={onWord} />
                  </p>
                ) : (
                  <p className="text-lg leading-9 font-medium break-words">
                    « <TapText text={scene.text} onWord={onWord} /> »
                  </p>
                )}
                {showNotes && darija && scene.registerNoteDarija && (
                  <p dir="rtl" lang="ar" className="mt-1 text-[15px] font-semibold leading-7 text-muted break-words">
                    {scene.registerNoteDarija}
                  </p>
                )}
              </div>
            );
          })}
        </article>

        <section className="mt-10 rounded-2xl border border-line bg-surface px-4 py-4 sm:px-5">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-muted">
            {L(lang, "دورك دابا", "Your turn", "À toi")}
          </p>
          <p dir="auto" className="mt-1 text-xl font-semibold leading-8 break-words">
            {L(lang, story.choice.questionDarija, "What do you say?", "Qu'est-ce que tu dis ?")}
          </p>
          <div className="grid gap-2.5 mt-4">
            {story.choice.options.map((opt, i) => (
              <button
                key={i}
                type="button"
                aria-pressed={choice === i}
                onClick={() => { setChoice(i); haptic(12); }}
                className={`pressable w-full text-left rounded-2xl border px-4 py-3.5 min-h-[52px] break-words ${
                  choice === i
                    ? "border-leaf bg-good"
                    : "border-line bg-surface2 hover:border-muted"
                }`}
              >
                {darija && (
                  <span dir="auto" className="block font-semibold text-ink2">{opt.textDarija}</span>
                )}
                <span className="block text-lg font-semibold">« {personalize(opt.replyFr)} »</span>
              </button>
            ))}
          </div>
          {choice !== null && darija && (
            <p dir="rtl" lang="ar" className="mt-4 rounded-2xl bg-surface2 px-4 py-3 font-semibold leading-7 break-words anim-pop">
              {story.choice.options[choice].consequenceDarija}
            </p>
          )}
        </section>

        <p aria-hidden className="mt-10 text-center tracking-[0.5em] text-muted">· · ·</p>
        <p dir="auto" className="mt-2 text-center font-semibold leading-7 text-ink2 break-words">
          {L(lang, story.cliffhangerDarija, "To be continued…", "À suivre…")}
        </p>

        <section className="mt-10 border-t border-line pt-6">
          <h3 className="text-xl font-bold break-words">
            {L(lang, "العبارات اللي تبقى معاك", "Key phrases to keep", "Phrases à garder")}
          </h3>
          <div className="divide-y divide-line mt-2">
            {story.keyPhrases.map((kp) => (
              <div key={kp} className="py-3 flex flex-wrap items-center gap-2">
                <span className="text-lg font-semibold break-words flex-1 min-w-0">
                  « <TapText text={kp} onWord={onWord} /> »
                </span>
                <AddToDictionaryButton
                  lang={lang} state={state} update={update} variant="small"
                  input={{
                    fr: kp, pos: "expression", darija: "", english: "",
                    defFr: kp, source: L(lang, story.titleDarija, story.titleEn, story.titleEn),
                  }}
                />
              </div>
            ))}
          </div>
        </section>

        {!finished ? (
          <Btn
            variant="primary" className="mt-6 w-full"
            onClick={() => {
              update((s) => withStreetStoryResult(s, story.id, choice !== null ? 100 : 70, 30));
              clearPlace();
              setFinished(true);
              haptic(16);
            }}
          >
            {L(lang, "ساليت الحلقة", "Finish the episode", "Finir l'épisode")} · +30 XP
          </Btn>
        ) : (
          <div className="mt-6 anim-pop">
            <CompanionReaction lang={lang} event="finish" seed={story.id.length} />
            <Btn variant="secondary" className="mt-3 w-full" onClick={onExit}>
              {L(lang, "رجع للقصص", "Back to stories", "Retour aux histoires")}
            </Btn>
          </div>
        )}
      </div>
      </div>
    </div>
  );
}

/* ---------------- main section ---------------- */

export function StreetSection({ lang, state, update, onExit, onMistake, initialTarget }: {
  lang: HelpLang;
  state: ProgressState;
  update: Update;
  onExit: () => void;
  onMistake?: (m: { prompt: string; yourAnswer: string; correct: string }) => void;
  /** Home «مهم دابا» / deep link: land on this exact mode/script. */
  initialTarget?: StreetTarget;
}) {
  const [view, setView] = useState<View>(initialTarget && initialTarget.name !== "story-audio" ? initialTarget : { name: "home" });
  const [query, setQuery] = useState("");
  const [register, setRegister] = useState<StreetRegister | "all">("all");
  const [shown, setShown] = useState(40);
  const [openBuilding, setOpenBuilding] = useState<BuildingId | null>(null);
  const [tapped, setTapped] = useState<LookupResult | null>(null);
  const [storyPlaces, setStoryPlaces] = useState<Record<string, number>>({});
  useEffect(() => {
    if (view.name !== "stories") return;
    const places: Record<string, number> = {};
    for (const s of streetStories) {
      try {
        const raw = window.localStorage.getItem(streetStoryPlaceKey(s.id));
        const n = raw === null ? Number.NaN : Number(raw);
        if (Number.isInteger(n) && n > 0 && n < s.scenes.length) places[s.id] = n;
      } catch {
        /* storage unavailable: no resume markers */
      }
    }
    setStoryPlaces(places);
  }, [view.name]);
  const stats = useMemo(() => streetStats(), []);
  const plan = useMemo(() => streetPlanStats(), []);
  const today = dayKey(new Date());
  const mission = useMemo(() => streetMissionForDay(today), [today]);
  const missionDone = Boolean(state.streetMissionDone?.[today]);
  const onWord = (r: LookupResult) => setTapped(r);
  const sheet = tapped && (
    <WordSheet result={tapped} lang={lang} state={state} update={update} onClose={() => setTapped(null)} />
  );

  if (view.name === "hands-free") {
    return <><HandsFree lang={lang} update={update}
      onExit={() => setView({ name: "home" })} />{sheet}</>;
  }
  if (view.name === "listening") {
    return <><StreetListening lang={lang} state={state} update={update}
      onExit={() => setView({ name: "home" })} />{sheet}</>;
  }
  if (view.name === "shadowing") {
    return <><StreetShadowing lang={lang} state={state} update={update} initialTopic={view.topic}
      onExit={() => setView({ name: "home" })} />{sheet}</>;
  }
  if (view.name === "pedagogy") {
    return <><StreetPedagogy mode={view.mode} lang={lang} state={state} update={update}
      onExit={() => setView({ name: "home" })} onWord={onWord}
      onMode={(mode) => setView({ name: "pedagogy", mode })} />{sheet}</>;
  }
  if (view.name === "session") {
    return <><DailyStreetSession lang={lang} state={state} update={update}
      onExit={() => setView({ name: "home" })} onWord={onWord} onMistake={onMistake} />{sheet}</>;
  }
  if (view.name === "book") {
    return <><BookCover lang={lang} state={state} onExit={() => setView({ name: "home" })}
      onOpen={(id) => setView({ name: "chapter", id })} />{sheet}</>;
  }
  if (view.name === "chapter") {
    return <><BookReader id={view.id} lang={lang} state={state} update={update}
      onExit={() => setView({ name: "book" })} onWord={onWord}
      onNextChapter={(id) => setView({ name: "chapter", id })} />{sheet}</>;
  }
  if (view.name === "right-level") {
    return (
      <>
        <RightLevelGame lang={lang} state={state} update={update} category={view.category}
          onExit={() => setView(view.category ? { name: "category", id: view.category } : { name: "home" })}
          onMistake={onMistake} />
        {sheet}
      </>
    );
  }
  if (view.name === "fast") {
    return (
      <>
        <FastRecall lang={lang} state={state} update={update} category={view.category}
          onExit={() => setView(view.category ? { name: "category", id: view.category } : { name: "home" })}
          onMistake={onMistake} />
        {sheet}
      </>
    );
  }
  if (view.name === "dialogue") {
    return (
      <>
        <DialogueView id={view.id} mode={view.mode} lang={lang} state={state} update={update}
          onExit={() => setView({ name: "dialogues" })} onWord={onWord} onMistake={onMistake} />
        {sheet}
      </>
    );
  }
  if (view.name === "story") {
    return (
      <>
        <StoryView id={view.id} lang={lang} state={state} update={update}
          onExit={() => setView({ name: "stories" })} onWord={onWord} />
        {sheet}
      </>
    );
  }
  if (view.name === "deep") return <><DeepLessons lang={lang} state={state} update={update} onExit={() => setView({ name: "home" })} onWord={onWord} />{sheet}</>;
  if (view.name === "season") return <><SeasonList lang={lang} state={state} onExit={() => setView({ name: "home" })} onOpen={(id) => setView({ name: "episode", id })} />{sheet}</>;
  if (view.name === "episode") return <><SeasonReader id={view.id} lang={lang} state={state} update={update} onExit={() => setView({ name: "season" })} onWord={onWord} />{sheet}</>;
  if (view.name === "simulations") return <><Simulations lang={lang} state={state} update={update} onExit={() => setView({ name: "home" })} onWord={onWord} onMistake={onMistake} />{sheet}</>;
  if (view.name === "quick") return <><QuickReply lang={lang} state={state} update={update} onExit={() => setView({ name: "home" })} onMistake={onMistake} />{sheet}</>;
  if (view.name === "register-map") return <><RegisterMap lang={lang} onExit={() => setView({ name: "home" })} onWord={onWord} />{sheet}</>;
  if (view.name === "missions") return <><OutsideMissions lang={lang} state={state} update={update} onExit={() => setView({ name: "home" })} onWord={onWord} />{sheet}</>;
  if (view.name === "path") return <><StreetPath lang={lang} state={state} onExit={() => setView({ name: "home" })} />{sheet}</>;
  if (view.name === "dialogues") {
    return (
      <div className="pb-10">
        <Btn variant="link" onClick={() => setView({ name: "home" })}>← {L(lang, "فرنسية الشارع والعبارات", "Street French", "Français de rue")}</Btn>
        <Heading title={L(lang, "محادثات حقيقية", "Real dialogues", "Dialogues réels")} />
        <Meta className="mt-1">
          {L(lang,
            "اقرأ المحادثة، من بعد العب دورك وجاوب بصوتك",
            "Read the dialogue, then play your part and answer aloud.",
            "Lis le dialogue, puis joue ton rôle.")}
        </Meta>
        {streetCategories.map((cat) => {
          const dialogues = streetDialogues.filter((d) => d.category === cat.id);
          if (!dialogues.length) return null;
          return (
            <Panel key={cat.id} className="mt-4" title={L(lang, cat.titleDarija, cat.titleEn, cat.titleFr)} count={dialogues.length}>
              <div className="divide-y divide-line">
                {dialogues.map((d) => (
                  <div key={d.id} className="py-2">
                    <Row
                      title={L(lang, d.titleDarija, d.titleEn, d.titleEn)}
                      meta={L(lang, d.settingDarija, d.titleEn, d.titleEn)}
                    />
                    <div className="flex flex-wrap gap-2 pb-1">
                      <Btn variant="secondary" onClick={() => setView({ name: "dialogue", id: d.id, mode: "read" })}>
                        {L(lang, "اقرأ", "Read", "Lire")}
                      </Btn>
                      <Btn variant="primary" onClick={() => setView({ name: "dialogue", id: d.id, mode: "play" })}>
                        {L(lang, "العب دوري", "Play my part", "Jouer mon rôle")}
                      </Btn>
                    </div>
                  </div>
                ))}
              </div>
            </Panel>
          );
        })}
        {sheet}
      </div>
    );
  }
  if (view.name === "stories") {
    return (
      <div className="pb-10">
        <Btn variant="link" onClick={() => setView({ name: "home" })}>← {L(lang, "فرنسية الشارع والعبارات", "Street French", "Français de rue")}</Btn>
        <Heading title={L(lang, "قصص الشارع", "Street stories", "Histoires de rue")} />
        <Meta className="mt-1">
          {L(lang,
            "حلقات قصيرة كتقرأ كاملة من الأول للآخر بهضرة حقيقية ديال الشارع. كليكي على سطر باش تحفظ بلاصتك وترجع ليها",
            "Short episodes you read start to finish in real street French. Tap a line to save your place and come back to it.",
            "Épisodes courts à lire du début à la fin. Touche une ligne pour garder ta place.")}
        </Meta>
        <Panel className="mt-4">
          <div className="divide-y divide-line">
            {streetStories.map((s, i) => {
              const prog = state.streetStoriesProgress?.[s.id];
              const savedPlace = storyPlaces[s.id];
              const meta = [
                lang === "darija" ? s.placeDarija : "",
                `${s.scenes.length} ${L(lang, "سطر", "lines", "lignes")}`,
                savedPlace && !prog?.done
                  ? L(lang, "وقفتي في النص، كمّل منين وقفتي", "You stopped mid-story — continue where you left off", "Tu t'es arrêté en plein milieu — continue")
                  : "",
              ].filter(Boolean).join(" · ");
              return (
                <Row
                  key={s.id}
                  onClick={() => setView({ name: "story", id: s.id })}
                  title={`${i + 1}. ${L(lang, s.titleDarija, s.titleEn, s.titleEn)}`}
                  meta={meta}
                  trailing={prog?.done
                    ? <Stars n={prog.best >= 90 ? 3 : prog.best >= 70 ? 2 : 1} />
                    : savedPlace
                      ? <Pill>{L(lang, "كمّل", "Continue", "Continuer")}</Pill>
                      : <span aria-hidden className="text-muted">›</span>}
                />
              );
            })}
          </div>
        </Panel>
        {sheet}
      </div>
    );
  }
  if (view.name === "category") {
    const cat = streetCategories.find((c) => c.id === view.id)!;
    const mastery = categoryMastery(state, view.id);
    const phrases = filterStreetPhrases({ category: view.id, register, query });
    return (
      <div className="pb-10">
        <Btn variant="link" onClick={() => setView({ name: "home" })}>← {L(lang, "فرنسية الشارع والعبارات", "Street French", "Français de rue")}</Btn>
        <Heading title={L(lang, cat.titleDarija, cat.titleEn, cat.titleFr)} />
        <Meta className="mt-1">{L(lang, cat.descDarija, cat.descEn, cat.descEn)}</Meta>
        <div className="flex items-center gap-3 mt-3">
          <div className="flex-1"><Progress value={mastery.total ? mastery.seen / mastery.total : 0} /></div>
          <span className="font-semibold text-muted text-sm">
            {mastery.seen}/{mastery.total} · {mastery.pct}%
          </span>
        </div>
        <div className="flex flex-wrap gap-2 mt-4">
          <Btn variant="primary" onClick={() => setView({ name: "right-level", category: view.id })}>
            {L(lang, "اختار المستوى الصحيح", "Pick the right level", "Choisis le bon niveau")}
          </Btn>
          <Btn variant="secondary" onClick={() => setView({ name: "fast", category: view.id })}>
            {L(lang, "تذكر بسرعة", "Fast recall", "Rappel rapide")}
          </Btn>
        </div>
        <input
          value={query}
          onChange={(e) => { setQuery(e.target.value); setShown(40); }}
          placeholder={L(lang, "قلب على عبارة", "Search a phrase", "Chercher une phrase")}
          aria-label="Search street phrases"
          className="mt-4 w-full rounded-xl border border-line bg-surface2 px-4 py-3 text-base font-semibold outline-none focus:border-muted"
        />
        <div className="mt-3 overflow-x-auto no-scrollbar">
          <Segmented
            value={register}
            onChange={(v) => { setRegister(v as StreetRegister | "all"); setShown(40); }}
            options={[
              { value: "all", label: L(lang, "الكل", "All", "Tout") },
              { value: "safe", label: regLabel(lang, "safe") },
              { value: "street", label: regLabel(lang, "street") },
              { value: "understand", label: regLabel(lang, "understand") },
            ]}
          />
        </div>
        <div className="grid gap-2.5 mt-4">
          {phrases.slice(0, shown).map((p) => (
            <PhraseCard key={p.id} phrase={p} lang={lang} state={state} update={update} onWord={onWord} />
          ))}
          {phrases.length === 0 && (
            <Empty title={L(lang, "ما لقينا والو", "Nothing found.", "Rien trouvé.")} />
          )}
        </div>
        {phrases.length > shown && (
          <Btn variant="secondary" className="mt-4 w-full" onClick={() => setShown(shown + 40)}>
            {L(lang, "بين المزيد", "Show more", "Voir plus")} ({phrases.length - shown})
          </Btn>
        )}
        {sheet}
      </div>
    );
  }

  /* home: a living game world — اليوم quest, الطريق scene, اكتشف buildings.
     عبارات / قصص / محاكاة / تحديات all live behind building doors. */
  const metrics = streetProductionMetrics(state);
  const sessionDoneToday = state.streetSessionDone?.[today];
  const world = streetWorldState(state);
  const quest = questForDay(today);
  const diag = diagnose(state);
  const book = bookStats();
  const bookPct = bookProgressPct(state);
  const userName = identityFromState(state).name;
  const goal = state.dailyGoalXp ?? 60;
  const placeName = (p: typeof world.current | null) => p
    ? L(lang, p.place.nameDarija, p.place.nameEn, p.place.nameFr) : null;
  const doorRow = (title: string, meta: string, go: () => void) => (
    <Row onClick={go} title={title} meta={meta}
      trailing={<span aria-hidden className="text-muted">›</span>} />
  );
  const interior = (children: React.ReactNode) => (
    <div className="anim-slide-up mt-3 rounded-3xl border border-line bg-surface px-4 py-2">
      <div className="divide-y divide-line">{children}</div>
    </div>
  );

  return (
    <div className="pb-10">
      <Btn variant="link" onClick={onExit}>← {L(lang, "اكتشف", "Explore", "Explorer")}</Btn>
      <Heading title={L(lang, "فرنسية الشارع والعبارات", "Street French & phrases", "Français de rue et phrases")} />
      <div className="mt-3">
        <StreetHud lang={lang} streak={currentStreak(state, today)} xp={state.xp}
          xpToday={xpEarnedToday(state, today)} goal={goal} producible={metrics.producible} />
      </div>

      {/* الطريق: the winding road through Paris */}
      <h2 className="mt-5 mb-2 text-lg font-bold">
        {L(lang, "الطريق", "The path", "Le chemin")}
        <span className="ms-2 text-sm font-semibold text-muted">
          {world.doneCount}/{world.places.length} · {world.pct}%
        </span>
      </h2>
      <StreetScene lang={lang} places={world.places} userName={userName}
        onEnterPlace={() => setView({ name: "session" })} />

      {/* اليوم: one quest, one big button */}
      <h2 className="mt-6 mb-2 text-lg font-bold">{L(lang, "اليوم", "Today", "Aujourd'hui")}</h2>
      <QuestCard lang={lang} giverId={quest.giver}
        line={L(lang, quest.line.darija, quest.line.en, quest.line.fr)}
        missionDarija={L(lang, mission.missionDarija, mission.missionEn, mission.missionEn)}
        phraseFr={<TapText text={mission.phrase.street} onWord={onWord} />}
        rewardXp={quest.rewardXp} nextPlaceName={placeName(world.next)}
        doneToday={Boolean(sessionDoneToday)}
        onStart={() => setView({ name: "session" })}>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {missionDone ? (
            <span className="font-semibold text-good">
              {L(lang, "مهمة الزنقة درتها اليوم ✓", "Street mission done today ✓", "Mission de rue faite ✓")}
            </span>
          ) : (
            <Btn variant="secondary" onClick={() => { haptic(16); update((s) => withStreetMissionDone(s, today)); }}>
              {L(lang, "درت مهمة الزنقة", "I did the street mission", "Mission de rue faite")} · +15 XP
            </Btn>
          )}
          <Btn variant="link" onClick={() => setView({ name: "pedagogy", mode: diag.prescriptionMode })}>
            {L(lang, "وصفة اليوم", "Today's prescription", "Prescription du jour")} ·{" "}
            {L(lang, MODE_LABEL[diag.prescriptionMode].darija, MODE_LABEL[diag.prescriptionMode].en, MODE_LABEL[diag.prescriptionMode].fr)}
          </Btn>
        </div>
        <p dir="auto" className="mt-2 text-sm font-semibold text-muted break-words">
          {metrics.fastSituations} {L(lang, "موقف جاوبتي فيه بسرعة", "fast situations answered", "situations répondues vite")}
          {" · "}{metrics.usedOutside} {L(lang, "عبارة استعملتها برا", "phrases used outside", "phrases utilisées dehors")}
        </p>
      </QuestCard>

      {/* اكتشف: buildings to enter, not a list */}
      <h2 className="mt-6 mb-2 text-lg font-bold">{L(lang, "اكتشف الحي", "Explore the quarter", "Explorer le quartier")}</h2>
      <BuildingsGrid lang={lang} openId={openBuilding} onOpen={setOpenBuilding}
        counts={{
          library: `${book.chapters} ${L(lang, "فصل", "chapters", "chapitres")} · ${bookPct}%`,
          market: `${stats.total}`,
          cafe: `${plan.simulations + stats.dialogues}`,
          school: `${plan.deep.total}`,
          arena: `${plan.quickReply}`,
          post: `${plan.missions}`,
        }} />

      {openBuilding === "library" && interior(<>
        {doorRow(L(lang, "كتاب الحومة", "The Neighbourhood Book", "Le livre du quartier"),
          `${book.words.toLocaleString()} ${L(lang, "كلمة", "words", "mots")} · ${bookPct}% ${L(lang, "قريتي", "read", "lu")}`,
          () => setView({ name: "book" }))}
        {doorRow(L(lang, "موسم الحومة", "The neighbourhood season", "La saison du quartier"),
          `${plan.season.episodes} ${L(lang, "حلقة", "episodes", "épisodes")}`, () => setView({ name: "season" }))}
        {doorRow(L(lang, "قصص قصيرة", "Short stories", "Histoires courtes"),
          `${stats.stories}`, () => setView({ name: "stories" }))}
      </>)}

      {openBuilding === "market" && (
        <div className="anim-slide-up mt-3 rounded-3xl border border-line bg-surface px-4 py-4">
          <div className="divide-y divide-line">
            {doorRow(L(lang, "دروس عميقة", "Deep lessons", "Leçons profondes"),
              `${plan.deep.total} · B1 ${plan.deep.byLevel.B1}`, () => setView({ name: "deep" }))}
          </div>
          <p className="mt-3 mb-2 font-bold">{L(lang, "عبارات على حساب المكان", "Phrases by place", "Phrases par lieu")}</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {streetCategories.map((cat) => {
              const mastery = categoryMastery(state, cat.id);
              return (
                <button key={cat.id} type="button"
                  onClick={() => { setQuery(""); setRegister("all"); setShown(40); setView({ name: "category", id: cat.id }); }}
                  className="street-building pressable !p-3">
                  <span className="block font-bold break-words">{L(lang, cat.titleDarija, cat.titleEn, cat.titleFr)}</span>
                  <span className="mt-1 block text-sm font-semibold text-muted tabular-nums">
                    {mastery.seen}/{mastery.total}
                  </span>
                  <span className="mt-1.5 block"><Progress value={mastery.total ? mastery.seen / mastery.total : 0} /></span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {openBuilding === "cafe" && interior(<>
        {doorRow(L(lang, "السمع بصوت حقيقي", "Listening, real voices", "Écoute, vraies voix"),
          L(lang, "أصوات ناس حقيقيين، ماشي آلة", "Real people speaking, not a machine.", "De vraies personnes, pas une machine."),
          () => setView({ name: "listening" }))}
        {doorRow(L(lang, "عاود مع الصوت", "Shadowing conversations", "Répète avec la voix"),
          L(lang, "مقابلة الخدمة والخدمة، سطر بسطر بصوتك", "Interview and work, line by line in your voice.", "Entretien et travail, ligne par ligne."),
          () => setView({ name: "shadowing" }))}
        {doorRow(L(lang, "محاكاة المواقف", "Situation simulations", "Simulations"),
          L(lang, "مواقف حقيقية بتصحيح المقام", "Real situations, register feedback.", "Situations réelles."),
          () => setView({ name: "simulations" }))}
        {doorRow(L(lang, "محادثات حقيقية", "Real dialogues", "Dialogues réels"),
          `${stats.dialogues}`, () => setView({ name: "dialogues" }))}
        {doorRow(L(lang, "خريطة المقامات", "Register map", "Carte des registres"),
          L(lang, "شنو يتقال وشنو ما يتقالش", "What to say, what to avoid.", "À dire, à éviter."),
          () => setView({ name: "register-map" }))}
      </>)}

      {openBuilding === "school" && interior(<>
        {(["noticing","families","pronunciation","dictation","ladder","retell","repair","fluency","micro","diagnosis"] as PedagogyMode[]).map((mode) => (
          <Row key={mode} onClick={() => setView({ name: "pedagogy", mode })}
            title={L(lang, MODE_LABEL[mode].darija, MODE_LABEL[mode].en, MODE_LABEL[mode].fr)}
            meta={lang === "darija" ? MODE_LABEL[mode].descDarija : MODE_LABEL[mode].en}
            trailing={mode === diag.prescriptionMode
              ? <Pill>{L(lang, "وصفة اليوم", "Today's prescription", "Prescription")}</Pill>
              : <span aria-hidden className="text-muted">›</span>} />
        ))}
      </>)}

      {openBuilding === "arena" && interior(<>
        {doorRow(L(lang, "تحدي الرد السريع", "Quick-reply challenge", "Défi réponse rapide"),
          L(lang, "جاوب بسرعة بحال الحقيقة", "Answer fast, like real life.", "Réponds vite."),
          () => setView({ name: "quick" }))}
        {doorRow(L(lang, "اختار المستوى الصحيح", "Pick the right level", "Choisis le bon niveau"),
          L(lang, "المدير، صاحبك، ولا غريب", "Boss, friend or stranger.", "Chef, ami ou inconnu."),
          () => setView({ name: "right-level" }))}
        {doorRow(L(lang, "تذكر بسرعة", "Fast recall", "Rappel rapide"),
          L(lang, "شوف المعنى وقول العبارة", "See the meaning, say the phrase.", "Vois le sens, dis la phrase."),
          () => setView({ name: "fast" }))}
      </>)}

      {openBuilding === "post" && interior(<>
        {doorRow(L(lang, "مهمات حقيقية برا", "Real outside missions", "Missions réelles dehors"),
          L(lang, "استعمل عبارة وارجع احك", "Use a phrase, come back and tell.", "Utilise une phrase, puis raconte."),
          () => setView({ name: "missions" }))}
        {doorRow(L(lang, "طريق الشارع كامل", "The whole street path", "Tout le chemin"),
          `${world.doneCount}/${world.places.length}`, () => setView({ name: "path" }))}
      </>)}

      <div className="mt-6 flex items-end gap-3">
        <CharacterFace id="karim" size={44} />
        <p dir="auto" className="min-w-0 flex-1 rounded-2xl rounded-bl-sm bg-surface2 px-4 py-3 font-semibold break-words">
          {L(lang, "كليكي على أي كلمة فرنسية باش تشوف المعنى وتزيدها لقاموسك",
            "Tap any French word for its meaning and save it to your dictionary.",
            "Touche un mot pour son sens.")}
        </p>
      </div>
      {sheet}
    </div>
  );
}
