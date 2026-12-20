"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  decodedById,
  decodedWords,
  fallbackDecode,
  homophoneGroups,
  minimalPairs,
  readingCounts,
  readingPassages,
  readingSounds,
  readingUnits,
  soundById,
  trickyWords,
  type DecodedWord,
  type ReadingExercise,
  type ReadingLocalized,
  type ReadingPassage,
  type ReadingSound,
  type ReadingUnit,
  type SoundCategory,
} from "../data/reading";
import { normalizeFr } from "../lib/evaluate";
import { pick } from "../lib/i18n";
import type { ProgressState } from "../lib/storage";
import { readingDueIds, starsForScore } from "../lib/storage";
import type { HelpLang } from "../lib/types";
import { ChunkyButton, Confetti, ProgressBar, Stars } from "./ui";
import { UniversalDecoder } from "./UniversalDecoder";
import { LEVEL_META, currentLevel, difficultyFor, passageLevel, readingUnitLevel, sortByLevel, type LearnerLevel } from "../lib/level";

export interface ReadingFinish {
  pct: number;
  xp: number;
  wpm?: number;
}

export interface ReadingProps {
  lang: HelpLang;
  state: ProgressState;
  onExit: () => void;
  onToggleFavorite: (id: string) => void;
  onReadingResult: (id: string, correct: boolean) => void;
  onMistake: (m: { prompt: string; yourAnswer: string; correct: string }) => void;
  onFinishUnit: (unitId: string, result: ReadingFinish) => void;
  onFinishText: (textId: string, result: ReadingFinish) => void;
  onFinishGame: (activityId: string, result: ReadingFinish) => void;
  initialMode?: "hub" | "universal";
  onDecoderHistory?: (entry: string) => void;
}

type Mode =
  | "hub"
  | "universal"
  | "path"
  | "unit"
  | "sounds"
  | "sound"
  | "decode"
  | "homophones"
  | "pieges"
  | "texts"
  | "text"
  | "games"
  | "favorites";

const L = (lang: HelpLang, text: ReadingLocalized) => pick(lang, text.darija, text.english, text.francais);
const tx = (lang: HelpLang, darija: string, english: string, francais: string) => pick(lang, darija, english, francais);

const CHUNK_COLORS = ["#C62F3B", "#118AB2", "#178A4C", "#C75B12", "#7C5CBF", "#C2187A", "#0F766E"];

function Highlight({ word, highlight }: { word: string; highlight?: string }) {
  if (!highlight) return <>{word}</>;
  const idx = word.toLowerCase().indexOf(highlight.toLowerCase());
  if (idx < 0) return <>{word}</>;
  return (
    <>
      {word.slice(0, idx)}
      <mark className="rounded-md bg-sun/70 px-0.5 text-[#1E2A32]">{word.slice(idx, idx + highlight.length)}</mark>
      {word.slice(idx + highlight.length)}
    </>
  );
}

export function DecodedDisplay({
  word,
  lang,
  large = false,
  onChunk,
}: {
  word: DecodedWord;
  lang: HelpLang;
  large?: boolean;
  onChunk?: (chunk: string) => void;
}) {
  return (
    <div className="min-w-0">
      <div className={`flex flex-wrap items-end gap-x-1 gap-y-2 ${large ? "text-4xl sm:text-5xl" : "text-2xl sm:text-3xl"} font-black leading-none`}>
        {word.chunks.map((chunk, i) => {
          const silent = word.silentChunks.includes(i);
          const nasal = word.nasalChunks.includes(i);
          const content = (
            <span
              className={`chunk-ink ${silent ? "text-ink/60 line-through decoration-2" : ""} ${nasal ? "underline decoration-wavy decoration-[#8338EC] underline-offset-4" : ""}`}
              style={silent ? undefined : { color: CHUNK_COLORS[i % CHUNK_COLORS.length] }}
            >
              {chunk}
            </span>
          );
          return (
            <span key={`${chunk}-${i}`} className="inline-flex items-end gap-1">
              {onChunk ? (
                <button
                  type="button"
                  onClick={() => onChunk(chunk)}
                  className="min-h-[44px] rounded-xl px-1 hover:bg-bubble"
                  aria-label={`${chunk}${silent ? " — silent" : ""}${nasal ? " — nasal" : ""}`}
                >
                  {content}
                </button>
              ) : (
                content
              )}
              {i < word.chunks.length - 1 && <span className="text-ink/60 text-xl">·</span>}
            </span>
          );
        })}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 font-extrabold text-ink/75">
        <span>
          {word.syllables.map((syllable, i) => (
            <span key={`${syllable}-${i}`}>
              <span className={i === word.syllables.length - 1 ? "underline decoration-leaf decoration-4 underline-offset-4" : ""}>
                {syllable}
              </span>
              {i < word.syllables.length - 1 && <span className="text-ink/70">-</span>}
            </span>
          ))}
        </span>
        <span className="text-sm font-bold text-ink/65">
          {tx(lang, "stress 3la syllabe lakhra", "stress on the last syllable", "accent sur la dernière syllabe")}
        </span>
      </div>
      <p className="mt-1 font-semibold text-ink/75 break-words">{L(lang, word.meaning)}</p>
      {(word.silentChunks.length > 0 || word.nasalChunks.length > 0) && (
        <p className="mt-1 text-sm font-bold text-ink/65">
          {word.silentChunks.length > 0 &&
            `🤫 ${tx(lang, "skat", "silent", "muet")} : ${word.silentChunks.map((i) => word.chunks[i]).join(", ")} `}
          {word.nasalChunks.length > 0 &&
            `👃 ${tx(lang, "nasal", "nasal", "nasal")} : ${word.nasalChunks.map((i) => word.chunks[i]).join(", ")}`}
        </p>
      )}
    </div>
  );
}

function SoundMiniQuiz({ sound, lang }: { sound: ReadingSound; lang: HelpLang }) {
  const [picked, setPicked] = useState<string | null>(null);
  const spelling = sound.spellings[0];
  const word = spelling.examples[0];
  const options = useMemo(() => {
    const others = readingSounds.filter((s) => s.id !== sound.id && s.category !== "regles").slice(0, 12);
    const pickedOthers = [others[0], others[4], others[8]].filter(Boolean).map((s) => s.ipa);
    return [...new Set([sound.ipa, ...pickedOthers])].sort((a, b) => a.localeCompare(b));
  }, [sound]);
  return (
    <div className="bg-bubble rounded-3xl p-4 mt-4">
      <h4 className="font-black">❓ {tx(lang, "Mini-quiz", "Mini-quiz", "Mini-quiz")}</h4>
      <p className="font-semibold text-ink/75 mt-1">
        {tx(lang, "Chnou ssout dyal lhorof lmlawwnin?", "What sound do the highlighted letters make?", "Quel son font les lettres en couleur ?")}
      </p>
      <div className="font-black text-3xl mt-2 break-words">
        <Highlight word={word} highlight={spelling.spelling} />
      </div>
      <div className="grid grid-cols-2 gap-2 mt-3">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => setPicked(option)}
            className={`btn-chunky min-h-[48px] rounded-2xl px-3 py-2 font-black break-words ${
              picked === option ? (option === sound.ipa ? "bg-good" : "bg-bad") : "bg-paper"
            }`}
          >
            {option}
          </button>
        ))}
      </div>
      {picked && (
        <p className="font-bold mt-3" role="status">
          {picked === sound.ipa ? "🎉 " : "🦊 "}
          {L(lang, sound.attention)}
        </p>
      )}
    </div>
  );
}

