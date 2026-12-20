"use client";

/**
 * Labo des méthodes / مختبر الطرق — learning-science theories as playable modes.
 * Text only: no audio, no microphone, no AI speaker (by design).
 */
import { useEffect, useMemo, useRef, useState } from "react";
import type { HelpLang, Word } from "../lib/types";
import {
  dueCount,
  starsForScore,
  withActivity,
  withCalibration,
  withDiaryEntry,
  withFocusDone,
  withMistake,
  withMnemonic,
  withSkillResult,
  withSprintBest,
  withStreakTouch,
  withStudyPlan,
  withWordResult,
  withXp,
  type ProgressState,
  type Skill,
} from "../lib/storage";
import { checkTyped, meaningOf, normalizeFr, shuffle } from "../lib/evaluate";
import {
  calibrationCalc,
  checkDiary,
  checkFeynman,
  checkLabAnswer,
  diaryPromptForDay,
  generateInterleaving,
  generateStudyPlan,
  generateWordQuiz,
  isMastered,
  recommendStories,
  resolveParetoVerbs,
  resolveParetoWords,
  weakSpotWords,
  weakestCategories,
  type LabQuestion,
  type StudyGoal,
} from "../lib/lab";
import {
  diaryPrompts,
  errorHunt,
  feynmanConcepts,
  mnemonicEmojis,
  theories,
  type LabModeId,
} from "../data/lab";
import { verbConjugations } from "../data/verbs";
import { pick, t } from "../lib/i18n";
import { storyGlossaryFr, theoryFr } from "../data/fr-explain";
import { definitionsFr } from "../data/definitions-fr";
import { ChunkyButton, GhostButton, Mascot, ProgressBar, Stars } from "./ui";
import { SessionResult } from "./PhraseBank";

const L = pick;

export interface LabProps {
  lang: HelpLang;
  state: ProgressState;
  today: string;
  update: (fn: (s: ProgressState) => ProgressState) => void;
  onExit: () => void;
  onReview: () => void;
  onOpenStory: (storyId: string) => void;
}

type Updater = LabProps["update"];

/** Award XP + activity stars + skill stats + streak, staying inside the lab. */
function useAward(props: LabProps) {
  const awarded = useRef(false);
  return (activityId: string, pct: number, xp: number, skills?: Partial<Record<Skill, { correct: number; answered: number }>>) => {
    if (awarded.current) return;
    awarded.current = true;
    props.update((s) => {
      let next = withActivity(s, activityId, pct);
      if (skills) {
        for (const [skill, v] of Object.entries(skills)) {
          if (v) next = withSkillResult(next, skill as Skill, v.correct, v.answered);
        }
      }
      return withStreakTouch(withXp({ ...next, sessionsDone: next.sessionsDone + 1 }, xp, props.today), props.today);
    });
  };
}

function logMistake(
  update: Updater,
  prompt: string,
  yourAnswer: string,
  correct: string,
  skill: Skill,
  wordId?: string,
  categoryId?: string,
) {
  update((s) => withMistake(s, { prompt, yourAnswer: yourAnswer || "—", correct, skill, wordId, categoryId }));
}

function BackBar({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <button type="button" onClick={onBack} className="text-2xl font-black text-ink/65 min-w-[44px] min-h-[44px] shrink-0" aria-label="Back">←</button>
      <h2 className="text-xl sm:text-2xl font-black break-words min-w-0">{title}</h2>
    </div>
  );
}

/* ---------------- generic lab quiz runner ---------------- */

