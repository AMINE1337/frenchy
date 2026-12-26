"use client";

/**
 * Shadowing, one simple screen (redesigned 2026-12-25 — the old
 * three-stage form was rejected as bad UI/UX):
 *
 *   big phrase
 *   ▶ سمع وعاود   ONE huge button: hear what you should say and
 *                 repeat it together (real recording via the proxy
 *                 where an exact one exists; where none exists,
 *                 honest note + slow read-along chunks with
 *                 respelling lighting up — NEVER a robot voice)
 *   ● سجل صوتك بوحدك  record alone, listen back, compare
 *   السطر اللي جاي
 *
 * No typing, no forms, no clutter. Loop toggle repeats the model
 * with a pause so he can shadow it again and again.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import type { HelpLang } from "../lib/types";
import type { ProgressState } from "../lib/storage";
import { pick as L } from "../lib/i18n";
import { haptic } from "../lib/soul";
import {
  branchesFor, chapterAt, chaptersOf, checklistFor, chunkStepMs, recordingForLine, respellingChunks,
  scriptForTopic, scriptsFor, shadowStats, youLines,
  type ShadowArea, type ShadowLevel, type ShadowLine, type ShadowScript,
} from "../lib/shadowing";
import { proxyUrlFor } from "../lib/audio-proxy";
import { withSkillResult } from "../lib/street-pedagogy";
import { Btn, Heading, Meta, Pill, Stars } from "./ui";
import { Celebration, CharacterFace } from "./StreetWorld";
import { CompanionReaction } from "./Soul";
import { Attribution } from "./StreetListening";
import { VoiceRecorder } from "./VoiceRecorder";
import { paceVerdict, speakingScore } from "../lib/speaking-only";

type Update = (fn: (s: ProgressState) => ProgressState) => void;

export function StreetShadowing({ lang, state, update, onExit, initialTopic }: {
  lang: HelpLang; state: ProgressState; update: Update; onExit: () => void;
  /** Home «مهم دابا» / deep link: open this exact script immediately. */
  initialTopic?: string;
}) {
  const stats = useMemo(() => shadowStats(), []);
  const initialScript = useMemo(
    () => (initialTopic ? scriptForTopic(initialTopic) : null), [initialTopic]);
  const [area, setArea] = useState<ShadowArea>(initialScript?.area ?? "entretien");
  const [level, setLevel] = useState<ShadowLevel>(
    initialScript?.level
      ?? (state.profile?.level === "A1" || state.profile?.level === "A2" || state.profile?.level === "B1" ? state.profile.level : "B1"),
  );
  const [script, setScript] = useState<ShadowScript | null>(initialScript);
  const [idx, setIdx] = useState(0);
  const [scores, setScores] = useState<number[]>([]);
  const [done, setDone] = useState(false);
  const [revealedBranches, setRevealedBranches] = useState<Set<number>>(new Set());

  const open = (s: ShadowScript) => {
    setScript(s); setIdx(0); setScores([]); setDone(false);
    setRevealedBranches(new Set());
  };

  if (!script) {
    const list = scriptsFor(area, level);
    return (
      <div className="pb-10">
        <Btn variant="link" onClick={onExit}>← {L(lang, "فرنسية الشارع والعبارات", "Street French", "Français de rue")}</Btn>
        <Heading title={L(lang, "عاود مع الصوت", "Shadowing", "Répète avec la voix")} />
        <p dir="auto" className="mt-1 text-lg font-semibold text-muted break-words">
          {L(lang, "سمع، عاود معاه، سجل صوتك، قارن. صافي",
            "Hear it, repeat with it, record yourself, compare. That's it.",
            "Écoute, répète avec la voix, enregistre-toi, compare.")}
        </p>
        <div className="flex flex-wrap gap-2 mt-4">
          {(["entretien", "work"] as ShadowArea[]).map((a) => (
            <Btn key={a} variant={area === a ? "primary" : "secondary"} onClick={() => setArea(a)}>
              {a === "entretien"
                ? L(lang, "مقابلة الخدمة", "Job interview", "Entretien")
                : L(lang, "في الخدمة", "At work", "Au travail")}
            </Btn>
          ))}
          {(["A1", "A2", "B1"] as ShadowLevel[]).map((lv) => (
            <Btn key={lv} variant={level === lv ? "primary" : "secondary"} onClick={() => setLevel(lv)}>{lv}</Btn>
          ))}
        </div>
        <div className="grid gap-2.5 mt-4">
          {list.map((s) => (
            <button key={s.id} type="button" onClick={() => open(s)}
              className="text-start rounded-2xl border border-line bg-surface px-4 py-3.5 pressable hover:border-muted min-h-[56px]">
              <span dir="auto" className="block text-lg font-bold break-words">
                {L(lang, s.titleDarija, s.titleEn, s.titleEn)}
              </span>
              <span className="mt-1.5 flex flex-wrap gap-1.5"><Pill>{s.level}</Pill>
                {chaptersOf(s).length > 0 && (
                  <Pill>{chaptersOf(s).length} {L(lang, "فصول", "chapters", "chapitres")}</Pill>
                )}
                <Pill>{youLines(s).length} {L(lang, "سطر ديالك", "your lines", "tes lignes")}</Pill></span>
            </button>
          ))}
        </div>
        <Meta className="mt-3">
          {stats.scripts} {L(lang, "محادثة", "conversations", "conversations")} · {stats.youLines}{" "}
          {L(lang, "سطر كتعاودو بصوتك", "lines you shadow", "lignes à répéter")}
        </Meta>
      </div>
    );
  }

  const lines = youLines(script);
  const line = lines[idx];
  const other = script.lines[script.lines.indexOf(line) - 1];

  const finish = (finalScores: number[]) => {
    const pct = finalScores.length
      ? Math.round(finalScores.reduce((a, b) => a + b, 0) / finalScores.length)
      : 80;
    update((s) => withSkillResult(s, "shadowing", pct, 30));
    setDone(true);
  };
  const nextLine = (score: number) => {
    const finalScores = [...scores, score];
    setScores(finalScores);
    if (idx + 1 >= lines.length) finish(finalScores);
    else setIdx(idx + 1);
  };

  if (done) {
    const pct = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 80;
    return (
      <div className="pb-10 anim-pop">
        <CompanionReaction lang={lang} event={pct >= 70 ? "finish" : "wrong"} seed={pct} />
        <div className="flex items-center gap-3 mt-3">
          <Stars n={pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 40 ? 1 : 0} />
          <span className="font-semibold text-lg">{pct}%</span>
          <Celebration xp={30} />
        </div>
        <p dir="auto" className="mt-2 text-lg font-semibold text-muted break-words">
          {L(lang, "عاود نفس المحادثة غدا، وغادي تحس بالفرق في السرعة",
            "Redo the same conversation tomorrow — you will feel the speed difference.",
            "Refais la même conversation demain.")}
        </p>
        {branchesFor(script).length > 0 && (
          <div className="mt-5 grid gap-2">
            <p dir="auto" className="font-bold break-words">
              {L(lang, "أسئلة أصعب: جاوب بصوتك قبل ما تبين الجواب",
                "Harder follow-ups: answer aloud before revealing.",
                "Questions plus dures : réponds avant de révéler.")}
            </p>
            {branchesFor(script).map((b, i) => (
              <div key={i} className="rounded-2xl bg-surface2 px-4 py-3">
                <p className="text-lg font-semibold break-words">« {b.questionFr} »</p>
                {revealedBranches.has(i) ? (
                  <>
                    <p className="mt-1 text-lg font-bold break-words">« {b.answerFr} »</p>
                    <p dir="auto" className="mt-1 font-semibold text-muted break-words">
                      {L(lang, b.noteDarija, b.noteEn, b.noteEn)}
                    </p>
                  </>
                ) : (
                  <Btn variant="secondary" className="mt-2" onClick={() => {
                    const next = new Set(revealedBranches); next.add(i); setRevealedBranches(next);
                  }}>
                    {L(lang, "جاوبت، بين الجواب", "I answered — reveal", "J'ai répondu, révéler")}
                  </Btn>
                )}
              </div>
            ))}
          </div>
        )}
        <div className="flex flex-wrap gap-2 mt-5">
          <Btn variant="primary" className="min-h-[56px] text-lg" onClick={() => open(script)}>
            {L(lang, "عاودها مرة أخرى", "Do it again", "Encore une fois")}
          </Btn>
          <Btn variant="secondary" className="min-h-[56px]" onClick={() => { setScript(null); setDone(false); }}>
            {L(lang, "محادثة أخرى", "Another conversation", "Une autre conversation")}
          </Btn>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-10">
      <div className="flex items-center justify-between gap-2">
        <Btn variant="link" onClick={() => setScript(null)}>
          ← {L(lang, "المحادثات", "Conversations", "Conversations")}
        </Btn>
        <span className="font-semibold text-muted">{idx + 1}/{lines.length}</span>
      </div>

      {/* progress dots */}
      <div className="mt-1 flex flex-wrap items-center gap-1.5" aria-hidden>
        {lines.map((_, i) => (
          <span key={i} className={
            "rounded-full transition-all " + (i === idx
              ? "h-3 w-3 bg-accent anim-node-pulse"
              : i < idx ? "h-2 w-2 bg-leaf" : "h-2 w-2 bg-surface2 border border-line")
          } />
        ))}
      </div>

      {checklistFor(script) && idx === 0 && (
        <details className="mt-3 rounded-2xl border border-line bg-surface px-4 py-3">
          <summary dir="auto" className="flex min-h-[44px] cursor-pointer items-center font-bold break-words">
            {L(lang, "لائحة نهار المقابلة", "Day-of checklist", "Checklist du jour J")}
          </summary>
          <ul dir="auto" className="mt-2 grid gap-1.5 font-semibold break-words">
            {(lang === "darija" ? checklistFor(script)!.itemsDarija : checklistFor(script)!.itemsEn)
              .map((item, i) => <li key={i}>☐ {item}</li>)}
          </ul>
        </details>
      )}

      {chapterAt(script, idx) && (
        <div dir="auto" className="mt-4 rounded-2xl border border-line bg-surface px-4 py-3 text-center">
          <p className="text-sm font-bold text-muted">
            {L(lang, "الفصل", "Chapter", "Chapitre")}{" "}
            {chapterAt(script, idx)!.chapterIndex + 1}/{chaptersOf(script).length}
            {" · "}
            {chapterAt(script, idx)!.indexInChapter + 1}/{chapterAt(script, idx)!.chapter.lineCount}
          </p>
          <p className="mt-0.5 text-xl font-bold break-words">
            {L(lang, chapterAt(script, idx)!.chapter.titleDarija,
              chapterAt(script, idx)!.chapter.titleEn, chapterAt(script, idx)!.chapter.titleEn)}
          </p>
        </div>
      )}

      <ShadowLine key={`${script.id}-${idx}`} lang={lang} script={script} line={line}
        otherFr={other?.fr} otherName={other?.nameFr}
        isLast={idx + 1 >= lines.length} onNext={nextLine} />
    </div>
  );
}

/** One line, one screen: hear + repeat, record alone, compare, next. */
function ShadowLine({ lang, script, line, otherFr, otherName, isLast, onNext }: {
  lang: HelpLang; script: ShadowScript; line: ShadowLine;
  otherFr?: string; otherName?: string; isLast: boolean;
  onNext: (score: number) => void;
}) {
  const recording = useMemo(() => recordingForLine(line), [line]);
  const chunks = useMemo(() => respellingChunks(line.fr), [line]);
  const [playing, setPlaying] = useState(false);
  const [loop, setLoop] = useState(false);
  const [plays, setPlays] = useState(0);
  const [litChunk, setLitChunk] = useState(-1);
  const [recSeconds, setRecSeconds] = useState(0);
  const [selfClose, setSelfClose] = useState<boolean | null>(null);
  const [audioError, setAudioError] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const loopRef = useRef(loop);
  loopRef.current = loop;

  const stopTimers = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = null;
  };
  useEffect(() => () => { stopTimers(); audioRef.current?.pause(); }, []);

  /** Read-along: chunks light up slowly, he reads aloud with them. */
  const readAlong = (from = 0) => {
    stopTimers();
    setPlaying(true);
    setLitChunk(from);
    timerRef.current = setTimeout(() => {
      if (from + 1 < chunks.length) readAlong(from + 1);
      else if (loopRef.current) {
        setLitChunk(-1);
        timerRef.current = setTimeout(() => readAlong(0), 900);
      } else {
        setPlaying(false);
        setLitChunk(-1);
      }
    }, chunkStepMs(chunks[from].chunk));
  };

  const hearAndRepeat = async () => {
    haptic(10);
    if (playing) {
      stopTimers();
      audioRef.current?.pause();
      setPlaying(false);
      setLitChunk(-1);
      return;
    }
    setPlays((p) => p + 1);
    if (!recording) { readAlong(0); return; }
    const el = audioRef.current;
    const src = proxyUrlFor(recording);
    if (!el || !src) { setAudioError(true); return; }
    if (el.getAttribute("src") !== src) el.src = src;
    el.currentTime = 0;
    try {
      await el.play();
      setPlaying(true);
      setAudioError(false);
    } catch {
      setAudioError(true);
    }
  };

  const onAudioEnded = () => {
    if (loopRef.current) {
      timerRef.current = setTimeout(() => { void hearAndRepeat(); }, 900);
    } else {
      setPlaying(false);
    }
  };

  const step = recSeconds > 0 ? 3 : plays > 0 ? 2 : 1;

  return (
    <div className="anim-slide-up">
      {/* the other person, small */}
      {otherFr && (
        <div className="mt-4 flex items-start gap-3">
          <CharacterFace id={script.area === "entretien" ? "sophie" : "karim"} size={44} />
          <div className="min-w-0 flex-1 rounded-2xl rounded-bl-sm bg-surface2 px-4 py-3">
            {otherName && (
              <p className="text-xs font-bold uppercase tracking-wide text-muted">{otherName}</p>
            )}
            <p className="mt-0.5 text-lg font-semibold break-words">« {otherFr} »</p>
          </div>
        </div>
      )}

      {/* steps, three words */}
      <div dir="auto" className="mt-5 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 text-center text-sm sm:text-base font-bold">
        {[
          L(lang, "سمع وعاود", "Hear + repeat", "Écoute + répète"),
          L(lang, "سجل بوحدك", "Record alone", "Enregistre-toi"),
          L(lang, "قارن", "Compare", "Compare"),
        ].map((label, i) => (
          <span key={label} className="flex items-center gap-2">
            <span className={
              "rounded-full px-2.5 py-1.5 sm:px-3 " + (step === i + 1
                ? "bg-accent text-accentInk"
                : step > i + 1 ? "bg-okTint text-ok" : "bg-surface2 text-muted")
            }>{i + 1} · {label}</span>
            {i < 2 && <span aria-hidden className="text-muted">←</span>}
          </span>
        ))}
      </div>

      {/* THE phrase, big. Chunks light up in read-along. */}
      <div dir="ltr" className="mt-5 text-center">
        <p className="text-[1.7rem] sm:text-4xl font-bold leading-snug break-words">
          {chunks.map((c, i) => (
            <span key={i} className={
              "rounded-xl px-1 transition-colors " +
              (litChunk === i ? "bg-accent text-accentInk" : "")
            }>
              {c.chunk}{i + 1 < chunks.length ? ", " : ""}
            </span>
          ))}
        </p>
        <p className="mt-2 text-lg font-semibold text-muted break-words">
          {chunks.map((c) => c.sounds).filter(Boolean).join(" · ")}
        </p>
      </div>

      {/* ONE huge button: hear what you should say, repeat it */}
      <audio ref={audioRef} preload="none" onEnded={onAudioEnded}
        onError={() => { setPlaying(false); setAudioError(true); }} />
      <button type="button" onClick={() => void hearAndRepeat()}
        aria-label={L(lang, "سمع وعاود", "Hear it and repeat", "Écoute et répète")}
        className="btn-chunky pressable mt-6 flex min-h-[84px] w-full items-center justify-center gap-3 rounded-3xl bg-accent px-4 sm:px-6 text-xl sm:text-2xl font-bold text-accentInk">
        <span aria-hidden className={playing ? "" : "anim-bounce-soft"}>
          {playing ? "⏸" : "▶"}
        </span>
        {playing
          ? L(lang, "عاود معاه بصوتك", "Repeat with it, out loud", "Répète avec la voix")
          : recording
            ? L(lang, "سمع وعاود", "Hear it and repeat", "Écoute et répète")
            : L(lang, "قراها معايا بشوية وعاود", "Read it slowly with me, repeat", "Lis-la lentement avec moi")}
      </button>

      <div className="mt-3 flex items-center justify-between gap-2">
        <button type="button" aria-pressed={loop} onClick={() => setLoop(!loop)}
          className={
            "pressable rounded-full border px-4 py-2 font-bold min-h-[44px] " +
            (loop ? "border-transparent bg-okTint text-ok" : "border-line bg-surface text-muted")
          }>
          <span aria-hidden>↻ </span>
          {L(lang, "التكرار", "Loop", "En boucle")} {loop ? "✓" : ""}
        </button>
        {recording
          ? <Attribution rec={recording} lang={lang} />
          : (
            <span dir="auto" className="text-sm font-semibold text-muted break-words">
              {L(lang, "ما كاينش تسجيل حقيقي لهاد السطر، بلا صوت آلي",
                "No real recording for this line — no robot voice.",
                "Pas d'enregistrement réel — pas de voix robot.")}
            </span>
          )}
      </div>
      {audioError && (
        <p dir="auto" className="mt-2 font-semibold text-bad break-words">
          {L(lang, "الصوت ما خدمش هاد المرة، كليكي مرة أخرى",
            "Audio did not load — tap again to retry.",
            "L'audio n'a pas chargé, touche encore.")}
        </p>
      )}

      {/* record alone, listen back */}
      <div className="mt-6">
        <VoiceRecorder lang={lang} bare resetKey={line.fr}
          onRecorded={(s) => setRecSeconds(s)} />
      </div>

      {/* compare, only after recording */}
      {recSeconds > 0 && (
        <div className="mt-4 anim-pop">
          <p dir="auto" className="text-center font-semibold text-muted break-words">
            {paceVerdict(recSeconds, line.fr) === "good"
              ? L(lang, "إيقاع طبيعي. سمع راسك، من بعد عاود مع النموذج",
                  "Natural pace. Listen to yourself, then repeat with the model.",
                  "Rythme naturel. Écoute-toi, puis répète avec le modèle.")
              : paceVerdict(recSeconds, line.fr) === "too-short"
                ? L(lang, "سريع بزاف، يمكن نقصتي كلمات. عاود بشوية",
                    "Very fast — maybe words missing. Again, slower.",
                    "Très vite, mots manqués ? Plus lentement.")
                : L(lang, "بطيء شوية، عاود بثقة أكثر",
                    "A bit slow — again with more confidence.",
                    "Un peu lent, avec plus de confiance.")}
          </p>
          <p dir="auto" className="mt-2 text-center font-semibold break-words">
            {L(lang, line.noteDarija, line.noteEn, line.noteEn)}
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Btn variant={selfClose === true ? "primary" : "secondary"} className="min-h-[52px]"
              onClick={() => setSelfClose(true)}>
              {L(lang, "قلتها قريبة بزاف", "Said it very close", "Presque pareil")}
            </Btn>
            <Btn variant={selfClose === false ? "primary" : "secondary"} className="min-h-[52px]"
              onClick={() => setSelfClose(false)}>
              {L(lang, "باقي ناقصة", "Still missing bits", "Encore incomplet")}
            </Btn>
          </div>
        </div>
      )}

      <Btn variant="primary" className="mt-6 min-h-[64px] w-full text-xl"
        onClick={() => onNext(speakingScore({
          recorded: recSeconds > 0, seconds: recSeconds,
          modelFr: line.fr, selfClose, loops: plays,
        }))}>
        {isLast
          ? L(lang, "سالي", "Finish", "Terminer")
          : L(lang, "السطر اللي جاي", "Next line", "Ligne suivante")} ←
      </Btn>
    </div>
  );
}