function SoundDetail({
  sound,
  lang,
  onBack,
  onOpenSound,
}: {
  sound: ReadingSound;
  lang: HelpLang;
  onBack: () => void;
  onOpenSound: (id: string) => void;
}) {
  return (
    <div className="pb-10 min-w-0">
      <button type="button" onClick={onBack} className="font-black text-ink/70 text-lg min-h-[44px]">
        ← {tx(lang, "Carte des sons", "Sound map", "Carte des sons")}
      </button>
      <div className="bg-paper rounded-4xl shadow-card p-4 sm:p-5 mt-2">
        <div className="flex flex-wrap items-start gap-3">
          <div className="text-5xl font-black break-words">{sound.ipa}</div>
          <div className="flex-1 min-w-[180px]">
            <h2 className="text-2xl sm:text-3xl font-black break-words">{sound.label}</h2>
            <p className="font-bold text-ink/75">{L(lang, sound.respelling)}</p>
          </div>
        </div>
        <div className="grid sm:grid-cols-2 gap-3 mt-4">
          <div className="bg-bubble rounded-3xl p-4">
            <h3 className="font-black">👄 {tx(lang, "Fomek w lsanek", "Mouth & tongue", "Bouche et langue")}</h3>
            <p className="font-semibold text-ink/80 mt-1">{L(lang, sound.mouth)}</p>
          </div>
          <div className="bg-bad rounded-3xl p-4">
            <h3 className="font-black">⚠️ Attention</h3>
            <p className="font-semibold text-ink/80 mt-1">{L(lang, sound.attention)}</p>
          </div>
        </div>
        <h3 className="font-black text-xl mt-5">
          {tx(lang, "Koll lktabat dyal had ssout", "All spellings of this sound", "Toutes les écritures de ce son")}
        </h3>
        <div className="grid gap-3 mt-3">
          {sound.spellings.map((spelling) => (
            <div key={spelling.spelling} className="bg-cream/70 rounded-3xl p-4 min-w-0">
              <div className="font-black text-2xl break-words">{spelling.spelling}</div>
              {spelling.note && <p className="font-semibold text-ink/70 text-sm">{L(lang, spelling.note)}</p>}
              <div className="flex flex-wrap gap-2 mt-2">
                {spelling.examples.map((example) => (
                  <span key={example} className="bg-paper rounded-full px-3 py-1.5 font-extrabold break-words">
                    <Highlight word={example} highlight={spelling.spelling} />
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
        <SoundMiniQuiz sound={sound} lang={lang} />
        <div className="flex flex-wrap gap-2 mt-4">
          {readingSounds
            .filter((s) => s.category === sound.category && s.id !== sound.id)
            .slice(0, 6)
            .map((s) => (
              <button key={s.id} type="button" onClick={() => onOpenSound(s.id)} className="rounded-full bg-bubble px-3 py-2 font-extrabold min-h-[44px]">
                {s.ipa} {s.label}
              </button>
            ))}
        </div>
      </div>
    </div>
  );
}

function exerciseCorrectAnswer(exercise: ReadingExercise, lang: HelpLang): string {
  switch (exercise.kind) {
    case "sort-sound":
      return exercise.correctWords.join(", ");
    case "tap-silent":
      return exercise.silentChunks.map((i) => exercise.chunks[i]).join(", ");
    case "meaning":
      return L(lang, exercise.options[exercise.answerIndex]);
    case "odd-one":
      return exercise.answer;
    default:
      return exercise.answer;
  }
}

function ExercisePlayer({
  exercises,
  lang,
  color,
  onExit,
  onMistake,
  onReadingResult,
  onFinish,
}: {
  exercises: ReadingExercise[];
  lang: HelpLang;
  color: string;
  onExit: () => void;
  onMistake: ReadingProps["onMistake"];
  onReadingResult: ReadingProps["onReadingResult"];
  onFinish: (result: ReadingFinish) => void;
}) {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);
  const [checked, setChecked] = useState<boolean | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const exercise = exercises[index];

  if (!exercise) {
    const pct = exercises.length ? Math.round((correctCount / exercises.length) * 100) : 0;
    return (
      <div className="text-center py-10">
        {pct >= 70 && <Confetti />}
        <div className="text-7xl">🦊</div>
        <h3 className="text-3xl font-black mt-3">{tx(lang, "Saliti!", "Finished!", "Terminé !")}</h3>
        <p className="font-bold text-ink/75 mt-2">
          {correctCount}/{exercises.length} · {pct}%
        </p>
        <div className="flex justify-center mt-2">
          <Stars n={starsForScore(pct)} size="text-3xl" />
        </div>
        <ChunkyButton className="mt-6 w-full" color={color} onClick={() => onFinish({ pct, xp: 20 + correctCount * 5 })}>
          {tx(lang, "Kammel", "Continue", "Continuer")}
        </ChunkyButton>
      </div>
    );
  }

  const isMulti = exercise.kind === "sort-sound" || exercise.kind === "tap-silent";
  const toggle = (value: string) => {
    if (checked !== null) return;
    setSelected((prev) =>
      isMulti ? (prev.includes(value) ? prev.filter((x) => x !== value) : [...prev, value]) : [value],
    );
  };

  const check = () => {
    let ok = false;
    if (exercise.kind === "sort-sound") {
      ok =
        selected.length === exercise.correctWords.length &&
        exercise.correctWords.every((word) => selected.includes(word));
    } else if (exercise.kind === "tap-silent") {
      const expected = exercise.silentChunks.map(String);
      ok = selected.length === expected.length && expected.every((idx) => selected.includes(idx));
    } else if (exercise.kind === "meaning") {
      ok = selected[0] === String(exercise.answerIndex);
    } else {
      ok = selected[0] === exercise.answer;
    }
    setChecked(ok);
    if (ok) setCorrectCount((n) => n + 1);
    const wordId =
      exercise.kind === "tap-silent"
        ? exercise.wordId
        : exercise.kind === "meaning"
          ? fallbackDecode(exercise.word).id
          : exercise.kind === "homophone"
            ? exercise.answer
            : undefined;
    if (wordId) onReadingResult(wordId, ok);
    if (!ok) {
      onMistake({
        prompt: `${L(lang, exercise.prompt)} ${
          exercise.kind === "choose-sound" || exercise.kind === "syllable" || exercise.kind === "meaning"
            ? exercise.word
            : exercise.kind === "spelling"
              ? exercise.promptWord
              : exercise.kind === "homophone"
                ? exercise.sentence
                : ""
        }`.trim(),
        yourAnswer: selected.join(", ") || "—",
        correct: exerciseCorrectAnswer(exercise, lang),
      });
    }
  };

  const next = () => {
    setIndex((i) => i + 1);
    setSelected([]);
    setChecked(null);
  };

  const optionClass = (value: string, isCorrect: boolean) => {
    const active = selected.includes(value);
    if (checked !== null && isCorrect) return "bg-good border-2 border-leaf";
    if (checked !== null && active && !isCorrect) return "bg-bad border-2 border-[#D63A3A]";
    return active ? "bg-bubble border-2 border-sky2" : "bg-paper border-2 border-ink/10";
  };

  return (
    <div className="pb-24 min-w-0">
      <div className="flex items-center gap-3">
        <button type="button" onClick={onExit} aria-label="Exit" className="w-11 h-11 rounded-full bg-paper shadow-card font-black shrink-0">
          ✕
        </button>
        <div className="flex-1">
          <ProgressBar value={index / Math.max(1, exercises.length)} color={color} />
        </div>
        <span className="font-black text-ink/70">
          {index + 1}/{exercises.length}
        </span>
      </div>

      <div className="bg-paper rounded-4xl shadow-card p-4 sm:p-5 mt-4">
        <p className="font-black text-lg break-words">{L(lang, exercise.prompt)}</p>

        {exercise.kind === "choose-sound" && (
          <div className="text-4xl sm:text-5xl font-black text-center py-6 break-words">
            <Highlight word={exercise.word} highlight={exercise.highlight} />
          </div>
        )}
        {exercise.kind === "syllable" && <div className="text-4xl sm:text-5xl font-black text-center py-6 break-words">{exercise.word}</div>}
        {exercise.kind === "meaning" && <div className="text-4xl sm:text-5xl font-black text-center py-6 break-words">{exercise.word}</div>}
        {exercise.kind === "spelling" && <div className="text-4xl sm:text-5xl font-black text-center py-6 break-words">{exercise.promptWord}</div>}
        {exercise.kind === "homophone" && (
          <div className="bg-bubble rounded-3xl p-4 text-center font-black text-xl mt-4 break-words">{exercise.sentence}</div>
        )}
        {exercise.kind === "sort-sound" && (
          <div className="text-center font-black text-3xl py-4">{soundById[exercise.soundId]?.ipa}</div>
        )}

        {exercise.kind === "tap-silent" ? (
          <div className="flex flex-wrap justify-center gap-2 py-6">
            {exercise.chunks.map((chunk, i) => (
              <button
                key={`${chunk}-${i}`}
                type="button"
                onClick={() => toggle(String(i))}
                className={`btn-chunky min-w-[52px] min-h-[64px] rounded-3xl px-3 py-3 text-3xl font-black ${optionClass(
                  String(i),
                  exercise.silentChunks.includes(i),
                )}`}
              >
                {chunk}
              </button>
            ))}
          </div>
        ) : exercise.kind === "sort-sound" || exercise.kind === "odd-one" ? (
          <div className="grid grid-cols-2 gap-2 mt-4">
            {exercise.words.map((word) => (
              <button
                key={word}
                type="button"
                onClick={() => toggle(word)}
                className={`btn-chunky min-h-[56px] rounded-3xl px-3 py-3 font-black text-lg break-words ${optionClass(
                  word,
                  exercise.kind === "sort-sound" ? exercise.correctWords.includes(word) : word === exercise.answer,
                )}`}
              >
                {word}
              </button>
            ))}
          </div>
        ) : exercise.kind === "meaning" ? (
          <div className="grid gap-2 mt-4">
            {exercise.options.map((option, i) => (
              <button
                key={i}
                type="button"
                onClick={() => toggle(String(i))}
                className={`btn-chunky min-h-[56px] rounded-3xl px-4 py-3 font-extrabold text-left break-words ${optionClass(
                  String(i),
                  i === exercise.answerIndex,
                )}`}
              >
                {L(lang, option)}
              </button>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2 mt-4">
            {exercise.options.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => toggle(option)}
                className={`btn-chunky min-h-[56px] rounded-3xl px-3 py-3 font-black text-lg break-words ${optionClass(
                  option,
                  option === exercise.answer,
                )}`}
              >
                {option}
              </button>
            ))}
          </div>
        )}

        {checked === null ? (
          <ChunkyButton className="w-full mt-5" color={color} disabled={selected.length === 0} onClick={check}>
            {tx(lang, "T2akked", "Check", "Vérifier")}
          </ChunkyButton>
        ) : (
          <div className={`rounded-3xl p-4 mt-5 ${checked ? "bg-good" : "bg-bad"}`} role="status">
            <div className="font-black text-lg">
              {checked ? tx(lang, "🎉 S7i7!", "🎉 Correct!", "🎉 Correct !") : tx(lang, "🦊 Machi hadi…", "🦊 Not quite…", "🦊 Pas tout à fait…")}
            </div>
            <p className="font-semibold text-ink/80 mt-1 break-words">
              {tx(lang, "Ljawb s7i7", "Correct answer", "La bonne réponse")} : {exerciseCorrectAnswer(exercise, lang)}
            </p>
            <p className="font-semibold text-ink/75 mt-1 break-words">{L(lang, exercise.why)}</p>
            <ChunkyButton className="w-full mt-4" color={color} onClick={next}>
              {tx(lang, "Kammel", "Continue", "Continuer")}
            </ChunkyButton>
          </div>
        )}
      </div>
    </div>
  );
}

function UnitPlayer({
  unit,
  lang,
  onBack,
  onOpenSound,
  onMistake,
  onReadingResult,
  onFinish,
}: {
  unit: ReadingUnit;
  lang: HelpLang;
  onBack: () => void;
  onOpenSound: (id: string) => void;
  onMistake: ReadingProps["onMistake"];
  onReadingResult: ReadingProps["onReadingResult"];
  onFinish: (result: ReadingFinish) => void;
}) {
  const [phase, setPhase] = useState<"learn" | "exercises">("learn");
  if (phase === "exercises") {
    return (
      <ExercisePlayer
        exercises={unit.exercises}
        lang={lang}
        color={unit.color}
        onExit={() => setPhase("learn")}
        onMistake={onMistake}
        onReadingResult={onReadingResult}
        onFinish={onFinish}
      />
    );
  }
  return (
    <div className="pb-10 min-w-0">
      <button type="button" onClick={onBack} className="font-black text-ink/70 text-lg min-h-[44px]">
        ← {tx(lang, "Parcours dyal l9raya", "Reading path", "Parcours de lecture")}
      </button>
      <div className="rounded-4xl p-4 sm:p-5 text-white mt-2" style={{ backgroundColor: unit.color }}>
        <div className="text-5xl">{unit.emoji}</div>
        <h2 className="text-3xl font-black mt-2 break-words">{unit.titleFr}</h2>
        <p className="font-bold text-white/90">{L(lang, unit.title)}</p>
        <p className="font-semibold text-white/90 mt-2">{L(lang, unit.intro)}</p>
      </div>

      <h3 className="font-black text-xl mt-6">{tx(lang, "Aswat dyal had unité", "Sounds in this unit", "Sons de cette unité")}</h3>
      <div className="grid sm:grid-cols-2 gap-3 mt-3">
        {unit.soundIds.map((id) => {
          const sound = soundById[id];
          if (!sound) return null;
          return (
            <button key={id} type="button" onClick={() => onOpenSound(id)} className="btn-chunky text-left bg-paper rounded-3xl shadow-card p-4 min-h-[104px]">
              <div className="font-black text-2xl break-words">
                {sound.ipa} <span className="text-lg">{sound.label}</span>
              </div>
              <div className="font-semibold text-ink/70 break-words">{L(lang, sound.respelling)}</div>
              <div className="font-bold text-ink/65 text-sm mt-1 break-words">
                {sound.spellings.map((s) => s.spelling).join(" · ")}
              </div>
            </button>
          );
        })}
      </div>

      <h3 className="font-black text-xl mt-6">{tx(lang, "9awa3id mohimma", "Key rules", "Règles importantes")}</h3>
      <div className="grid gap-2 mt-3">
        {unit.notes.map((note, i) => (
          <div key={i} className="bg-bubble rounded-3xl p-4 font-semibold text-ink/85">
            💡 {L(lang, note)}
          </div>
        ))}
      </div>

      <h3 className="font-black text-xl mt-6">{tx(lang, "Kalemat l ttamrin", "Practice words", "Mots pour pratiquer")}</h3>
      <div className="grid gap-3 mt-3">
        {unit.wordIds.map((id) => decodedById[id]).filter(Boolean).slice(0, 8).map((word) => (
          <div key={word.id} className="bg-paper rounded-3xl shadow-card p-4">
            <DecodedDisplay word={word} lang={lang} />
          </div>
        ))}
      </div>

      <ChunkyButton className="w-full mt-6" color={unit.color} onClick={() => setPhase("exercises")}>
        ▶️ {tx(lang, `Bda tamarin (${unit.exercises.length})`, `Start exercises (${unit.exercises.length})`, `Commencer les exercices (${unit.exercises.length})`)}
      </ChunkyButton>
    </div>
  );
}

function PassagePlayer({
  passage,
  lang,
  level = "A1",
  onBack,
  onMistake,
  onFinish,
}: {
  passage: ReadingPassage;
  lang: HelpLang;
  level?: LearnerLevel;
  onBack: () => void;
  onMistake: ReadingProps["onMistake"];
  onFinish: (result: ReadingFinish) => void;
}) {
  const marks = difficultyFor(level).readingMarks;
  const [showGroups, setShowGroups] = useState(marks === "all" || marks === "most");
  const [showLiaison, setShowLiaison] = useState(marks === "all" || marks === "most");
  const [showSilent, setShowSilent] = useState(marks !== "none");
  const [showNasal, setShowNasal] = useState(marks === "all");
  const [showChunks, setShowChunks] = useState(false);
  const [selectedWord, setSelectedWord] = useState<DecodedWord | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const [checked, setChecked] = useState<boolean | null>(null);
  const startedAt = useRef<number | null>(null);

  useEffect(() => {
    if (!running) return;
    startedAt.current = Date.now() - seconds * 1000;
    const id = window.setInterval(() => {
      if (startedAt.current) setSeconds(Math.floor((Date.now() - startedAt.current) / 1000));
    }, 250);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  const wordCount = passage.body.split(/\s+/).filter(Boolean).length;
  const wpm = seconds > 0 ? Math.round(wordCount / (seconds / 60)) : 0;
  const displayBody = passage.markedBody
    .replace(showGroups ? "" : / \//g, "")
    .replace(showLiaison ? /$^/ : /‿/g, " ");

  const renderToken = (token: string, key: number) => {
    if (/^\s+$/.test(token) || token === "/") return <span key={key}>{token}</span>;
    const match = token.match(/^([«"'(]*)(.*?)([»"'),.!?;:]*)$/);
    const prefix = match?.[1] ?? "";
    const core = match?.[2] ?? token;
    const suffix = match?.[3] ?? "";
    if (!core || core === "‿") return <span key={key}>{token}</span>;
    const parts = core.split("‿");
    return (
      <span key={key}>
        {prefix}
        {parts.map((part, partIndex) => {
          const decoded = fallbackDecode(part);
          return (
            <span key={`${part}-${partIndex}`}>
              {partIndex > 0 && <span className="text-leafdark font-black">‿</span>}
              <button
                type="button"
                onClick={() => setSelectedWord(decoded)}
                className="rounded-lg px-0.5 hover:bg-bubble focus:bg-bubble"
                aria-label={part}
              >
                {decoded.chunks.map((chunk, i) => {
                  const silent = showSilent && decoded.silentChunks.includes(i);
                  const nasal = showNasal && decoded.nasalChunks.includes(i);
                  return (
                    <span key={`${chunk}-${i}`}>
                      <span
                        className={`chunk-ink ${silent ? "text-ink/60 line-through decoration-2" : ""} ${nasal ? "underline decoration-wavy decoration-[#8338EC] underline-offset-4" : ""}`}
                        style={showChunks && !silent ? { color: CHUNK_COLORS[i % CHUNK_COLORS.length] } : undefined}
                      >
                        {chunk}
                      </span>
                      {showChunks && i < decoded.chunks.length - 1 && <span className="text-ink/60">·</span>}
                    </span>
                  );
                })}
              </button>
            </span>
          );
        })}
        {suffix}
      </span>
    );
  };

  const check = () => {
    const ok = picked === passage.answer;
    setChecked(ok);
    if (!ok && picked) {
      onMistake({ prompt: passage.question, yourAnswer: picked, correct: passage.answer });
    }
  };

  const toggles: { label: string; value: boolean; set: (v: boolean) => void }[] = [
    { label: tx(lang, "Groupes /", "Breath groups /", "Groupes /"), value: showGroups, set: setShowGroups },
    { label: tx(lang, "Liaison ‿", "Liaison ‿", "Liaison ‿"), value: showLiaison, set: setShowLiaison },
    { label: tx(lang, "Skatin", "Silent", "Muets"), value: showSilent, set: setShowSilent },
    { label: tx(lang, "Nasal", "Nasal", "Nasal"), value: showNasal, set: setShowNasal },
    { label: tx(lang, "Chunks ·", "Chunks ·", "Morceaux ·"), value: showChunks, set: setShowChunks },
  ];

  return (
    <div className="pb-10 min-w-0">
      <button type="button" onClick={onBack} className="font-black text-ink/70 text-lg min-h-[44px]">
        ← {tx(lang, "Textes", "Texts", "Textes")}
      </button>
      <div className="bg-paper rounded-4xl shadow-card p-4 sm:p-5 mt-2">
        <div className="text-5xl">{passage.emoji}</div>
        <h2 className="text-3xl font-black mt-2 break-words">{passage.titleFr}</h2>
        <p className="font-bold text-ink/70">{L(lang, passage.title)} · {tx(lang, "Niveau", "Level", "Niveau")} {passage.level} · {wordCount} {tx(lang, "kalemat", "words", "mots")}</p>
        <p className="font-semibold text-ink/75 mt-2">
          {tx(
            lang,
            "9ra b soutek nta. L'app ma 3ndha-ch sout: hiya katwrik lhorof, w nta katnta9.",
            "Read aloud yourself. The app has no voice: it shows the letters, you pronounce.",
            "Lis à voix haute toi-même. L'app n'a pas de voix : elle montre les lettres, tu prononces.",
          )}
        </p>

        <div className="flex flex-wrap gap-2 mt-4">
          {toggles.map((toggle) => (
            <button
              key={toggle.label}
              type="button"
              aria-pressed={toggle.value}
              onClick={() => toggle.set(!toggle.value)}
              className={`rounded-full px-3 py-2 font-extrabold min-h-[44px] ${toggle.value ? "bg-ink text-cream" : "bg-bubble text-ink/70"}`}
            >
              {toggle.value ? "✓ " : ""}{toggle.label}
            </button>
          ))}
        </div>

        <div className="bg-cream/70 rounded-3xl p-4 sm:p-5 mt-4 text-[19px] sm:text-[21px] leading-[1.9] font-semibold break-words">
          {displayBody.split(/(\s+)/).map(renderToken)}
        </div>
        <p className="font-bold text-ink/65 text-sm mt-2">
          {tx(lang, "9iss ay kelma bach tchouf décodage dyalha.", "Tap any word to see its decoding.", "Touche un mot pour voir son décodage.")}
        </p>

        {selectedWord && (
          <div className="bg-bubble rounded-3xl p-4 mt-4 anim-pop">
            <DecodedDisplay word={selectedWord} lang={lang} />
          </div>
        )}

        <div className="bg-bubble rounded-3xl p-4 mt-4 flex flex-wrap items-center gap-3">
          <div className="font-black text-2xl">⏱️ {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}</div>
          <div className="font-bold text-ink/75">
            {wpm > 0 ? `${wpm} ${tx(lang, "kelma/d9i9a", "words/min", "mots/min")}` : tx(lang, "Bda timer w 9ra", "Start the timer and read", "Lance le minuteur et lis")}
          </div>
          <div className="ml-auto flex gap-2">
            <button type="button" onClick={() => setRunning(!running)} className="btn-chunky rounded-2xl bg-leaf text-white font-black px-4 py-2 min-h-[48px]">
              {running ? "⏸️" : "▶️"} {running ? tx(lang, "Wa9ef", "Pause", "Pause") : tx(lang, "Bda", "Start", "Commencer")}
            </button>
            <button
              type="button"
              onClick={() => { setRunning(false); setSeconds(0); }}
              className="btn-chunky rounded-2xl bg-paper font-black px-4 py-2 min-h-[48px]"
            >
              ↺
            </button>
          </div>
        </div>

        <h3 className="font-black text-xl mt-6">❓ {passage.question}</h3>
        <div className="grid gap-2 mt-3">
          {passage.options.map((option) => (
            <button
              key={option}
              type="button"
              disabled={checked !== null}
              onClick={() => setPicked(option)}
              className={`btn-chunky min-h-[52px] rounded-3xl px-4 py-3 font-extrabold text-left break-words ${
                checked !== null && option === passage.answer
                  ? "bg-good border-2 border-leaf"
                  : checked !== null && picked === option
                    ? "bg-bad border-2 border-[#D63A3A]"
                    : picked === option
                      ? "bg-bubble border-2 border-sky2"
                      : "bg-paper border-2 border-ink/10"
              }`}
            >
              {option}
            </button>
          ))}
        </div>
        {checked === null ? (
          <ChunkyButton className="w-full mt-4" disabled={!picked} onClick={check}>
            {tx(lang, "T2akked", "Check", "Vérifier")}
          </ChunkyButton>
        ) : (
          <div className={`rounded-3xl p-4 mt-4 ${checked ? "bg-good" : "bg-bad"}`} role="status">
            <p className="font-bold">{L(lang, passage.why)}</p>
            <ChunkyButton
              className="w-full mt-3"
              onClick={() => onFinish({ pct: checked ? 100 : 50, xp: checked ? 35 : 20, wpm })}
            >
              {tx(lang, "Sali texte", "Finish text", "Terminer le texte")}
            </ChunkyButton>
          </div>
        )}
      </div>
    </div>
  );
}

function FlashGame({
  lang,
  onExit,
  onMistake,
  onReadingResult,
  onFinish,
}: {
  lang: HelpLang;
  onExit: () => void;
  onMistake: ReadingProps["onMistake"];
  onReadingResult: ReadingProps["onReadingResult"];
  onFinish: (result: ReadingFinish) => void;
}) {
  const rounds = useMemo(() => {
    const pool = decodedWords.filter((w) => w.word.length >= 4);
    return Array.from({ length: 8 }, (_, i) => {
      const word = pool[(i * 17 + 11) % pool.length];
      const distractors = [pool[(i * 17 + 31) % pool.length], pool[(i * 17 + 53) % pool.length], pool[(i * 17 + 79) % pool.length]];
      const options = [word, ...distractors].sort((a, b) => a.word.localeCompare(b.word));
      return { word, options };
    });
  }, []);
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const round = rounds[index];

  useEffect(() => {
    setVisible(true);
    setPicked(null);
    const id = window.setTimeout(() => setVisible(false), 1000);
    return () => window.clearTimeout(id);
  }, [index]);

  if (!round) {
    const pct = Math.round((score / rounds.length) * 100);
    return (
      <div className="text-center py-10">
        <div className="text-7xl">⚡</div>
        <h3 className="text-3xl font-black mt-3">{score}/{rounds.length} · {pct}%</h3>
        <ChunkyButton className="mt-6 w-full" onClick={() => onFinish({ pct, xp: 20 + score * 5 })}>
          {tx(lang, "Kammel", "Continue", "Continuer")}
        </ChunkyButton>
      </div>
    );
  }

  const choose = (id: string) => {
    if (picked) return;
    setPicked(id);
    const ok = id === round.word.id;
    if (ok) setScore((n) => n + 1);
    onReadingResult(round.word.id, ok);
    if (!ok) {
      const chosen = round.options.find((o) => o.id === id);
      onMistake({
        prompt: `Flash: ${round.word.word}`,
        yourAnswer: chosen ? L(lang, chosen.meaning) : id,
        correct: L(lang, round.word.meaning),
      });
    }
  };

  return (
    <div className="pb-10">
      <button type="button" onClick={onExit} className="font-black text-ink/70 text-lg min-h-[44px]">← {tx(lang, "Jeux", "Games", "Jeux")}</button>
      <div className="bg-paper rounded-4xl shadow-card p-4 sm:p-5 mt-2">
        <p className="font-bold text-ink/70">
          {tx(lang, "Lkelma ghadi tban ghir 1 seconde. Choufha kamla, machi harf b harf.", "The word shows for 1 second. See it whole, not letter by letter.", "Le mot reste 1 seconde. Vois-le en entier.")}
        </p>
        <div className="min-h-[120px] flex items-center justify-center bg-bubble rounded-3xl mt-4 px-3">
          {visible || picked ? (
            <span className="text-4xl sm:text-5xl font-black break-words text-center">{round.word.word}</span>
          ) : (
            <span className="text-5xl" aria-label="hidden">👀</span>
          )}
        </div>
        <div className="grid gap-2 mt-4">
          {round.options.map((option) => (
            <button
              key={option.id}
              type="button"
              disabled={visible && !picked}
              onClick={() => choose(option.id)}
              className={`btn-chunky min-h-[52px] rounded-3xl px-4 py-3 font-extrabold text-left break-words ${
                picked && option.id === round.word.id
                  ? "bg-good border-2 border-leaf"
                  : picked === option.id
                    ? "bg-bad border-2 border-[#D63A3A]"
                    : "bg-paper border-2 border-ink/10"
              }`}
            >
              {L(lang, option.meaning)}
            </button>
          ))}
        </div>
        {picked && (
          <ChunkyButton className="w-full mt-4" onClick={() => setIndex((i) => i + 1)}>
            {tx(lang, "Kelma jaya", "Next word", "Mot suivant")}
          </ChunkyButton>
        )}
        <p className="font-bold text-ink/65 mt-3">{index + 1}/{rounds.length} · ⭐ {score}</p>
      </div>
    </div>
  );
}

function MinimalPairGame({
  lang,
  onExit,
  onMistake,
  onReadingResult,
  onFinish,
}: {
  lang: HelpLang;
  onExit: () => void;
  onMistake: ReadingProps["onMistake"];
  onReadingResult: ReadingProps["onReadingResult"];
  onFinish: (result: ReadingFinish) => void;
}) {
  const rounds = minimalPairs.slice(0, 10);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const pair = rounds[index];
  if (!pair) {
    const pct = Math.round((score / rounds.length) * 100);
    return (
      <div className="text-center py-10">
        <div className="text-7xl">👂</div>
        <h3 className="text-3xl font-black mt-3">{score}/{rounds.length} · {pct}%</h3>
        <ChunkyButton className="mt-6 w-full" onClick={() => onFinish({ pct, xp: 20 + score * 5 })}>
          {tx(lang, "Kammel", "Continue", "Continuer")}
        </ChunkyButton>
      </div>
    );
  }
  const targetIsA = index % 2 === 0;
  const target = targetIsA ? pair.a : pair.b;
  const options = [
    { id: pair.a, meaning: pair.meaningA },
    { id: pair.b, meaning: pair.meaningB },
  ];
  const choose = (id: string) => {
    if (picked) return;
    setPicked(id);
    const ok = id === target;
    if (ok) setScore((n) => n + 1);
    onReadingResult(fallbackDecode(target).id, ok);
    if (!ok) {
      onMistake({
        prompt: `${pair.a} / ${pair.b} — ${pair.focus}`,
        yourAnswer: id,
        correct: target,
      });
    }
  };
  return (
    <div className="pb-10">
      <button type="button" onClick={onExit} className="font-black text-ink/70 text-lg min-h-[44px]">← {tx(lang, "Jeux", "Games", "Jeux")}</button>
      <div className="bg-paper rounded-4xl shadow-card p-4 sm:p-5 mt-2">
        <p className="font-bold text-ink/70">{tx(lang, "Chouf lktaba mzyan, w khtar lma3na.", "Look carefully at the spelling and choose the meaning.", "Regarde bien l'écriture et choisis le sens.")}</p>
        <div className="text-center py-6">
          <div className="text-4xl sm:text-5xl font-black break-words">{target}</div>
          <div className="font-black text-ink/65 mt-2">{pair.a} / {pair.b} · {pair.focus}</div>
        </div>
        <div className="grid gap-2">
          {options.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => choose(option.id)}
              className={`btn-chunky min-h-[56px] rounded-3xl px-4 py-3 font-extrabold text-left break-words ${
                picked && option.id === target
                  ? "bg-good border-2 border-leaf"
                  : picked === option.id
                    ? "bg-bad border-2 border-[#D63A3A]"
                    : "bg-paper border-2 border-ink/10"
              }`}
            >
              {L(lang, option.meaning)}
            </button>
          ))}
        </div>
        {picked && (
          <>
            <p className="font-bold mt-4">{L(lang, pair.why)}</p>
            <ChunkyButton className="w-full mt-3" onClick={() => { setPicked(null); setIndex((i) => i + 1); }}>
              {tx(lang, "Kammel", "Continue", "Continuer")}
            </ChunkyButton>
          </>
        )}
      </div>
    </div>
  );
}

function FavoritesReview({
  lang,
  state,
  onBack,
  onToggleFavorite,
  onReadingResult,
}: {
  lang: HelpLang;
  state: ProgressState;
  onBack: () => void;
  onToggleFavorite: (id: string) => void;
  onReadingResult: ReadingProps["onReadingResult"];
}) {
  const due = readingDueIds(state);
  const weak = Object.entries(state.readingProgress ?? {})
    .filter(([, progress]) => progress.seen > 0 && progress.box <= 2)
    .map(([id]) => id);
  const queueIds = [...new Set([...due, ...(state.favoriteReading ?? []), ...weak])];
  const queue = queueIds
    .map((id) => decodedById[id] ?? fallbackDecode(id))
    .filter((word) => word.word.length > 0);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const current = queue[index % Math.max(1, queue.length)];

  return (
    <div className="pb-10 min-w-0">
      <button type="button" onClick={onBack} className="font-black text-ink/70 text-lg min-h-[44px]">
        ← {tx(lang, "Apprendre à lire", "Learn to read", "Apprendre à lire")}
      </button>
      <h2 className="text-3xl font-black mt-2">⭐ {tx(lang, "Kalemat s3iba dyali", "My tricky words", "Mes mots difficiles")}</h2>
      <p className="font-semibold text-ink/70 mt-1">
        {tx(
          lang,
          `${due.length} due daba · ${(state.favoriteReading ?? []).length} favorites · ${weak.length} weak`,
          `${due.length} due now · ${(state.favoriteReading ?? []).length} favorites · ${weak.length} weak`,
          `${due.length} à réviser · ${(state.favoriteReading ?? []).length} favoris · ${weak.length} difficiles`,
        )}
      </p>
      {queue.length === 0 ? (
        <div className="bg-paper rounded-4xl shadow-card p-5 mt-4 text-center">
          <div className="text-6xl">🦊</div>
          <p className="font-bold text-ink/75 mt-3">
            {tx(lang, "Star ⭐ ay kelma s3iba f Décodeur wla Mots pièges, w ghadi tban hna.", "Star ⭐ any tricky word in the Decoder or Tricky Words and it will appear here.", "Mets ⭐ sur un mot difficile et il apparaîtra ici.")}
          </p>
        </div>
      ) : (
        <>
          <div className="bg-paper rounded-4xl shadow-card p-4 sm:p-5 mt-4">
            <div className="flex items-start gap-3">
              <div className="flex-1 min-w-0">
                {revealed ? (
                  <DecodedDisplay word={current} lang={lang} large />
                ) : (
                  <div className="text-4xl sm:text-5xl font-black break-words py-4">{current.word}</div>
                )}
              </div>
              <button
                type="button"
                aria-label="Favorite"
                onClick={() => onToggleFavorite(current.id)}
                className={`text-3xl min-w-[48px] min-h-[48px] ${(state.favoriteReading ?? []).includes(current.id) ? "" : "opacity-30 grayscale"}`}
              >
                ⭐
              </button>
            </div>
            {!revealed ? (
              <ChunkyButton className="w-full mt-4" onClick={() => setRevealed(true)}>
                👁️ {tx(lang, "Wri décodage", "Show decoding", "Voir le décodage")}
              </ChunkyButton>
            ) : (
              <div className="grid grid-cols-2 gap-2 mt-4">
                <button
                  type="button"
                  onClick={() => { onReadingResult(current.id, false); setRevealed(false); setIndex((i) => i + 1); }}
                  className="btn-chunky min-h-[52px] rounded-3xl bg-bad font-black px-3 py-3"
                >
                  ↺ {tx(lang, "Ba9i s3iba", "Still hard", "Encore difficile")}
                </button>
                <button
                  type="button"
                  onClick={() => { onReadingResult(current.id, true); setRevealed(false); setIndex((i) => i + 1); }}
                  className="btn-chunky min-h-[52px] rounded-3xl bg-good font-black px-3 py-3"
                >
                  ✓ {tx(lang, "Kan3refha", "I know it", "Je connais")}
                </button>
              </div>
            )}
          </div>
          <div className="flex flex-wrap gap-2 mt-4">
            {queue.map((word) => (
              <span key={word.id} className="bg-paper shadow-card rounded-full px-3 py-1.5 font-extrabold">
                {(state.favoriteReading ?? []).includes(word.id) ? "⭐ " : ""}{word.word}
              </span>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

const CATEGORY_LABELS: Record<SoundCategory, ReadingLocalized> = {
  voyelles: { darija: "Voyelles", english: "Vowels", francais: "Voyelles" },
  nasales: { darija: "Nasales", english: "Nasals", francais: "Nasales" },
  "semi-voyelles": { darija: "Semi-voyelles", english: "Semi-vowels", francais: "Semi-voyelles" },
  consonnes: { darija: "Consonnes", english: "Consonants", francais: "Consonnes" },
  regles: { darija: "Règles", english: "Rules", francais: "Règles" },
};

function buildDecodePractice(seed: number): ReadingExercise[] {
  const rotated = decodedWords.map((_, i) => decodedWords[(i + seed * 13) % decodedWords.length]);
  const exercises: ReadingExercise[] = [];
  rotated.filter((w) => w.silentChunks.length > 0).slice(0, 3).forEach((word, i) => {
    exercises.push({
      id: `decode-silent-${seed}-${i}`,
      kind: "tap-silent",
      prompt: { darija: "9iss lhorof li ma kaytnta9ouch.", english: "Tap the silent letter chunks.", francais: "Touche les lettres muettes." },
      wordId: word.id,
      word: word.word,
      chunks: word.chunks,
      silentChunks: word.silentChunks,
      why: word.meaning,
    });
  });
  rotated.filter((w) => w.syllables.length >= 2).slice(0, 3).forEach((word, i) => {
    const answer = word.syllables.join("-");
    exercises.push({
      id: `decode-syllable-${seed}-${i}`,
      kind: "syllable",
      prompt: { darija: "Kifach kat9ssem lkelma?", english: "How do you split the word?", francais: "Comment couper le mot ?" },
      word: word.word,
      options: [...new Set([answer, word.word, word.chunks.join("-")])],
      answer,
      why: word.meaning,
    });
  });
  rotated.slice(0, 2).forEach((word, i) => {
    const baseOptions = [word, ...rotated.slice(20 + i * 3, 23 + i * 3)].map((w) => w.meaning);
    const options = [...baseOptions.slice(i + 1), ...baseOptions.slice(0, i + 1)];
    exercises.push({
      id: `decode-meaning-${seed}-${i}`,
      kind: "meaning",
      prompt: { darija: "Chnou kat3ni had lkelma?", english: "What does this word mean?", francais: "Que veut dire ce mot ?" },
      word: word.word,
      options,
      answerIndex: options.indexOf(word.meaning),
      why: word.meaning,
    });
  });
  rotated
    .filter((word) => word.chunks.some((chunk) => readingSounds.some((sound) => sound.category !== "regles" && sound.spellings.some((x) => x.spelling.toLowerCase() === chunk.toLowerCase()))))
    .slice(0, 2)
    .forEach((word, i) => {
      const chunk = word.chunks.find((c) =>
        readingSounds.some((sound) => sound.category !== "regles" && sound.spellings.some((x) => x.spelling.toLowerCase() === c.toLowerCase())),
      )!;
      const owner = readingSounds.find(
        (sound) => sound.category !== "regles" && sound.spellings.some((x) => x.spelling.toLowerCase() === chunk.toLowerCase()),
      )!;
      const options = [...new Set([owner.ipa, "[i]", "[a]", "[u]", "[o]"])].slice(0, 4);
      exercises.push({
        id: `decode-sound-${seed}-${i}`,
        kind: "choose-sound",
        prompt: {
          darija: "Chnou ssout dyal lhorof lmlawwnin?",
          english: "What sound do the highlighted letters make?",
          francais: "Quel son font les lettres en couleur ?",
        },
        word: word.word,
        highlight: chunk,
        options: [...options.slice(i + 1), ...options.slice(0, i + 1)],
        answer: owner.ipa,
        why: owner.attention,
      });
    });
  return exercises;
}

export function ReadingSection({
  lang,
  state,
  onExit,
  onToggleFavorite,
  onReadingResult,
  onMistake,
  onFinishUnit,
  onFinishText,
  onFinishGame,
  initialMode,
  onDecoderHistory,
}: ReadingProps) {
  const [mode, setMode] = useState<Mode>(initialMode ?? "hub");
  const [unitId, setUnitId] = useState(readingUnits[0].id);
  const [soundId, setSoundId] = useState(readingSounds[0].id);
  const [passageId, setPassageId] = useState(readingPassages[0].id);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<SoundCategory | "all">("all");
  const [decodeLevel, setDecodeLevel] = useState<0 | 1 | 2 | 3>(0);
  const [selectedDecodeId, setSelectedDecodeId] = useState(decodedWords[0].id);
  const [decodePracticeSeed, setDecodePracticeSeed] = useState<number | null>(null);
  const [game, setGame] = useState<"hub" | "flash" | "odd" | "pairs">("hub");
  const [showAllLevels, setShowAllLevels] = useState(false);
  const lvl = currentLevel(state);
  const levelBar = (shown: number, total: number) => (
    <div className="flex items-center gap-2 mt-3 flex-wrap">
      <span className="rounded-full text-white font-black px-3 py-1.5" style={{ backgroundColor: LEVEL_META[lvl].color }}>{lvl}</span>
      <span className="font-bold text-ink/70 flex-1 text-sm">{shown}/{total}</span>
      <button type="button" aria-pressed={showAllLevels} onClick={() => setShowAllLevels(!showAllLevels)}
        className={`pressable rounded-full px-4 py-2 min-h-[44px] font-extrabold text-sm ${showAllLevels ? "bg-ink text-cream" : "bg-paper shadow-card"}`}>
        {showAllLevels ? tx(lang, `Ghir ${lvl}`, `Only ${lvl}`, `Seulement ${lvl}`) : tx(lang, "Chouf kolchi", "Show all levels", "Tous les niveaux")}
      </button>
    </div>
  );

  const unit = readingUnits.find((u) => u.id === unitId) ?? readingUnits[0];
  const sound = soundById[soundId] ?? readingSounds[0];
  const passage = readingPassages.find((p) => p.id === passageId) ?? readingPassages[0];
  const selectedDecode = decodedById[selectedDecodeId] ?? decodedWords[0];
  const due = readingDueIds(state);
  const doneUnits = readingUnits.filter((u) => state.readingUnits?.[u.id]?.done).length;
  const q = normalizeFr(query);

  const openSound = (id: string) => {
    setSoundId(id);
    setMode("sound");
    window.scrollTo({ top: 0 });
  };
  const backHub = () => {
    setMode("hub");
    setQuery("");
    window.scrollTo({ top: 0 });
  };

  if (mode === "universal") {
    return (
      <div className="pb-10 min-w-0">
        <button type="button" onClick={backHub} className="font-black text-ink/70 text-lg min-h-[44px]">
          ← {tx(lang, "Apprendre à lire", "Learn to read", "Apprendre à lire")}
        </button>
        <div className="mt-2">
          <UniversalDecoder
            lang={lang}
            history={state.decoderHistory ?? []}
            favorites={state.favoriteReading ?? []}
            onHistory={(entry) => onDecoderHistory?.(entry)}
            onToggleFavorite={onToggleFavorite}
            onMistake={onMistake}
            onFinishGame={onFinishGame}
          />
        </div>
      </div>
    );
  }
  if (mode === "unit") {
    return (
      <UnitPlayer
        unit={unit}
        lang={lang}
        onBack={() => setMode("path")}
        onOpenSound={openSound}
        onMistake={onMistake}
        onReadingResult={onReadingResult}
        onFinish={(result) => onFinishUnit(unit.id, result)}
      />
    );
  }
  if (mode === "sound") {
    return <SoundDetail sound={sound} lang={lang} onBack={() => setMode("sounds")} onOpenSound={openSound} />;
  }
  if (mode === "text") {
    return (
      <PassagePlayer
        passage={passage}
        lang={lang}
        level={currentLevel(state)}
        onBack={() => setMode("texts")}
        onMistake={onMistake}
        onFinish={(result) => onFinishText(passage.id, result)}
      />
    );
  }
  if (mode === "favorites") {
    return (
      <FavoritesReview
        lang={lang}
        state={state}
        onBack={backHub}
        onToggleFavorite={onToggleFavorite}
        onReadingResult={onReadingResult}
      />
    );
  }
  if (mode === "games") {
    if (game === "flash") {
      return (
        <FlashGame
          lang={lang}
          onExit={() => setGame("hub")}
          onMistake={onMistake}
          onReadingResult={onReadingResult}
          onFinish={(result) => onFinishGame("reading-flash", result)}
        />
      );
    }
    if (game === "pairs") {
      return (
        <MinimalPairGame
          lang={lang}
          onExit={() => setGame("hub")}
          onMistake={onMistake}
          onReadingResult={onReadingResult}
          onFinish={(result) => onFinishGame("reading-minimal-pairs", result)}
        />
      );
    }
    if (game === "odd") {
      const exercises = readingUnits.flatMap((u) => u.exercises.filter((e) => e.kind === "odd-one")).slice(0, 8);
      return (
        <ExercisePlayer
          exercises={exercises}
          lang={lang}
          color="#C2187A"
          onExit={() => setGame("hub")}
          onMistake={onMistake}
          onReadingResult={onReadingResult}
          onFinish={(result) => onFinishGame("reading-odd-one", result)}
        />
      );
    }
    return (
      <div className="pb-10">
        <button type="button" onClick={backHub} className="font-black text-ink/70 text-lg min-h-[44px]">← {tx(lang, "Apprendre à lire", "Learn to read", "Apprendre à lire")}</button>
        <h2 className="text-3xl font-black mt-2">🎮 {tx(lang, "Jeux dyal l9raya", "Reading fluency games", "Jeux de lecture")}</h2>
        <div className="grid gap-3 mt-5">
          {[
            ["flash", "⚡", tx(lang, "Kelma flash (1 seconde)", "Flash word (1 second)", "Mot flash (1 seconde)"), tx(lang, "Chouf lkelma kamla w tfekker lma3na.", "See the whole word and recall its meaning.", "Vois le mot entier et rappelle le sens.")],
            ["odd", "🔎", tx(lang, "Lkelma lghariba", "Odd one out", "Le mot différent"), tx(lang, "L9a lkelma li ma fiha-ch nafs ssout.", "Find the word without the same sound.", "Trouve le mot sans le même son.")],
            ["pairs", "👂", tx(lang, "Paires minimales", "Minimal pairs", "Paires minimales"), tx(lang, "Dessus/dessous, poisson/poison, tu/tout…", "Dessus/dessous, poisson/poison, tu/tout…", "Dessus/dessous, poisson/poison, tu/tout…")],
          ].map(([id, emoji, title, detail]) => (
            <button key={id} type="button" onClick={() => setGame(id as typeof game)} className="btn-chunky text-left bg-paper rounded-3xl shadow-card p-4 min-h-[92px]">
              <span className="text-4xl">{emoji}</span>
              <div className="font-black text-xl mt-1">{title}</div>
              <div className="font-semibold text-ink/70">{detail}</div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  const header = (
    <>
      <button type="button" onClick={mode === "hub" ? onExit : backHub} className="font-black text-ink/70 text-lg min-h-[44px]">
        ← {mode === "hub" ? tx(lang, "Accueil", "Home", "Accueil") : tx(lang, "Apprendre à lire", "Learn to read", "Apprendre à lire")}
      </button>
    </>
  );

  if (mode === "path") {
    return (
      <div className="pb-10 min-w-0">
        {header}
        <h2 className="text-3xl font-black mt-2">🗺️ {tx(lang, "Parcours dyal l9raya", "Reading path", "Parcours de lecture")}</h2>
        <p className="font-semibold text-ink/70 mt-1">
          {doneUnits}/12 {tx(lang, "unités salaw", "units done", "unités terminées")} · {tx(lang, "kammel unité bach t7ell li ba3dha", "finish a unit to unlock the next", "finis une unité pour ouvrir la suivante")}
        </p>
        {levelBar(showAllLevels ? readingUnits.length : readingUnits.filter((_, i) => readingUnitLevel(i) === lvl).length, readingUnits.length)}
        <div className="grid gap-3 mt-5">
          {readingUnits.map((u, i) => ({ u, i })).filter(({ i }) => showAllLevels || readingUnitLevel(i) === lvl).map(({ u, i }) => {
            const progress = state.readingUnits?.[u.id];
            const locked = i > 0 && !state.readingUnits?.[readingUnits[i - 1].id]?.done;
            return (
              <button
                key={u.id}
                type="button"
                disabled={locked}
                onClick={() => { setUnitId(u.id); setMode("unit"); window.scrollTo({ top: 0 }); }}
                className="btn-chunky text-left bg-paper rounded-3xl shadow-card p-4 min-h-[104px] disabled:opacity-55"
              >
                <div className="flex items-start gap-3">
                  <span className="text-4xl shrink-0">{locked ? "🔒" : u.emoji}</span>
                  <span className="flex-1 min-w-0">
                    <span className="block font-black text-lg break-words">{i + 1}. {u.titleFr}{" "}
                      <span className="text-[11px] rounded-full text-white px-2 py-0.5 align-middle" style={{ backgroundColor: LEVEL_META[readingUnitLevel(i)].color }}>{readingUnitLevel(i)}</span>
                    </span>
                    <span className="block font-semibold text-ink/70 break-words">{L(lang, u.title)}</span>
                    <span className="block font-bold text-ink/65 text-sm mt-1">
                      {u.exercises.length} {tx(lang, "tamarin", "exercises", "exercices")}
                      {progress?.done ? ` · ${progress.best}%` : ""}
                    </span>
                  </span>
                  {progress?.done && <Stars n={progress.stars ?? starsForScore(progress.best)} size="text-base" />}
                </div>
                <div className="mt-3">
                  <ProgressBar value={progress?.done ? progress.best / 100 : 0} color={u.color} height={10} />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  if (mode === "sounds") {
    const shown = readingSounds.filter((s) => {
      if (category !== "all" && s.category !== category) return false;
      if (!q) return true;
      return normalizeFr(`${s.ipa} ${s.label} ${s.spellings.map((x) => `${x.spelling} ${x.examples.join(" ")}`).join(" ")}`).includes(q);
    });
    return (
      <div className="pb-10 min-w-0">
        {header}
        <h2 className="text-3xl font-black mt-2">🗺️ {tx(lang, "Carte des sons", "Sound map", "Carte des sons")}</h2>
        <p className="font-semibold text-ink/70 mt-1">
          {readingCounts.sounds} {tx(lang, "aswat w règles", "sounds & rules", "sons et règles")} · {readingCounts.spellings} {tx(lang, "ktabat", "spellings", "écritures")} · {readingCounts.spellingExamples} {tx(lang, "amtila", "examples", "exemples")}
        </p>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={tx(lang, "9alleb: eau, nasal, ch, beau…", "Search: eau, nasal, ch, beau…", "Chercher : eau, nasal, ch, beau…")}
          aria-label={tx(lang, "9alleb f aswat", "Search sounds", "Chercher un son")}
          className="mt-4 w-full rounded-2xl border-[3px] border-ink/15 bg-paper px-4 py-3 font-bold text-base outline-none focus:border-sky2"
        />
        <div className="flex gap-2 mt-3 overflow-x-auto no-scrollbar pb-1">
          {(["all", "voyelles", "nasales", "semi-voyelles", "consonnes", "regles"] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`shrink-0 rounded-full px-4 py-2 font-extrabold min-h-[44px] ${category === cat ? "bg-ink text-cream" : "bg-paper text-ink/70 shadow-card"}`}
            >
              {cat === "all" ? tx(lang, "Kollchi", "All", "Tout") : L(lang, CATEGORY_LABELS[cat])}
            </button>
          ))}
        </div>
        <div className="grid sm:grid-cols-2 gap-3 mt-4">
          {shown.map((s) => (
            <button key={s.id} type="button" onClick={() => openSound(s.id)} className="btn-chunky text-left bg-paper rounded-3xl shadow-card p-4 min-h-[112px]">
              <div className="font-black text-2xl break-words">{s.ipa}</div>
              <div className="font-black break-words">{s.label}</div>
              <div className="font-semibold text-ink/70 break-words">{L(lang, s.respelling)}</div>
              <div className="font-bold text-ink/65 text-sm mt-1 break-words">{s.spellings.map((x) => x.spelling).join(" · ")}</div>
            </button>
          ))}
        </div>
        {shown.length === 0 && <p className="font-bold text-ink/70 text-center py-8">🦊 {tx(lang, "Ma l9ina walo.", "Nothing found.", "Rien trouvé.")}</p>}
      </div>
    );
  }

  if (mode === "decode") {
    if (decodePracticeSeed !== null) {
      return (
        <ExercisePlayer
          exercises={buildDecodePractice(decodePracticeSeed)}
          lang={lang}
          color="#118AB2"
          onExit={() => setDecodePracticeSeed(null)}
          onMistake={onMistake}
          onReadingResult={onReadingResult}
          onFinish={(result) => {
            setDecodePracticeSeed(null);
            onFinishGame("reading-decode-practice", result);
          }}
        />
      );
    }
    const shown = decodedWords.filter((w) => {
      if (decodeLevel !== 0 && w.level !== decodeLevel) return false;
      if (!q) return true;
      return normalizeFr(`${w.word} ${w.meaning.darija} ${w.meaning.english} ${w.meaning.francais}`).includes(q);
    });
    const favorite = (state.favoriteReading ?? []).includes(selectedDecode.id);
    return (
      <div className="pb-10 min-w-0">
        {header}
        <h2 className="text-3xl font-black mt-2">🔎 {tx(lang, "Décodeur dyal lkalemat", "Word decoder", "Décodeur de mots")}</h2>
        <p className="font-semibold text-ink/70 mt-1">
          {decodedWords.length} {tx(lang, "kalemat mqassmin l chunks, syllabes, skatin w nasal.", "words split into chunks, syllables, silent and nasal parts.", "mots coupés en morceaux, syllabes, muets et nasaux.")}
        </p>
        <div className="bg-paper rounded-4xl shadow-card p-4 sm:p-5 mt-4">
          <div className="flex items-start gap-3">
            <div className="flex-1 min-w-0">
              <DecodedDisplay
                word={selectedDecode}
                lang={lang}
                large
                onChunk={(chunk) => {
                  const owner = readingSounds.find((s) => s.spellings.some((x) => x.spelling.toLowerCase() === chunk.toLowerCase()));
                  if (owner) openSound(owner.id);
                }}
              />
            </div>
            <button
              type="button"
              aria-label="Favorite"
              onClick={() => onToggleFavorite(selectedDecode.id)}
              className={`text-3xl min-w-[48px] min-h-[48px] ${favorite ? "" : "opacity-30 grayscale"}`}
            >
              ⭐
            </button>
          </div>
          <p className="font-bold text-ink/65 text-sm mt-3">
            {tx(lang, "9iss chunk bach tchouf ssout dyalo f carte des sons.", "Tap a chunk to open its sound card.", "Touche un morceau pour ouvrir son son.")}
          </p>
          <ChunkyButton className="w-full mt-4" color="#118AB2" onClick={() => setDecodePracticeSeed(Math.floor(Math.random() * 20) + 1)}>
            ▶️ {tx(lang, "Tamarin décodage", "Decoding practice", "Exercices de décodage")}
          </ChunkyButton>
        </div>

        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={tx(lang, "9alleb 3la kelma…", "Search a word…", "Chercher un mot…")}
          aria-label={tx(lang, "9alleb 3la kelma", "Search a word", "Chercher un mot")}
          className="mt-4 w-full rounded-2xl border-[3px] border-ink/15 bg-paper px-4 py-3 font-bold text-base outline-none focus:border-sky2"
        />
        <div className="flex gap-2 mt-3 overflow-x-auto no-scrollbar pb-1">
          {([0, 1, 2, 3] as const).map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => setDecodeLevel(level)}
              className={`shrink-0 rounded-full px-4 py-2 font-extrabold min-h-[44px] ${decodeLevel === level ? "bg-ink text-cream" : "bg-paper text-ink/70 shadow-card"}`}
            >
              {level === 0 ? tx(lang, "Kollchi", "All", "Tout") : `${tx(lang, "Niveau", "Level", "Niveau")} ${level}`}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-4">
          {shown.slice(0, 90).map((word) => (
            <button
              key={word.id}
              type="button"
              onClick={() => { setSelectedDecodeId(word.id); window.scrollTo({ top: 0 }); }}
              className={`btn-chunky min-h-[56px] rounded-3xl px-3 py-3 font-black break-words ${word.id === selectedDecode.id ? "bg-bubble border-2 border-sky2" : "bg-paper shadow-card"}`}
            >
              {word.word}
              {(state.favoriteReading ?? []).includes(word.id) ? " ⭐" : ""}
            </button>
          ))}
        </div>
        {shown.length > 90 && (
          <p className="font-bold text-ink/65 text-center mt-3">
            {tx(lang, "Sta3mel recherche bach tchouf lba9i.", "Use search to see the rest.", "Utilise la recherche pour voir la suite.")}
          </p>
        )}
      </div>
    );
  }

  if (mode === "homophones") {
    const shown = homophoneGroups.filter((group) => !q || normalizeFr(group.forms.map((f) => f.word).join(" ")).includes(q));
    return (
      <div className="pb-10 min-w-0">
        {header}
        <h2 className="text-3xl font-black mt-2">👯 {tx(lang, "Homophones", "Homophones", "Homophones")}</h2>
        <p className="font-semibold text-ink/70 mt-1">
          {tx(lang, "Nafs ssout, ktaba w ma3na mkhtalfin.", "Same sound, different spelling and meaning.", "Même son, écriture et sens différents.")}
        </p>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={tx(lang, "9alleb: verre, mer, pain…", "Search: verre, mer, pain…", "Chercher : verre, mer, pain…")}
          aria-label="Search homophones"
          className="mt-4 w-full rounded-2xl border-[3px] border-ink/15 bg-paper px-4 py-3 font-bold text-base outline-none focus:border-sky2"
        />
        <div className="grid gap-3 mt-4">
          {shown.map((group) => (
            <div key={group.id} className="bg-paper rounded-3xl shadow-card p-4">
              <div className="font-black text-xl break-words">{group.forms.map((f) => f.word).join(" / ")} <span className="text-ink/65">{group.ipa}</span></div>
              <div className="grid gap-2 mt-3">
                {group.forms.map((form) => (
                  <div key={form.word} className="bg-bubble rounded-2xl px-3 py-2">
                    <span className="font-black">{form.word}</span>
                    <span className="font-semibold text-ink/75"> — {L(lang, form.meaning)}</span>
                  </div>
                ))}
              </div>
              <p className="font-semibold text-ink/70 mt-3">💡 {L(lang, group.note)}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (mode === "pieges") {
    const shown = trickyWords.filter((word) => !q || normalizeFr(`${word.word} ${word.meaning.darija} ${word.meaning.english} ${word.meaning.francais}`).includes(q));
    return (
      <div className="pb-10 min-w-0">
        {header}
        <h2 className="text-3xl font-black mt-2">🪤 {tx(lang, "Mots pièges", "Tricky words", "Mots pièges")}</h2>
        <p className="font-semibold text-ink/70 mt-1">
          {trickyWords.length} {tx(lang, "kalemat li lktaba dyalhom katkhada3. Star ⭐ li s3ab 3lik.", "words whose spelling tricks you. Star ⭐ the hard ones.", "mots dont l'écriture trompe. Mets ⭐ sur les difficiles.")}
        </p>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={tx(lang, "9alleb: femme, oignon, plus…", "Search: femme, oignon, plus…", "Chercher : femme, oignon, plus…")}
          aria-label="Search tricky words"
          className="mt-4 w-full rounded-2xl border-[3px] border-ink/15 bg-paper px-4 py-3 font-bold text-base outline-none focus:border-sky2"
        />
        <div className="grid gap-3 mt-4">
          {shown.map((word) => {
            const decoded = fallbackDecode(word.word);
            const favorite = (state.favoriteReading ?? []).includes(word.id);
            return (
              <div key={word.id} className="bg-paper rounded-3xl shadow-card p-4">
                <div className="flex items-start gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="font-black text-2xl break-words">{word.word} <span className="text-ink/65 text-lg">{word.ipa}</span></div>
                    <DecodedDisplay word={{ ...decoded, meaning: word.meaning }} lang={lang} />
                    <p className="font-semibold text-ink/75 mt-2">💡 {L(lang, word.why)}</p>
                  </div>
                  <button
                    type="button"
                    aria-label="Favorite"
                    onClick={() => onToggleFavorite(word.id)}
                    className={`text-3xl min-w-[48px] min-h-[48px] ${favorite ? "" : "opacity-30 grayscale"}`}
                  >
                    ⭐
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (mode === "texts") {
    return (
      <div className="pb-10 min-w-0">
        {header}
        <h2 className="text-3xl font-black mt-2">🗣️ {tx(lang, "9ra b sout 3ali", "Read aloud", "Lire à voix haute")}</h2>
        <p className="font-semibold text-ink/70 mt-1">
          {tx(lang, "Textes mn hayatak: CV, RER, marché, banque, Khaoula. Nta kat9ra, l'app katwrik.", "Texts from your life: CV, RER, market, bank, Khaoula. You read, the app guides.", "Des textes de ta vie. Tu lis, l'app te guide.")}
        </p>
        {levelBar(showAllLevels ? readingPassages.length : readingPassages.filter((_, i) => passageLevel(i) === lvl).length, readingPassages.length)}
        <div className="grid sm:grid-cols-2 gap-3 mt-5">
          {(showAllLevels ? sortByLevel(readingPassages.map((p, i) => ({ p, i })), (x) => passageLevel(x.i), lvl)
            : readingPassages.map((p, i) => ({ p, i })).filter(({ i }) => passageLevel(i) === lvl)).map(({ p, i }) => {
            const progress = state.readingTexts?.[p.id];
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => { setPassageId(p.id); setMode("text"); window.scrollTo({ top: 0 }); }}
                className="btn-chunky text-left bg-paper rounded-3xl shadow-card p-4 min-h-[112px]"
              >
                <span className="text-4xl">{p.emoji}</span>
                <div className="font-black text-lg mt-2 break-words">{p.titleFr}{" "}
                  <span className="text-[11px] rounded-full text-white px-2 py-0.5 align-middle" style={{ backgroundColor: LEVEL_META[passageLevel(i)].color }}>{passageLevel(i)}</span>
                </div>
                <div className="font-semibold text-ink/70 break-words">{L(lang, p.title)}</div>
                <div className="font-bold text-ink/65 text-sm mt-1">
                  {tx(lang, "Niveau", "Level", "Niveau")} {p.level}
                  {progress?.done ? ` · ✓ ${progress.best}%${progress.bestWpm ? ` · ${progress.bestWpm} mots/min` : ""}` : ""}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="pb-10 min-w-0">
      {header}
      <div className="rounded-4xl p-4 sm:p-5 text-white mt-2" style={{ backgroundColor: "#118AB2" }}>
        <div className="text-6xl">📖</div>
        <h2 className="text-3xl sm:text-4xl font-black mt-2 break-words">
          {tx(lang, "Apprendre à lire · Nt3allem n9ra", "Learn to read French", "Apprendre à lire")}
        </h2>
        <p className="font-bold text-white/90 mt-2">
          {tx(
            lang,
            "Lfrançais ma kayt9rach harf b harf: kayt9ra b groupes. Eau = [o], ain = nasal, ill = [j], w bzaf dyal lhorof skatine.",
            "French is not read letter by letter: it is read in groups. Eau = [o], ain = nasal, ill = [j], and many letters are silent.",
            "Le français se lit par groupes : eau = [o], ain = nasal, ill = [j], et beaucoup de lettres sont muettes.",
          )}
        </p>
        <div className="flex flex-wrap gap-2 mt-4">
          <span className="bg-white/20 rounded-full px-3 py-1.5 font-black">{readingCounts.sounds} {tx(lang, "aswat/règles", "sounds/rules", "sons/règles")}</span>
          <span className="bg-white/20 rounded-full px-3 py-1.5 font-black">{readingCounts.decoded} {tx(lang, "kalemat décodées", "decoded words", "mots décodés")}</span>
          <span className="bg-white/20 rounded-full px-3 py-1.5 font-black">{readingCounts.tricky} {tx(lang, "mots pièges", "tricky words", "mots pièges")}</span>
          <span className="bg-white/20 rounded-full px-3 py-1.5 font-black">{doneUnits}/12 {tx(lang, "unités", "units", "unités")}</span>
          {due.length > 0 && <span className="bg-sun text-[#1E2A32] rounded-full px-3 py-1.5 font-black">⏰ {due.length} due</span>}
        </div>
      </div>

      <div className="mt-4">
        <UniversalDecoder
          lang={lang}
          history={state.decoderHistory ?? []}
          favorites={state.favoriteReading ?? []}
          onHistory={(entry) => onDecoderHistory?.(entry)}
          onToggleFavorite={onToggleFavorite}
          onMistake={onMistake}
          onFinishGame={onFinishGame}
        />
      </div>

      <div className="bg-bubble rounded-3xl p-4 mt-4 font-semibold text-ink/85">
        🔊 {tx(
          lang,
          "Bla sout fake: nta kat9ra b soutek, w l'app katwrik chunks, skatin, nasal w liaisons.",
          "No fake voice: you read aloud, the app shows chunks, silent letters, nasals and liaisons.",
          "Pas de fausse voix : tu lis à voix haute, l'app montre les morceaux, les muets, les nasaux et les liaisons.",
        )}
      </div>

      <div className="grid sm:grid-cols-2 gap-3 mt-5">
        {[
          ["path", "🗺️", tx(lang, "Parcours 12 unités", "12-unit path", "Parcours 12 unités"), tx(lang, "Mn horof sahlin l phrases kamlin, b locks w stars.", "From simple letters to full sentences, with locks and stars.", "Des lettres simples aux phrases, avec étoiles.")],
          ["sounds", "🎵", tx(lang, "Carte des sons", "Sound map", "Carte des sons"), tx(lang, "Koll ssout w koll lktabat dyalo: beau/faux/mot = [o].", "Every sound and all its spellings: beau/faux/mot = [o].", "Chaque son et toutes ses écritures.")],
          ["decode", "🔎", tx(lang, "Décodeur", "Word decoder", "Décodeur"), tx(lang, "Château = ch·â·t·eau. Skatin b gris, nasal b khatt.", "Château = ch·â·t·eau. Silent in grey, nasal underlined.", "Château = ch·â·t·eau. Muets en gris, nasaux soulignés.")],
          ["homophones", "👯", tx(lang, "Homophones", "Homophones", "Homophones"), tx(lang, "Verre/vert/vers, mer/mère/maire, pain/pin…", "Verre/vert/vers, mer/mère/maire, pain/pin…", "Verre/vert/vers, mer/mère/maire…")],
          ["pieges", "🪤", tx(lang, "Mots pièges", "Tricky words", "Mots pièges"), tx(lang, "Femme, oignon, monsieur, plus, tous, fils…", "Femme, oignon, monsieur, plus, tous, fils…", "Femme, oignon, monsieur, plus, tous…")],
          ["texts", "🗣️", tx(lang, "9ra b sout 3ali", "Read aloud", "Lire à voix haute"), tx(lang, "12 textes b timer, WPM w question dyal lfhem.", "12 texts with timer, WPM and comprehension question.", "12 textes avec minuteur et question.")],
          ["games", "🎮", tx(lang, "Jeux dyal fluency", "Fluency games", "Jeux de fluidité"), tx(lang, "Flash word, odd-one-out, paires minimales.", "Flash word, odd-one-out, minimal pairs.", "Mot flash, mot différent, paires minimales.")],
          ["favorites", "⭐", tx(lang, "Kalemat s3iba dyali", "My tricky words", "Mes mots difficiles"), tx(lang, "Favorites + SRS review queue.", "Favorites + SRS review queue.", "Favoris + révision SRS.")],
        ].map(([target, emoji, title, detail]) => (
          <button
            key={target}
            type="button"
            onClick={() => { setMode(target as Mode); setQuery(""); window.scrollTo({ top: 0 }); }}
            className="btn-chunky text-left bg-paper rounded-3xl shadow-card p-4 min-h-[112px]"
          >
            <span className="text-4xl">{emoji}</span>
            <div className="font-black text-xl mt-1 break-words">{title}</div>
            <div className="font-semibold text-ink/70 break-words">{detail}</div>
          </button>
        ))}
      </div>

      <div className="bg-paper rounded-4xl shadow-card p-4 sm:p-5 mt-5">
        <h3 className="font-black text-xl">{tx(lang, "Exemple: kifach t9ra «beaucoup»?", "Example: how to read “beaucoup”?", "Exemple : comment lire « beaucoup » ?")}</h3>
        <div className="mt-3">
          <DecodedDisplay word={fallbackDecode("beaucoup")} lang={lang} large />
        </div>
        <p className="font-semibold text-ink/75 mt-3">
          {tx(
            lang,
            "B + eau [o] + c + ou [u], w p skat. Ma t9rach b-e-a-u-c-o-u-p harf b harf.",
            "B + eau [o] + c + ou [u], silent p. Do not read b-e-a-u-c-o-u-p letter by letter.",
            "B + eau [o] + c + ou [u], p muet. Ne lis pas lettre par lettre.",
          )}
        </p>
      </div>
    </div>
  );
}