function LabQuiz({
  props,
  title,
  emoji,
  color,
  questions,
  activityId,
  calibration = false,
  onBack,
}: {
  props: LabProps;
  title: string;
  emoji: string;
  color: string;
  questions: LabQuestion[];
  activityId: string;
  calibration?: boolean;
  onBack: () => void;
}) {
  const { lang, update } = props;
  const [idx, setIdx] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [typed, setTyped] = useState("");
  const [sure, setSure] = useState<boolean | null>(calibration ? null : true);
  const [entries, setEntries] = useState<{ sure: boolean; correct: boolean }[]>([]);
  const [reflection, setReflection] = useState("");
  const [done, setDone] = useState(false);
  const skillCounts = useRef<Partial<Record<Skill, { correct: number; answered: number }>>>({});
  const award = useAward(props);
  const q = questions[idx];
  const pct = questions.length ? Math.round((correct / questions.length) * 100) : 100;
  const xp = correct * 10 + 10;

  if (done || !q) {
    const cal = calibrationCalc(entries);
    return (
      <div>
        <SessionResult
          lang={lang}
          emoji={emoji}
          title={title}
          lines={[
            `${correct}/${questions.length} (${pct}%)`,
            ...(calibration
              ? [
                  `✅ ${L(lang, "Sûr + s7i7", "Sure + right")}: ${cal.sureRight}`,
                  `🚨 ${L(lang, "Sûr + ghalat (danger zone!)", "Sure + wrong (danger zone!)")}: ${cal.sureWrong}`,
                  `💎 ${L(lang, "Pas sûr + s7i7 (ma3rifa mkhbya)", "Not sure + right (hidden knowledge)")}: ${cal.unsureRight}`,
                  `🌱 ${L(lang, "Pas sûr + ghalat (normal, ghadi tt3allem)", "Not sure + wrong (normal, you'll learn)")}: ${cal.unsureWrong}`,
                ]
              : []),
          ]}
          xp={xp}
          celebrate={pct >= 70}
          onDone={() => {
            if (calibration) {
              update((s) =>
                withCalibration(s, {
                  sureRight: cal.sureRight, sureWrong: cal.sureWrong,
                  unsureRight: cal.unsureRight, unsureWrong: cal.unsureWrong,
                  reflection,
                }),
              );
            }
            award(activityId, pct, xp, skillCounts.current);
            onBack();
          }}
        />
        {calibration && (
          <div className="bg-paper rounded-3xl shadow-card p-4 mt-2">
            <p className="font-black">
              🪞 {L(lang, "Réflexion: achmen haja knti sûr fiha w ghlatti? Chnou ghadi tdir b tari9a okhra?", "Reflection: what were you sure about but wrong? What will you do differently?")}
            </p>
            <textarea
              value={reflection}
              onChange={(e) => setReflection(e.target.value)}
              rows={3}
              className="mt-3 w-full rounded-2xl border-[3px] border-ink/15 bg-cream/60 px-4 py-3 font-semibold outline-none focus:border-sky2"
              placeholder={L(lang, "Kteb jomla wa7da…", "Write one sentence…")}
            />
          </div>
        )}
      </div>
    );
  }

  const submit = (given: string) => {
    if (picked !== null || sure === null) return;
    const ok = checkLabAnswer(q, given);
    setPicked(given);
    if (ok) setCorrect((c) => c + 1);
    setEntries((e) => [...e, { sure: !!sure, correct: ok }]);
    const cur = skillCounts.current[q.skill] ?? { correct: 0, answered: 0 };
    skillCounts.current[q.skill] = { correct: cur.correct + (ok ? 1 : 0), answered: cur.answered + 1 };
    if (q.wordId) update((s) => withWordResult(s, q.wordId!, ok));
    if (!ok) logMistake(update, q.prompt, given, q.answer, q.skill, q.wordId, q.categoryId);
  };

  const isRight = picked !== null && checkLabAnswer(q, picked);

  return (
    <div className="pb-10">
      <div className="flex items-center gap-3 mb-3">
        <button type="button" onClick={onBack} className="text-2xl font-black text-ink/65 min-w-[44px] min-h-[44px]" aria-label="Exit">✕</button>
        <div className="flex-1"><ProgressBar value={idx / questions.length} color={color} /></div>
        <span className="font-black text-ink/65">{idx + 1}/{questions.length}</span>
      </div>
      <div className="bg-paper rounded-4xl shadow-card p-5 mt-4 anim-slide-up" key={idx}>
        <p className="font-extrabold text-ink/65 uppercase tracking-wide text-xs">{q.type} · {q.skill}</p>
        <p className="font-black text-2xl leading-snug mt-1">{q.prompt}</p>
        {q.sub && <p className="font-semibold text-ink/70 mt-1">{q.sub}</p>}

        {calibration && sure === null && (
          <div className="mt-5">
            <p className="font-black">{L(lang, "9bel ma tjawb: wach nta sûr?", "Before answering: are you sure?")}</p>
            <div className="grid grid-cols-2 gap-3 mt-3">
              <button type="button" onClick={() => setSure(true)} className="btn-chunky rounded-2xl bg-leaf text-white font-black py-3.5 text-lg">
                😎 {L(lang, "Sûr", "Sure")}
              </button>
              <button type="button" onClick={() => setSure(false)} className="btn-chunky rounded-2xl bg-sun font-black py-3.5 text-lg text-[#1E2A32]">
                🤔 {L(lang, "Pas sûr", "Not sure")}
              </button>
            </div>
          </div>
        )}

        {sure !== null && q.options && (
          <div className="grid gap-2.5 mt-5">
            {q.options.map((opt) => {
              const isAnswer = opt === q.answer;
              const isPicked = picked === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={picked !== null}
                  onClick={() => submit(opt)}
                  className={`btn-chunky text-left rounded-2xl border-[3px] px-5 py-3.5 font-extrabold text-lg ${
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
        )}

        {sure !== null && !q.options && (
          <div className="mt-5">
            <input
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && typed.trim() && picked === null) submit(typed); }}
              placeholder={t(lang, "typeFrench")}
              autoCapitalize="none"
              autoCorrect="off"
              disabled={picked !== null}
              className="w-full rounded-2xl border-[3px] border-ink/15 bg-cream/60 px-5 py-4 text-xl font-extrabold outline-none focus:border-sky2"
            />
            {picked === null && (
              <ChunkyButton className="mt-3 w-full" color={color} disabled={!typed.trim()} onClick={() => submit(typed)}>
                {t(lang, "check")}
              </ChunkyButton>
            )}
          </div>
        )}

        {picked !== null && (
          <div className={`mt-4 rounded-2xl px-4 py-3 font-bold anim-pop ${isRight ? "bg-good" : "bg-bad text-bad"}`}>
            {isRight ? "🎉 " : "🦊 "}
            {L(lang, q.whyDarija, q.whyEn, q.whyFr)}
            {!isRight && <div className="mt-1">{t(lang, "correctAnswer")}: {q.answer}</div>}
          </div>
        )}
      </div>
      {picked !== null && (
        <ChunkyButton
          className="mt-4 w-full"
          color={color}
          onClick={() => {
            setPicked(null);
            setTyped("");
            setSure(calibration ? null : true);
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

/* ---------------- SRS overview ---------------- */

function SrsMode({ props, onBack }: { props: LabProps; onBack: () => void }) {
  const { lang, state } = props;
  const due = dueCount(state);
  const upcoming = Object.values(state.words)
    .filter((w) => w.seen > 0 && typeof w.dueAt === "number" && w.dueAt > Date.now())
    .sort((a, b) => (a.dueAt ?? 0) - (b.dueAt ?? 0))[0];
  return (
    <div className="pb-10">
      <BackBar title="📅 Répétition espacée (SRS)" onBack={onBack} />
      <div className="bg-paper rounded-4xl shadow-card p-5">
        <div className="text-6xl text-center">{due > 0 ? "⏰" : "😌"}</div>
        <p className="font-black text-2xl text-center mt-3">
          {due > 0
            ? L(lang, `${due} kalemat due daba!`, `${due} words due now!`)
            : L(lang, "Walo due daba — demaghek kayrtah.", "Nothing due now — your memory is resting.")}
        </p>
        <p className="font-semibold text-ink/65 text-center mt-2">
          {L(lang,
            "Kol jawb s7i7 kaybe33ed lkelma: 1 nhar → 3 → 7 → 14 → 30 nhar. Ghalat? Kat rje3 ba3d 10 d9aye9. Hakda katraje3 ghir melli ghadi tnsa.",
            "Each correct answer pushes the word further: 1 day → 3 → 7 → 14 → 30 days. Wrong? It returns in 10 minutes. You review just before forgetting.")}
        </p>
        {upcoming && (
          <p className="font-bold text-center mt-3 text-ink/70">
            {L(lang, "Lkelma jaya ghadi twelli due:", "Next word becomes due:")}{" "}
            {new Date(upcoming.dueAt!).toLocaleString(lang === "darija" ? "fr-FR" : "en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
          </p>
        )}
        <ChunkyButton className="mt-5 w-full" color="#7C5CBF" onClick={props.onReview}>
          ↺ {L(lang, due > 0 ? "Bda révision daba" : "Raje3 kalemat s3iba", due > 0 ? "Start review now" : "Review weak words")}
        </ChunkyButton>
      </div>
    </div>
  );
}

/* ---------------- retrieval sprint ---------------- */

function SprintMode({ props, onBack }: { props: LabProps; onBack: () => void }) {
  const { lang, state, update } = props;
  const pool = useMemo(() => {
    const seen = resolveParetoWords().resolved;
    return shuffle(seen);
  }, []);
  const [phase, setPhase] = useState<"ready" | "playing" | "done">("ready");
  const [seconds, setSeconds] = useState(60);
  const [idx, setIdx] = useState(0);
  const [typed, setTyped] = useState("");
  const [score, setScore] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [flash, setFlash] = useState<string | null>(null);
  const award = useAward(props);
  const word = pool[idx % pool.length];
  const reverse = lang !== "francais" && idx % 3 === 2; // every 3rd: French -> meaning (not in français facile: definitions are for reading)

  useEffect(() => {
    if (phase !== "playing") return;
    if (seconds <= 0) { setPhase("done"); return; }
    const id = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [phase, seconds]);

  if (phase === "ready") {
    return (
      <div className="pb-10">
        <BackBar title="⚡ Retrieval Sprint" onBack={onBack} />
        <div className="bg-paper rounded-4xl shadow-card p-5 text-center">
          <div className="text-7xl">⚡</div>
          <p className="font-black text-xl mt-3">
            {L(lang, "60 secondes. Kteb lkelma mn rassek — bla options, bla indices!", "60 seconds. Type the word from your head — no options, no hints!")}
          </p>
          <p className="font-semibold text-ink/65 mt-2">
            {L(lang, `A7sen score dyalek: ${state.sprintBest}`, `Your best score: ${state.sprintBest}`)}
          </p>
          <ChunkyButton className="mt-5 w-full" color="#C75B12" onClick={() => setPhase("playing")}>
            ▶️ {L(lang, "Bda!", "Start!")}
          </ChunkyButton>
        </div>
      </div>
    );
  }

  if (phase === "done") {
    const pct = attempts ? Math.round((score / attempts) * 100) : 0;
    const xp = score * 5 + 10;
    return (
      <SessionResult
        lang={lang}
        emoji="⚡"
        title="Retrieval Sprint"
        lines={[
          `${score} ${L(lang, "kalemat s7a7 f 60 secondes", "correct words in 60 seconds")} (${attempts} ${L(lang, "mo7awalat", "attempts")})`,
          score > state.sprintBest
            ? L(lang, "🏆 Record jdid!", "🏆 New record!")
            : L(lang, `Record dyalek: ${state.sprintBest}`, `Your record: ${state.sprintBest}`),
        ]}
        xp={xp}
        celebrate={score >= 8}
        onDone={() => {
          update((s) => withSprintBest(s, score));
          award("lab-sprint", pct, xp, { vocabulaire: { correct: score, answered: attempts } });
          onBack();
        }}
      />
    );
  }

  const submit = () => {
    if (!typed.trim() || !word) return;
    const target = reverse ? meaningOf(word, lang) : word.fr;
    const normTyped = normalizeFr(typed);
    const ok = reverse
      ? normTyped.length >= 2 && (normalizeFr(target).includes(normTyped) || checkTyped(typed, target).correct)
      : checkTyped(typed, word.fr).correct;
    setAttempts((a) => a + 1);
    if (ok) setScore((s) => s + 1);
    else {
      logMistake(update, reverse ? word.fr : meaningOf(word, lang), typed, target, "vocabulaire", word.id, word.categoryId);
    }
    update((s) => withWordResult(s, word.id, ok));
    setFlash(ok ? "✅" : `❌ ${target}`);
    setTyped("");
    setIdx((i) => i + 1);
    setTimeout(() => setFlash(null), 900);
  };

  return (
    <div className="pb-10">
      <div className="flex items-center gap-3 mb-3">
        <button type="button" onClick={onBack} className="text-2xl font-black text-ink/65 min-w-[44px] min-h-[44px]" aria-label="Exit">✕</button>
        <div className="flex-1"><ProgressBar value={seconds / 60} color="#C75B12" /></div>
        <span className="font-black text-xl">⏱️ {seconds}s</span>
        <span className="font-black text-xl">⚡ {score}</span>
      </div>
      <div className="bg-paper rounded-4xl shadow-card p-5 mt-4 text-center anim-slide-up" key={idx}>
        <p className="font-extrabold text-ink/65 uppercase tracking-wide text-xs">
          {reverse
            ? L(lang, "Chnou kat3ni? Kteb lma3na", "What does it mean? Type the meaning")
            : L(lang, "Kifach katgoulha b français?", "How do you say it in French?")}
        </p>
        <p className="font-black text-4xl mt-2">{reverse ? word.fr : meaningOf(word, lang)}</p>
        {flash && <p className="font-black text-2xl mt-3 anim-pop">{flash}</p>}
        <input
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") submit(); }}
          placeholder={reverse ? L(lang, "Lma3na…", "The meaning…") : t(lang, "typeFrench")}
          autoCapitalize="none"
          autoCorrect="off"
          autoFocus
          className="mt-5 w-full rounded-2xl border-[3px] border-ink/15 bg-cream/60 px-5 py-4 text-xl font-extrabold outline-none focus:border-sky2 text-center"
        />
        <ChunkyButton className="mt-3 w-full" color="#C75B12" disabled={!typed.trim()} onClick={submit}>
          {t(lang, "check")} ⏎
        </ChunkyButton>
        <button
          type="button"
          className="mt-3 font-bold text-ink/65 underline"
          onClick={() => { setAttempts((a) => a + 1); setFlash(`⏭️ ${reverse ? meaningOf(word, lang) : word.fr}`); setIdx((i) => i + 1); setTimeout(() => setFlash(null), 900); }}
        >
          {L(lang, "Tkhata (ma 3reftch)", "Skip (don't know)")}
        </button>
      </div>
    </div>
  );
}

/* ---------------- dual coding + mnemonic ---------------- */

function MnemonicMode({ props, onBack }: { props: LabProps; onBack: () => void }) {
  const { lang, state, update } = props;
  const [tab, setTab] = useState<"create" | "recall">("create");
  const candidates = useMemo(() => weakSpotWords(state, 8), []); // eslint-disable-line react-hooks/exhaustive-deps
  const [wordId, setWordId] = useState(candidates[0]?.id ?? "");
  const word = candidates.find((w) => w.id === wordId) ?? candidates[0];
  const [emoji, setEmoji] = useState(state.mnemonics[wordId]?.emoji ?? "🦊");
  const [text, setText] = useState(state.mnemonics[wordId]?.text ?? "");
  const [saved, setSaved] = useState(false);

  const recallWords = useMemo(() => {
    const byId = new Map(resolveParetoWords().resolved.map((w) => [w.id, w]));
    for (const w of weakSpotWords(state, 20)) byId.set(w.id, w);
    return Object.keys(state.mnemonics).map((id) => byId.get(id)).filter((w): w is Word => !!w);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [recallIdx, setRecallIdx] = useState(0);
  const [recallTyped, setRecallTyped] = useState("");
  const [recallResult, setRecallResult] = useState<boolean | null>(null);
  const [recallScore, setRecallScore] = useState(0);
  const award = useAward(props);

  return (
    <div className="pb-10">
      <BackBar title="🖼️ Dual Coding + Mnemonic" onBack={onBack} />
      <div className="grid grid-cols-2 gap-2 mb-4">
        {(["create", "recall"] as const).map((x) => (
          <button
            key={x}
            type="button"
            onClick={() => setTab(x)}
            className={`btn-chunky rounded-2xl py-3 font-black ${tab === x ? "bg-ink text-cream" : "bg-paper shadow-card"}`}
          >
            {x === "create" ? L(lang, "✏️ Sayeb mnemonic", "✏️ Create mnemonic") : L(lang, `🧠 Recall (${recallWords.length})`, `🧠 Recall (${recallWords.length})`)}
          </button>
        ))}
      </div>

      {tab === "create" && word && (
        <div className="bg-paper rounded-4xl shadow-card p-5">
          <p className="font-semibold text-ink/65">
            {L(lang, "Khtar kelma s3iba, rbet-ha b emoji w phrase ghriba dyalek. Lghrib kayt7fed!", "Pick a hard word, link it to an emoji and your own strange phrase. Strange sticks!")}
          </p>
          <div className="flex flex-wrap gap-2 mt-4">
            {candidates.map((w) => (
              <button
                key={w.id}
                type="button"
                onClick={() => {
                  setWordId(w.id);
                  setEmoji(state.mnemonics[w.id]?.emoji ?? "🦊");
                  setText(state.mnemonics[w.id]?.text ?? "");
                  setSaved(false);
                }}
                className={`rounded-full px-3 py-1.5 font-extrabold text-sm ${w.id === word.id ? "bg-leaf text-white" : "bg-bubble"}`}
              >
                {state.mnemonics[w.id]?.emoji ?? ""} {w.fr}
              </button>
            ))}
          </div>
          <div className="text-center mt-5">
            <div className="text-7xl anim-float">{emoji}</div>
            <div className="font-black text-3xl mt-2">{word.fr}</div>
            <div className="font-bold text-ink/70">{meaningOf(word, lang)} · {word.exampleFr}</div>
          </div>
          <div className="flex flex-wrap gap-1.5 mt-4 justify-center">
            {mnemonicEmojis.map((e) => (
              <button
                key={e}
                type="button"
                onClick={() => setEmoji(e)}
                className={`text-2xl rounded-xl px-1.5 py-1 ${emoji === e ? "bg-sun/40 border-2 border-sun" : "bg-cream/60"}`}
                aria-label={e}
              >
                {e}
              </button>
            ))}
          </div>
          <textarea
            value={text}
            onChange={(e) => { setText(e.target.value); setSaved(false); }}
            rows={2}
            placeholder={L(lang, "Mnemonic dyalek b Darija/EN/FR… bhal: la gare = garé, train kaytsenna 🚂", "Your mnemonic in Darija/EN/FR… e.g. la gare = cars parked, train waiting 🚂")}
            className="mt-4 w-full rounded-2xl border-[3px] border-ink/15 bg-cream/60 px-4 py-3 font-semibold outline-none focus:border-sky2"
          />
          <ChunkyButton
            className="mt-3 w-full"
            color="#118AB2"
            disabled={!text.trim()}
            onClick={() => {
              update((s) => withMnemonic(s, word.id, emoji, text.trim()));
              setSaved(true);
            }}
          >
            {saved ? "✓ " + L(lang, "Tsajjel!", "Saved!") : "💾 " + L(lang, "Sajjel mnemonic", "Save mnemonic")}
          </ChunkyButton>
          <p className="font-semibold text-ink/65 text-sm mt-3 text-center">
            {L(lang, `3ndek ${Object.keys(state.mnemonics).length} mnemonics msajlin.`, `You have ${Object.keys(state.mnemonics).length} saved mnemonics.`)}
          </p>
        </div>
      )}

      {tab === "recall" && (
        recallWords.length === 0 ? (
          <div className="bg-paper rounded-4xl shadow-card p-5 text-center">
            <div className="text-6xl">🪝</div>
            <p className="font-black text-lg mt-3">{L(lang, "Ba9i ma sayebti ta mnemonic. Sayeb lawel!", "No mnemonics yet. Create your first!")}</p>
            <ChunkyButton className="mt-4" color="#118AB2" onClick={() => setTab("create")}>
              ✏️ {L(lang, "Sayeb mnemonic", "Create mnemonic")}
            </ChunkyButton>
          </div>
        ) : recallIdx >= recallWords.length ? (
          <SessionResult
            lang={lang}
            emoji="🖼️"
            title={L(lang, "Recall b mnemonics", "Mnemonic recall")}
            lines={[`${recallScore}/${recallWords.length}`]}
            xp={recallScore * 10 + 10}
            celebrate={recallScore >= recallWords.length / 2}
            onDone={() => {
              award("lab-mnemonic", Math.round((recallScore / recallWords.length) * 100), recallScore * 10 + 10,
                { vocabulaire: { correct: recallScore, answered: recallWords.length } });
              onBack();
            }}
          />
        ) : (
          (() => {
            const w = recallWords[recallIdx];
            const m = state.mnemonics[w.id];
            return (
              <div className="bg-paper rounded-4xl shadow-card p-5 text-center anim-slide-up" key={w.id}>
                <div className="text-7xl">{m?.emoji}</div>
                <p className="font-bold text-ink/70 mt-2">💡 {m?.text}</p>
                <p className="font-black text-2xl mt-3">{meaningOf(w, lang)}</p>
                <p className="font-semibold text-ink/65">{L(lang, "Kteb lkelma b français", "Type the French word")} · {recallIdx + 1}/{recallWords.length}</p>
                <input
                  value={recallTyped}
                  onChange={(e) => setRecallTyped(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && recallTyped.trim() && recallResult === null) {
                      const ok = checkTyped(recallTyped, w.fr).correct;
                      setRecallResult(ok);
                      if (ok) setRecallScore((s) => s + 1);
                      update((s) => withWordResult(s, w.id, ok));
                      if (!ok) logMistake(update, meaningOf(w, lang), recallTyped, w.fr, "vocabulaire", w.id, w.categoryId);
                    }
                  }}
                  autoCapitalize="none"
                  autoCorrect="off"
                  disabled={recallResult !== null}
                  className="mt-4 w-full rounded-2xl border-[3px] border-ink/15 bg-cream/60 px-5 py-4 text-xl font-extrabold outline-none focus:border-sky2 text-center"
                  placeholder={t(lang, "typeFrench")}
                />
                {recallResult !== null && (
                  <div className={`mt-3 rounded-2xl px-4 py-3 font-bold ${recallResult ? "bg-good" : "bg-bad text-bad"}`}>
                    {recallResult ? "🎉 " : "🦊 "}{w.fr} — {w.exampleFr}
                  </div>
                )}
                {recallResult === null ? (
                  <ChunkyButton
                    className="mt-3 w-full"
                    color="#118AB2"
                    disabled={!recallTyped.trim()}
                    onClick={() => {
                      const ok = checkTyped(recallTyped, w.fr).correct;
                      setRecallResult(ok);
                      if (ok) setRecallScore((s) => s + 1);
                      update((s) => withWordResult(s, w.id, ok));
                      if (!ok) logMistake(update, meaningOf(w, lang), recallTyped, w.fr, "vocabulaire", w.id, w.categoryId);
                    }}
                  >
                    {t(lang, "check")}
                  </ChunkyButton>
                ) : (
                  <ChunkyButton
                    className="mt-3 w-full"
                    color="#118AB2"
                    onClick={() => { setRecallTyped(""); setRecallResult(null); setRecallIdx(recallIdx + 1); }}
                  >
                    {t(lang, "continue")} →
                  </ChunkyButton>
                )}
              </div>
            );
          })()
        )
      )}
    </div>
  );
}

/* ---------------- Feynman ---------------- */

function FeynmanMode({ props, onBack }: { props: LabProps; onBack: () => void }) {
  const { lang } = props;
  const [conceptId, setConceptId] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [checked, setChecked] = useState<ReturnType<typeof checkFeynman> | null>(null);
  const [rated, setRated] = useState<number | null>(null);
  const award = useAward(props);
  const concept = feynmanConcepts.find((c) => c.id === conceptId);

  if (!concept) {
    return (
      <div className="pb-10">
        <BackBar title="👨‍🏫 Technique Feynman" onBack={onBack} />
        <p className="font-semibold text-ink/65 mb-4">
          {L(lang, "Khtar concept w cher7ou b kalemat dyalek bhal ila kat3allem sahbek. Ila ma 9dertch, ba9i ma fhemtich b sah!", "Pick a concept and explain it in your own words, like teaching a friend. If you can't, you don't fully get it yet!")}
        </p>
        <div className="grid gap-2.5">
          {feynmanConcepts.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => { setConceptId(c.id); setText(""); setChecked(null); setRated(null); }}
              className="btn-chunky bg-paper rounded-3xl shadow-card p-4 text-left flex items-center gap-3"
            >
              <span className="text-4xl">{c.emoji}</span>
              <span className="font-black text-lg">{c.titleFr}</span>
              <span className="ml-auto text-xl">▶️</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="pb-10">
      <BackBar title={`${concept.emoji} ${concept.titleFr}`} onBack={() => setConceptId(null)} />
      <div className="bg-paper rounded-4xl shadow-card p-5">
        <p className="font-black text-lg">{L(lang, concept.promptDarija, concept.promptEn)}</p>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={5}
          placeholder={L(lang, "Cher7 b Darija, English wla français — kalemat bsat…", "Explain in Darija, English or French — simple words…")}
          className="mt-4 w-full rounded-2xl border-[3px] border-ink/15 bg-cream/60 px-4 py-3 font-semibold outline-none focus:border-sky2"
        />
        {!checked ? (
          <ChunkyButton className="mt-3 w-full" color="#9B5DE5" disabled={text.trim().length < 15} onClick={() => setChecked(checkFeynman(concept, text))}>
            🔍 {L(lang, "9alleb 3la les idées", "Check key ideas")}
          </ChunkyButton>
        ) : (
          <>
            <div className="mt-4 grid gap-2">
              {concept.keyIdeas.map((idea, i) => (
                <div key={i} className={`rounded-2xl px-4 py-2.5 font-bold ${checked.found[i] ? "bg-good" : "bg-bad text-bad"}`}>
                  {checked.found[i] ? "✅" : "❌"} {L(lang, idea.labelDarija, idea.labelEn)}
                </div>
              ))}
            </div>
            <div className="mt-4 bg-bubble rounded-2xl px-4 py-3">
              <p className="font-black">📖 {L(lang, "Explication modèle:", "Model explanation:")}</p>
              <p className="font-semibold mt-1">{L(lang, concept.modelDarija, concept.modelEn)}</p>
            </div>
            <p className="font-black mt-5">{L(lang, "Kifach kan cher7 dyalek?", "How was your explanation?")}</p>
            <div className="grid grid-cols-3 gap-2 mt-2">
              {([[0, "😵", L(lang, "S3ib", "Hard")], [1, "🙂", L(lang, "Mzyan chwiya", "Okay")], [2, "😎", L(lang, "Wadeh!", "Clear!")]] as const).map(([v, e, label]) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setRated(v)}
                  className={`btn-chunky rounded-2xl py-3 font-black ${rated === v ? "bg-ink text-cream" : "bg-cream/70"}`}
                >
                  {e} {label}
                </button>
              ))}
            </div>
            <ChunkyButton
              className="mt-4 w-full"
              color="#9B5DE5"
              disabled={rated === null}
              onClick={() => {
                const xp = 10 + checked.foundCount * 10 + (rated ?? 0) * 5;
                award("lab-feynman", checked.score, xp, { grammaire: { correct: checked.foundCount, answered: checked.total } });
                onBack();
              }}
            >
              ⭐ {L(lang, "Sali w khod XP", "Finish & get XP")}
            </ChunkyButton>
          </>
        )}
      </div>
    </div>
  );
}

/* ---------------- error hunt / noticing ---------------- */

function ErrorHuntMode({ props, onBack }: { props: LabProps; onBack: () => void }) {
  const { lang, update } = props;
  const items = useMemo(() => shuffle(errorHunt).slice(0, 10), []);
  const [idx, setIdx] = useState(0);
  const [tapped, setTapped] = useState<number | null>(null);
  const [wrongTaps, setWrongTaps] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const award = useAward(props);
  const item = items[idx];
  const pct = Math.round((score / items.length) * 100);
  const xp = score * 10 + 10;

  if (done || !item) {
    return (
      <SessionResult
        lang={lang}
        emoji="🔍"
        title={L(lang, "Chasse aux erreurs", "Error Hunt")}
        lines={[`${score}/${items.length} (${pct}%)`]}
        xp={xp}
        celebrate={pct >= 70}
        onDone={() => {
          award("lab-errorhunt", pct, xp, { grammaire: { correct: score, answered: items.length } });
          onBack();
        }}
      />
    );
  }

  const foundError = tapped === item.wrongIndex;

  return (
    <div className="pb-10">
      <div className="flex items-center gap-3 mb-3">
        <button type="button" onClick={onBack} className="text-2xl font-black text-ink/65 min-w-[44px] min-h-[44px]" aria-label="Exit">✕</button>
        <div className="flex-1"><ProgressBar value={idx / items.length} color="#C2185B" /></div>
        <span className="font-black text-ink/65">{idx + 1}/{items.length}</span>
      </div>
      <div className="bg-paper rounded-4xl shadow-card p-5 mt-4 anim-slide-up" key={item.id}>
        <p className="font-black text-lg">
          🔍 {L(lang, "Kayna ghalta wa7da. 9iss lkelma lghalta!", "There is exactly one error. Tap the wrong word!")}
        </p>
        <div className="flex flex-wrap gap-2 mt-5">
          {item.tokens.map((token, i) => (
            <button
              key={i}
              type="button"
              disabled={picked !== null}
              onClick={() => {
                setTapped(i);
                if (i !== item.wrongIndex) setWrongTaps((w) => w + 1);
              }}
              className={`btn-chunky rounded-2xl border-[3px] px-3.5 py-2.5 font-extrabold text-lg ${
                tapped === i && i === item.wrongIndex
                  ? "border-leaf bg-good"
                  : tapped === i
                    ? "border-coral bg-bad anim-shake"
                    : "border-ink/10 bg-cream/60 hover:border-sky2"
              }`}
            >
              {token}
            </button>
          ))}
        </div>
        {tapped !== null && !foundError && (
          <p className="font-bold mt-4 text-bad">🦊 {L(lang, "La, hadi s7i7a. 9alleb mzyan…", "No, that one is correct. Look again…")}</p>
        )}
        {foundError && picked === null && (
          <div className="mt-5">
            <p className="font-black">✅ {L(lang, "L9itiha! Chnou tashi7?", "Found it! What's the correction?")}</p>
            <div className="grid gap-2.5 mt-3">
              {item.options.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    setPicked(opt);
                    const ok = opt === item.correction && wrongTaps === 0;
                    if (opt === item.correction) setScore((s) => s + (wrongTaps === 0 ? 1 : 0.5));
                    if (!ok) {
                      logMistake(update, item.tokens.join(" "), opt, item.correction, "grammaire");
                    }
                  }}
                  className="btn-chunky text-left rounded-2xl border-[3px] border-ink/10 bg-paper hover:border-sky2 px-5 py-3.5 font-extrabold text-lg"
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        )}
        {picked !== null && (
          <div className={`mt-4 rounded-2xl px-4 py-3 font-bold anim-pop ${picked === item.correction ? "bg-good" : "bg-bad text-bad"}`}>
            {picked === item.correction ? "🎉 " : `🦊 ${t(lang, "correctAnswer")}: ${item.correction}. `}
            {L(lang, item.whyDarija, item.whyEn)}
            <div className="mt-1 font-black">
              {item.tokens.map((tok, i) => (i === item.wrongIndex ? item.correction : tok)).join(" ")}
            </div>
          </div>
        )}
      </div>
      {picked !== null && (
        <ChunkyButton
          className="mt-4 w-full"
          color="#C2185B"
          onClick={() => {
            setTapped(null);
            setPicked(null);
            setWrongTaps(0);
            if (idx + 1 >= items.length) setDone(true);
            else setIdx(idx + 1);
          }}
        >
          {t(lang, "continue")} →
        </ChunkyButton>
      )}
    </div>
  );
}

/* ---------------- output diary ---------------- */

function DiaryMode({ props, onBack }: { props: LabProps; onBack: () => void }) {
  const { lang, state, today, update } = props;
  const [prompt, setPrompt] = useState(() => diaryPromptForDay(today));
  const [text, setText] = useState("");
  const [result, setResult] = useState<ReturnType<typeof checkDiary> | null>(null);
  const award = useAward(props);

  return (
    <div className="pb-10">
      <BackBar title={L(lang, "✍️ Journal (Output Diary)", "✍️ Journal (Output Diary)", "✍️ Ton journal")} onBack={onBack} />
      <div className="bg-paper rounded-4xl shadow-card p-5">
        <div className="flex items-start gap-3">
          <span className="text-5xl">{prompt.emoji}</span>
          <div className="flex-1">
            <p className="font-black text-xl">{prompt.fr}</p>
            <p className="font-semibold text-ink/65">{L(lang, prompt.darija, prompt.en)}</p>
          </div>
          <button
            type="button"
            aria-label="Another prompt"
            className="text-2xl"
            onClick={() => { setPrompt(diaryPrompts[Math.floor(Math.random() * diaryPrompts.length)]); setResult(null); }}
          >
            🎲
          </button>
        </div>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={6}
          placeholder={L(lang, "Kteb 3-5 phrases b français… sta3mel parce que, du coup, ensuite, mais", "Write 3–5 sentences in French… use parce que, du coup, ensuite, mais")}
          className="mt-4 w-full rounded-2xl border-[3px] border-ink/15 bg-cream/60 px-4 py-3 font-semibold outline-none focus:border-sky2"
        />
        <p className="font-semibold text-ink/65 text-sm mt-2">
          ⚠️ {L(lang,
            "Hada check dyal structure ghir (phrases, temps, connecteurs) — machi tashi7 dyal professeur. L'aghlat dyal grammaire ma kaytchafouch hna.",
            "This is a structure check only (sentences, tense, connectors) — not a teacher's correction. Grammar mistakes are not checked here.")}
        </p>
        {!result ? (
          <ChunkyButton className="mt-3 w-full" color="#047857" disabled={text.trim().length < 20} onClick={() => setResult(checkDiary(prompt, text))}>
            🔍 {L(lang, "Check structure", "Check structure")}
          </ChunkyButton>
        ) : (
          <>
            <div className="grid grid-cols-4 gap-2 mt-4 text-center">
              {[
                [result.sentences, L(lang, "phrases", "sentences")],
                [result.words, L(lang, "kalemat", "words")],
                [result.connectors.length, "connecteurs"],
                [`${result.score}%`, "structure"],
              ].map(([v, label]) => (
                <div key={String(label)} className="bg-cream/70 rounded-2xl py-3">
                  <div className="font-black text-xl">{v}</div>
                  <div className="font-bold text-ink/65 text-xs break-words px-1">{label}</div>
                </div>
              ))}
            </div>
            {result.connectors.length > 0 && (
              <p className="font-bold mt-3">🔗 {result.connectors.join(" · ")}</p>
            )}
            <div className="mt-3 grid gap-1.5">
              {(lang === "francais" ? ["Bravo pour ton texte ! Regarde : des phrases courtes, des mots comme « parce que », « ensuite », « mais ». Continue demain."] : lang === "darija" ? result.feedbackDarija : result.feedbackEn).map((f, i) => (
                <p key={i} className="font-bold">🦊 {f}</p>
              ))}
            </div>
            <ChunkyButton
              className="mt-4 w-full"
              color="#047857"
              onClick={() => {
                update((s) => withDiaryEntry(s, { day: today, promptId: prompt.id, text: text.trim(), score: result.score }));
                award("lab-diary", result.score, 15 + Math.round(result.score / 5),
                  { ecriture: { correct: Math.round(result.score / 20), answered: 5 } });
                onBack();
              }}
            >
              💾 {L(lang, "Sajjel f journal + XP", "Save to journal + XP")}
            </ChunkyButton>
          </>
        )}
      </div>

      {state.diary.length > 0 && (
        <>
          <h3 className="font-black text-xl mt-6 mb-3">📔 {L(lang, "Journal dyalek", "Your journal", "Ton journal")} ({state.diary.length})</h3>
          <div className="grid gap-2.5">
            {state.diary.slice(0, 10).map((entry) => (
              <div key={entry.id} className="bg-paper rounded-3xl shadow-card p-4">
                <div className="flex items-center gap-2 font-black text-sm text-ink/65">
                  <span>📅 {entry.day}</span>
                  <span className="ml-auto">structure {entry.score}%</span>
                </div>
                <p className="font-semibold mt-1.5 whitespace-pre-wrap">{entry.text}</p>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/* ---------------- weak spots + mistake notebook ---------------- */

function Notebook({ props, onRetest }: { props: LabProps; onRetest: () => void }) {
  const { lang, state, update } = props;
  if (state.mistakes.length === 0) {
    return (
      <div className="bg-paper rounded-4xl shadow-card p-5 text-center">
        <div className="text-6xl">📓</div>
        <p className="font-black text-lg mt-3">
          {L(lang, "Notebook khawi daba. Melli tghlat f ay jeu, lghalta ghadi tsajjel hna bach traje3ha.", "Notebook is empty. When you miss in any game, the mistake is saved here to review.")}
        </p>
      </div>
    );
  }
  return (
    <div>
      <div className="flex gap-2 mb-3">
        <ChunkyButton className="flex-1" color="#C2185B" onClick={onRetest}>
          🎯 {L(lang, "Re-test aghlatek", "Re-test my mistakes")}
        </ChunkyButton>
        <GhostButton onClick={() => update((s) => ({ ...s, mistakes: [] }))}>
          🗑️
        </GhostButton>
      </div>
      <div className="grid gap-2.5">
        {state.mistakes.slice(0, 30).map((m) => (
          <div key={m.id} className="bg-paper rounded-3xl shadow-card p-4">
            <div className="flex items-center gap-2 text-xs font-black text-ink/65 uppercase tracking-wide">
              <span>{m.skill}</span>
              <span className="ml-auto">{new Date(m.at).toLocaleDateString(lang === "darija" ? "fr-FR" : "en-GB")}</span>
            </div>
            <p className="font-black mt-1">{m.prompt}</p>
            <p className="font-semibold text-bad">❌ {m.yourAnswer}</p>
            <p className="font-semibold">✅ {m.correct}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function WeakSpotMode({ props, onBack, startNotebook }: { props: LabProps; onBack: () => void; startNotebook: boolean }) {
  const { lang, state } = props;
  const [tab, setTab] = useState<"trainer" | "notebook">(startNotebook ? "notebook" : "trainer");
  const [playing, setPlaying] = useState(false);
  const weakCats = weakestCategories(state);
  const questions = useMemo(
    () => generateWordQuiz(weakSpotWords(state, 12), 10, lang),
    [], // eslint-disable-line react-hooks/exhaustive-deps
  );

  if (playing) {
    return (
      <LabQuiz
        props={props}
        title={L(lang, "🎯 Weak-Spot Trainer", "🎯 Weak-Spot Trainer")}
        emoji="🎯"
        color="#C2185B"
        questions={questions}
        activityId="lab-weakspot"
        onBack={onBack}
      />
    );
  }

  return (
    <div className="pb-10">
      <BackBar title="🎯 Deliberate Practice" onBack={onBack} />
      <div className="grid grid-cols-2 gap-2 mb-4">
        {(["trainer", "notebook"] as const).map((x) => (
          <button
            key={x}
            type="button"
            onClick={() => setTab(x)}
            className={`btn-chunky rounded-2xl py-3 font-black ${tab === x ? "bg-ink text-cream" : "bg-paper shadow-card"}`}
          >
            {x === "trainer" ? "🎯 Trainer" : `📓 Notebook (${state.mistakes.length})`}
          </button>
        ))}
      </div>
      {tab === "trainer" ? (
        <div className="bg-paper rounded-4xl shadow-card p-5">
          <p className="font-semibold text-ink/65">
            {L(lang,
              "Session mrakkeza 3la kalemat w categories li katghlat fihom aktar — machi dakchi li kat3ref deja.",
              "A session focused on the words and categories you miss most — not what you already know.")}
          </p>
          {weakCats.length > 0 && (
            <div className="mt-4 grid gap-2">
              <p className="font-black">{L(lang, "Categories da3ifa:", "Weakest categories:")}</p>
              {weakCats.map((wc) => (
                <div key={wc.categoryId} className="flex items-center gap-3">
                  <span className="font-extrabold flex-1">{wc.categoryId}</span>
                  <span className="font-bold text-ink/65 text-sm">{wc.answered} {L(lang, "jawb", "answers")}</span>
                  <span className={`font-black ${wc.accuracy < 50 ? "text-bad" : ""}`}>{wc.accuracy}%</span>
                </div>
              ))}
            </div>
          )}
          <ChunkyButton className="mt-5 w-full" color="#C2185B" onClick={() => setPlaying(true)}>
            ▶️ {L(lang, "Bda trainer (10 as2ila)", "Start trainer (10 questions)")}
          </ChunkyButton>
        </div>
      ) : (
        <Notebook props={props} onRetest={() => setPlaying(true)} />
      )}
    </div>
  );
}

/* ---------------- Pareto 80/20 ---------------- */

function ParetoMode({ props, onBack }: { props: LabProps; onBack: () => void }) {
  const { lang, state } = props;
  const [playing, setPlaying] = useState<"quiz" | "flash" | null>(null);
  const [flashIdx, setFlashIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [selected, setSelected] = useState<Word | null>(null);
  const { resolved } = useMemo(() => resolveParetoWords(), []);
  const verbs = useMemo(() => resolveParetoVerbs().resolved, []);
  const mastered = resolved.filter((w) => isMastered(state, w.id)).length;
  const questions = useMemo(() => generateWordQuiz(resolved, 10, lang), []); // eslint-disable-line react-hooks/exhaustive-deps
  const flashWords = useMemo(
    () => shuffle(resolved.filter((w) => !isMastered(state, w.id))).slice(0, 15),
    [], // eslint-disable-line react-hooks/exhaustive-deps
  );

  if (playing === "quiz") {
    return (
      <LabQuiz
        props={props}
        title="🏆 Pareto Top 100"
        emoji="🏆"
        color="#9A7200"
        questions={questions}
        activityId="lab-pareto"
        onBack={onBack}
      />
    );
  }

  if (playing === "flash" && flashWords.length > 0) {
    const w = flashWords[flashIdx % flashWords.length];
    return (
      <div className="pb-10">
        <BackBar title="🏆 Pareto flashcards" onBack={() => setPlaying(null)} />
        <button
          type="button"
          onClick={() => setFlipped(!flipped)}
          className="btn-chunky w-full bg-paper rounded-4xl shadow-card p-8 text-center min-h-56"
        >
          <div className="font-black text-4xl">{w.fr}</div>
          {flipped ? (
            <>
              <div className="font-bold text-xl mt-3">{meaningOf(w, lang)}</div>
              <div className="font-semibold text-ink/70 mt-2">{w.exampleFr}</div>
            </>
          ) : (
            <div className="font-bold text-ink/65 mt-4">👆 {L(lang, "9iss bach tchouf lma3na", "Tap to see the meaning")}</div>
          )}
        </button>
        <div className="grid grid-cols-2 gap-3 mt-4">
          <GhostButton onClick={() => { setFlipped(false); setFlashIdx(flashIdx + 1); }}>
            ↺ {L(lang, "Ba9i s3iba", "Still hard")}
          </GhostButton>
          <ChunkyButton
            color="#178A4C"
            onClick={() => {
              props.update((s) => withWordResult(s, w.id, true));
              setFlipped(false);
              setFlashIdx(flashIdx + 1);
            }}
          >
            ✅ {L(lang, "3reft-ha!", "I know it!")}
          </ChunkyButton>
        </div>
        <p className="text-center font-bold text-ink/65 mt-3">{(flashIdx % flashWords.length) + 1}/{flashWords.length}</p>
      </div>
    );
  }

  return (
    <div className="pb-10">
      <BackBar title="🏆 Pareto 80/20" onBack={onBack} />
      <div className="bg-paper rounded-4xl shadow-card p-5">
        <p className="font-black text-xl">
          {L(lang, `Top 100 kalemat: ${mastered}/100 maîtrisées`, `Top 100 words: ${mastered}/100 mastered`)}
        </p>
        <div className="mt-2"><ProgressBar value={mastered / 100} color="#9A7200" /></div>
        <p className="font-semibold text-ink/65 mt-3">
          {L(lang,
            "Had 100 kelma w 20 verbe kaybanou f aghlab lmohadatat lyawmiya. Maîtrise = box 3+ f SRS.",
            "These 100 words and 20 verbs appear in most everyday conversations. Mastered = SRS box 3+.")}
        </p>
        <div className="grid grid-cols-2 gap-3 mt-4">
          <ChunkyButton color="#C75B12" onClick={() => setPlaying("quiz")}>
            🎮 {L(lang, "Quiz Top 100", "Top 100 quiz")}
          </ChunkyButton>
          <ChunkyButton color="#118AB2" onClick={() => setPlaying("flash")}>
            🃏 Flashcards
          </ChunkyButton>
        </div>
        {selected && (
          <div className="mt-4 bg-bubble rounded-2xl px-4 py-3 anim-pop">
            <span className="font-black text-lg">{selected.fr}</span>
            <span className="font-semibold"> — {meaningOf(selected, lang)} · {selected.exampleFr}</span>
          </div>
        )}
        <div className="flex flex-wrap gap-1.5 mt-4">
          {resolved.map((w) => {
            const done = isMastered(state, w.id);
            const seen = (state.words[w.id]?.seen ?? 0) > 0;
            return (
              <button
                key={w.id}
                type="button"
                onClick={() => setSelected(w)}
                className={`rounded-full px-2.5 py-1 font-extrabold text-xs ${done ? "bg-good" : seen ? "bg-sun/30" : "bg-cream/70 text-ink/70"}`}
              >
                {done ? "✓ " : ""}{w.fr}
              </button>
            );
          })}
        </div>
      </div>
      <h3 className="font-black text-xl mt-6 mb-3">🔤 Top 20 {L(lang, "af3al", "verbs", "verbes")}</h3>
      <div className="grid gap-2">
        {verbs.map((verb) => {
          const entry = verbConjugations.find((v) => v.verb === verb)!;
          return (
            <div key={verb} className="bg-paper rounded-2xl shadow-card px-4 py-3 flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="font-black text-lg">{verb}</span>
              <span className="font-semibold text-ink/65 text-sm break-words">{L(lang, entry.darija, entry.english, definitionsFr[verb] ?? entry.english)}</span>
              <span className="ml-auto font-bold text-sm">je {entry.forms.present[0]} · nous {entry.forms.present[3]}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------------- i+1 story recommender ---------------- */

function StoriesI1Mode({ props, onBack }: { props: LabProps; onBack: () => void }) {
  const { lang, state } = props;
  const fits = useMemo(() => recommendStories(state), [state]);
  const [openId, setOpenId] = useState<string | null>(null);
  const badge = (label: string) =>
    label === "parfait"
      ? { text: "🎯 Parfait i+1", cls: "bg-good" }
      : label === "facile"
        ? { text: L(lang, "😌 Facile", "😌 Easy"), cls: "bg-sun/30" }
        : { text: L(lang, "🧗 Difficile daba", "🧗 Hard for now"), cls: "bg-bad" };

  return (
    <div className="pb-10">
      <BackBar title="📈 Histoires i+1 (Krashen)" onBack={onBack} />
      <p className="font-semibold text-ink/65 mb-4">
        {L(lang,
          "Kan9addrou % dyal kalemat kat3ref f kol histoire mn glossaire + taqaddom dyalek (approximation, machi mesure exacte). Parfait i+1 = tfhem presque kolchi w chwiya jdid.",
          "We estimate % of known words per story from its glossary + your progress (an approximation, not an exact measure). Perfect i+1 = you understand almost everything with a little new.")}
      </p>
      <div className="grid gap-2.5">
        {fits.map((fit) => {
          const b = badge(fit.label);
          const open = openId === fit.story.id;
          return (
            <div key={fit.story.id} className="bg-paper rounded-3xl shadow-card p-4">
              <div className="flex items-center gap-3">
                <span className="text-4xl">{fit.story.emoji}</span>
                <div className="flex-1">
                  <div className="font-black">{fit.story.titleFr}</div>
                  <div className="font-semibold text-ink/70 text-sm">
                    {L(lang, fit.story.titleDarija, fit.story.titleEn, "Histoire")} · {fit.story.titleFr} · ~{fit.knownPct}% {L(lang, "m3roufa", "known")}
                  </div>
                </div>
                <span className={`rounded-full px-2.5 py-1 font-black text-xs ${b.cls}`}>{b.text}</span>
              </div>
              <div className="mt-2.5"><ProgressBar value={fit.knownPct / 100} color={fit.story.color} height={10} /></div>
              {open && fit.unknownGlossary.length > 0 && (
                <div className="mt-3 bg-bubble rounded-2xl px-4 py-3 anim-pop">
                  <p className="font-black text-sm">📚 {L(lang, "T3allem hadou 9bel ma t9ra:", "Pre-teach these before reading:")}</p>
                  <div className="mt-1.5 grid gap-1">
                    {fit.unknownGlossary.map((g) => (
                      <p key={g.word} className="font-semibold text-sm">
                        <span className="font-black">{g.word}</span> — {L(lang, g.darija, g.english, storyGlossaryFr[g.word] ?? g.english)}
                      </p>
                    ))}
                  </div>
                </div>
              )}
              <div className="grid grid-cols-2 gap-2 mt-3">
                <GhostButton onClick={() => setOpenId(open ? null : fit.story.id)}>
                  📚 {L(lang, `Kalemat jdida (${fit.unknownGlossary.length})`, `New words (${fit.unknownGlossary.length})`)}
                </GhostButton>
                <ChunkyButton color={fit.story.color} onClick={() => props.onOpenStory(fit.story.id)}>
                  📖 {L(lang, "9ra lhistoire", "Read story")}
                </ChunkyButton>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------------- focus session + study plan ---------------- */

function FocusMode({ props, onBack }: { props: LabProps; onBack: () => void }) {
  const { lang, state, today, update } = props;
  const [totalMin, setTotalMin] = useState(15);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const award = useAward(props);
  const totalSec = totalMin * 60;
  const elapsed = secondsLeft === null ? 0 : totalSec - secondsLeft;
  const blockIdx = Math.min(2, Math.floor((elapsed / totalSec) * 3));
  const blocks = [
    { emoji: "↺", darija: "Révision SRS", en: "SRS review" },
    { emoji: "🆕", darija: "Kalemat jdida", en: "New words" },
    { emoji: "💬", darija: "Mohadata / Grammaire", en: "Conversation / Grammar" },
  ];

  useEffect(() => {
    if (!running || secondsLeft === null) return;
    if (secondsLeft <= 0) {
      setRunning(false);
      setDone(true);
      return;
    }
    const id = setTimeout(() => setSecondsLeft((s) => (s === null ? s : s - 1)), 1000);
    return () => clearTimeout(id);
  }, [running, secondsLeft]);

  if (done) {
    return (
      <SessionResult
        lang={lang}
        emoji="🍅"
        title={L(lang, "Focus session salat!", "Focus session complete!")}
        lines={[`${totalMin} min · ${L(lang, "sessions kamlin", "total sessions")}: ${state.focusSessions + 1}`]}
        xp={totalMin * 2}
        celebrate
        onDone={() => {
          update((s) => withFocusDone(s));
          award("lab-focus", 100, totalMin * 2);
          onBack();
        }}
      />
    );
  }

  const mm = Math.floor((secondsLeft ?? totalSec) / 60);
  const ss = (secondsLeft ?? totalSec) % 60;

  return (
    <div className="pb-10">
      <BackBar title="🍅 Focus Session" onBack={onBack} />
      <div className="bg-paper rounded-4xl shadow-card p-5 text-center">
        <div className="grid grid-cols-2 gap-3">
          {[15, 25].map((min) => (
            <button
              key={min}
              type="button"
              disabled={secondsLeft !== null}
              onClick={() => setTotalMin(min)}
              className={`btn-chunky rounded-2xl py-3.5 font-black text-lg disabled:opacity-50 ${totalMin === min ? "bg-ink text-cream" : "bg-cream/70"}`}
            >
              {min} min
            </button>
          ))}
        </div>
        <div className="font-black text-7xl mt-6 tabular-nums">
          {String(mm).padStart(2, "0")}:{String(ss).padStart(2, "0")}
        </div>
        <div className="mt-4"><ProgressBar value={elapsed / totalSec} color="#C2185B" height={16} /></div>
        <div className="grid grid-cols-3 gap-2 mt-4">
          {blocks.map((b, i) => (
            <div
              key={i}
              className={`rounded-2xl px-2 py-3 font-extrabold text-sm ${secondsLeft !== null && i === blockIdx ? "bg-good border-2 border-leaf" : "bg-cream/60 text-ink/70"}`}
            >
              <div className="text-2xl">{b.emoji}</div>
              {L(lang, b.darija, b.en)}
              <div className="text-xs">{Math.round(totalMin / 3)} min</div>
            </div>
          ))}
        </div>
        <p className="font-semibold text-ink/65 text-sm mt-4">
          ⚠️ {L(lang, "Timer kaykhdem ghir w écran cha3el — khalli Frenchy maftou7a.", "The timer only runs with the screen on — keep Frenchy open.")}
        </p>
        <div className="grid grid-cols-2 gap-3 mt-4">
          {secondsLeft === null ? (
            <ChunkyButton className="col-span-2" color="#C2185B" onClick={() => { setSecondsLeft(totalSec); setRunning(true); }}>
              ▶️ {L(lang, "Bda focus", "Start focus")}
            </ChunkyButton>
          ) : (
            <>
              <GhostButton onClick={() => setRunning(!running)}>
                {running ? `⏸️ ${L(lang, "Wa9ef", "Pause")}` : `▶️ ${L(lang, "Kammel", "Resume")}`}
              </GhostButton>
              <GhostButton onClick={() => { setSecondsLeft(null); setRunning(false); }}>
                ↺ Reset
              </GhostButton>
            </>
          )}
        </div>
        <p className="font-bold text-ink/65 mt-3">
          {L(lang, `Sessions focus kamlin: ${state.focusSessions}`, `Completed focus sessions: ${state.focusSessions}`)} · {today}
        </p>
      </div>
    </div>
  );
}

function PlanMode({ props, onBack }: { props: LabProps; onBack: () => void }) {
  const { lang, state, today, update } = props;
  const [minutes, setMinutes] = useState(state.studyPlan?.minutes ?? 15);
  const [goal, setGoal] = useState<StudyGoal>((state.studyPlan?.goal as StudyGoal) ?? "conversation");
  const [saved, setSaved] = useState(false);
  const plan = generateStudyPlan(minutes, goal);
  const goals: { id: StudyGoal; emoji: string; darija: string; en: string }[] = [
    { id: "delf", emoji: "🎓", darija: "DELF A1", en: "DELF A1" },
    { id: "travail", emoji: "💼", darija: "Khedma", en: "Work" },
    { id: "conversation", emoji: "💬", darija: "Mohadata", en: "Conversation" },
  ];

  return (
    <div className="pb-10">
      <BackBar title={L(lang, "🗓️ Plan dyal simana", "🗓️ Weekly plan", "🗓️ Plan de la semaine")} onBack={onBack} />
      <div className="bg-paper rounded-4xl shadow-card p-5">
        <p className="font-black">{L(lang, "Chhal dyal wa9t 3ndek kol nhar?", "How much time do you have per day?")}</p>
        <div className="grid grid-cols-4 gap-2 mt-2">
          {[10, 15, 30, 45].map((min) => (
            <button
              key={min}
              type="button"
              onClick={() => { setMinutes(min); setSaved(false); }}
              className={`btn-chunky rounded-2xl py-3 font-black ${minutes === min ? "bg-ink text-cream" : "bg-cream/70"}`}
            >
              {min} min
            </button>
          ))}
        </div>
        <p className="font-black mt-5">{L(lang, "Chnou hadaf dyalek?", "What's your goal?")}</p>
        <div className="grid grid-cols-3 gap-2 mt-2">
          {goals.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => { setGoal(g.id); setSaved(false); }}
              className={`btn-chunky rounded-2xl py-3 font-black ${goal === g.id ? "bg-ink text-cream" : "bg-cream/70"}`}
            >
              {g.emoji} {L(lang, g.darija, g.en)}
            </button>
          ))}
        </div>
        <ChunkyButton
          className="mt-5 w-full"
          color="#178A4C"
          onClick={() => { update((s) => withStudyPlan(s, minutes, goal, today)); setSaved(true); }}
        >
          {saved ? "✓ " + L(lang, "Plan tsajjel!", "Plan saved!") : "💾 " + L(lang, "Sajjel plan", "Save plan")}
        </ChunkyButton>
      </div>
      <div className="grid gap-2.5 mt-4">
        {plan.map((day) => (
          <div key={day.dayEn} className="bg-paper rounded-3xl shadow-card p-4">
            <p className="font-black">{L(lang, day.dayDarija, day.dayEn)} · {minutes} min</p>
            <div className="mt-1.5 grid gap-1">
              {day.tasks.map((task, i) => (
                <p key={i} className="font-semibold text-ink/75">
                  {i + 1}. {L(lang, task.darija, task.en)} <span className="text-ink/65">({task.minutes} min)</span>
                </p>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------- lab hub ---------------- */

export function MethodsLab(props: LabProps & { initialMode?: LabModeId }) {
  const { lang, state, onExit } = props;
  const [mode, setMode] = useState<LabModeId | null>(props.initialMode ?? null);
  const [sessionKey, setSessionKey] = useState(0);
  const due = dueCount(state);
  const back = () => { setMode(null); setSessionKey((k) => k + 1); window.scrollTo({ top: 0 }); };
  const start = (m: LabModeId) => { setMode(m); setSessionKey((k) => k + 1); window.scrollTo({ top: 0 }); };

  const interleavingQuestions = useMemo(
    () => (mode === "interleaving" ? generateInterleaving(12, lang) : []),
    [mode, sessionKey], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const calibrationQuestions = useMemo(
    () => (mode === "calibration" ? generateInterleaving(10, lang) : []),
    [mode, sessionKey], // eslint-disable-line react-hooks/exhaustive-deps
  );

  if (mode === "srs") return <SrsMode key={sessionKey} props={props} onBack={back} />;
  if (mode === "interleaving") {
    return (
      <LabQuiz key={sessionKey} props={props} title="🔀 Interleaving Mix" emoji="🔀" color="#118AB2"
        questions={interleavingQuestions} activityId="lab-interleaving" onBack={back} />
    );
  }
  if (mode === "calibration") {
    return (
      <LabQuiz key={sessionKey} props={props} title={L(lang, "🪞 Calibration", "🪞 Calibration", "🪞 Sûr ou pas sûr ?")} emoji="🪞" color="#9B5DE5"
        questions={calibrationQuestions} activityId="lab-calibration" calibration onBack={back} />
    );
  }
  if (mode === "sprint") return <SprintMode key={sessionKey} props={props} onBack={back} />;
  if (mode === "mnemonic") return <MnemonicMode key={sessionKey} props={props} onBack={back} />;
  if (mode === "feynman") return <FeynmanMode key={sessionKey} props={props} onBack={back} />;
  if (mode === "errorhunt") return <ErrorHuntMode key={sessionKey} props={props} onBack={back} />;
  if (mode === "diary") return <DiaryMode key={sessionKey} props={props} onBack={back} />;
  if (mode === "weakspot") return <WeakSpotMode key={sessionKey} props={props} onBack={back} startNotebook={false} />;
  if (mode === "notebook") return <WeakSpotMode key={sessionKey} props={props} onBack={back} startNotebook />;
  if (mode === "pareto") return <ParetoMode key={sessionKey} props={props} onBack={back} />;
  if (mode === "stories-i1") return <StoriesI1Mode key={sessionKey} props={props} onBack={back} />;
  if (mode === "focus") return <FocusMode key={sessionKey} props={props} onBack={back} />;
  if (mode === "plan") return <PlanMode key={sessionKey} props={props} onBack={back} />;

  return (
    <div className="pb-10">
      <div className="flex items-center gap-3 mb-2">
        <button type="button" onClick={onExit} className="text-2xl font-black text-ink/65 min-w-[44px] min-h-[44px] shrink-0" aria-label="Back">←</button>
        <h2 className="text-3xl font-black">🧪 Labo des méthodes</h2>
      </div>
      <p className="font-bold text-ink/70 mb-4" dir="rtl" lang="ar">مختبر الطرق — نظريات التعلم ولّات ألعاب</p>
      <Mascot
        lang={lang}
        line={L(lang,
          "Hna les théories dyal ta3allom wllaw jeux. Khtar théorie, fhem lfikra, w bda tsta3melha daba!",
          "Here learning theories become games. Pick a theory, get the idea, and use it right away!",
          "Ici, les idées pour mieux apprendre deviennent des jeux. Choisis une idée, comprends-la, et utilise-la tout de suite !")}
      />

      <button
        type="button"
        onClick={() => start("srs")}
        className="btn-chunky w-full mt-5 rounded-3xl p-4 text-left text-white"
        style={{ backgroundColor: "#7C5CBF" }}
      >
        <div className="text-3xl">📅</div>
        <div className="font-black text-lg leading-tight mt-1">
          {due > 0
            ? L(lang, `${due} kalemat due l révision!`, `${due} words due for review!`, `${due} mots à réviser !`)
             : L(lang, "SRS: walo due daba 😌", "SRS: nothing due right now 😌", "Révision : rien à réviser maintenant 😌")}
        </div>
        <div className="font-bold text-white/85 text-sm">
          {L(lang, "Répétition espacée b dates ha9i9iya", "Spaced repetition with real due dates", "Réviser au bon moment, avec de vraies dates")}
        </div>
      </button>

      <div className="grid grid-cols-4 gap-1.5 sm:gap-2 mt-3">
        {([
          ["notebook", "📓", L(lang, "Aghlat", "Mistakes", "Erreurs")],
          ["focus", "🍅", "Focus"],
          ["plan", "🗓️", "Plan"],
          ["pareto", "🏆", "Top 100"],
        ] as [LabModeId, string, string][]).map(([m, emoji, label]) => (
          <button
            key={m}
            type="button"
            onClick={() => start(m)}
            className="btn-chunky bg-paper rounded-3xl shadow-card py-3 flex flex-col items-center gap-1 font-extrabold text-xs"
          >
            <span className="text-3xl">{emoji}</span>
            {label}
            {m === "notebook" && state.mistakes.length > 0 && (
              <span className="bg-bad rounded-full px-2 font-black">{state.mistakes.length}</span>
            )}
          </button>
        ))}
      </div>

      <h3 className="font-black text-2xl mt-7 mb-3">
        🧠 {L(lang, "Les théories (16) — fhem w l3eb", "The theories (16) — understand & play", "Les idées (16) — comprends et joue")}
      </h3>
      <div className="grid gap-3">
        {theories.map((theory) => {
          const activity = state.activities[`lab-${theory.mode}`] ?? state.activities[theory.mode];
          return (
            <div key={theory.id} className="bg-paper rounded-4xl shadow-card p-4 sm:p-5">
              <div className="flex items-start gap-3">
                <span className="text-5xl">{theory.emoji}</span>
                <div className="flex-1 min-w-0">
                  <h4 className="font-black text-lg leading-tight break-words">{theory.nameFr}</h4>
                  {activity?.done && (
                    <span className="inline-block mt-1"><Stars n={starsForScore(activity.best)} size="text-sm" /></span>
                  )}
                </div>
              </div>
              <p className="font-semibold mt-3">{L(lang, theory.ideaDarija, theory.ideaEn, theoryFr[theory.id]?.idea)}</p>
              <p className="font-semibold text-ink/65 mt-2">
                <span className="font-black text-ink">👉 {L(lang, "Kifach katsta3melha hna:", "How you use it here:", "Comment tu l'utilises ici :")}</span>{" "}
                {L(lang, theory.howDarija, theory.howEn, theoryFr[theory.id]?.how)}
              </p>
              <ChunkyButton className="mt-4 w-full" color="#178A4C" onClick={() => start(theory.mode)}>
                ▶️ {L(lang, "Bda", "Start", "Commencer")}
              </ChunkyButton>
            </div>
          );
        })}
      </div>
      <p className="font-semibold text-ink/65 text-sm mt-6 text-center">
        {L(lang,
          "Had les théories mn recherche dyal ta3allom — outils bach tjarreb, machi wa3d b s7r. Lmohem howa l'isti9rar kol nhar chwiya.",
          "These theories come from learning research — tools to try, not magic promises. What matters most is a little every day.")}
      </p>
    </div>
  );
}
