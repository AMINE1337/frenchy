"use client";

import { useEffect, useRef, useState } from "react";
import { trioSentences } from "../data/verb-master";
import type { AnimeReward, AnimeSessionResult } from "../lib/anime-city";
import { darijaAr } from "../lib/darija-ar";
import {
  USINE_DISTRICT_ID, USINE_EXTRA_SECONDS, USINE_LEVELS, USINE_MACHINE_BOLTS,
  USINE_MAX_CHARGES, USINE_MAX_RETRIES, USINE_SLOW_ROUNDS, USINE_SPECIALS,
  USINE_SPECIAL_META, USINE_STORAGE_KEY, USINE_TENSE_META, USINE_WRONG_WHY,
  applyUsineShift, buildUsineRetry, buildUsineSession, emptyUsineProgress,
  isUsineLevelUnlocked, mergeUsineProgress, usineBeltSeconds, usineChargeEarned,
  usineExampleVerb, usineFrontierLevel, usineLevelById, usineMissions,
  usineTotalStars, usineVerbPool,
  type UsineChoiceKind, type UsineLevel, type UsineProgress, type UsineRound,
  type UsineShiftStats, type UsineSpecial,
} from "../lib/game-usine";
import { loadTop30SoundMuted, playTop30Sound, saveTop30SoundMuted, top30Haptic } from "../lib/top30-sound";
import type { HelpLang } from "../lib/types";

/**
 * Usine des Temps — full Verb Master factory game for Anime City.
 * Level path by verb family + boss, conveyor belt, combo specials, missions,
 * chest/stars. Inline style + Tailwind only; no shared CSS is touched.
 */

export interface GameUsineProps {
  lang: HelpLang;
  today: string;
  onExit: () => void;
  onNext: () => void;
  onClaim: (result: AnimeSessionResult) => AnimeReward;
}

type Screen = "path" | "intro" | "play" | "result";

interface Feedback {
  correct: boolean;
  chosenForm: string | null;
  kind: UsineChoiceKind | null;
  timeout: boolean;
  charged: boolean;
}

interface ShiftResult {
  level: UsineLevel;
  stats: UsineShiftStats;
  stars: number;
  missionsDone: string[];
  newlyDone: string[];
  unlockedNext: boolean;
  won: boolean;
  session: AnimeSessionResult;
}

const LEVEL_DARIJA: Record<string, string> = {
  er: "العائلة السهلة الكبيرة",
  "er-changements": "البداية كتبدل",
  "ir-finir": "عائلة صوت يس",
  "ir-partir": "قصير من بعد طويل",
  re: "بلا نهاية مع هو",
  "etre-auxiliaire": "دار الحركة",
  reflechis: "المراية",
  irreguliers: "النجوم",
  boss: "زعيم الأزمنة",
};
const LEVEL_ENGLISH: Record<string, string> = {
  er: "The big easy family",
  "er-changements": "Stem changes",
  "ir-finir": "The -iss- family",
  "ir-partir": "Short then long",
  re: "No ending for il",
  "etre-auxiliaire": "House of être",
  reflechis: "Mirror verbs",
  irreguliers: "The stars",
  boss: "Boss of tenses",
};

function levelKey(level: UsineLevel): string {
  return level.boss ? "boss" : (level.familyId as string);
}

export function GameUsine({ lang, today, onExit, onNext, onClaim }: GameUsineProps) {
  const say = (darija: string, english: string, francais: string) =>
    lang === "darija" ? darija : lang === "francais" ? francais : english;

  const [screen, setScreen] = useState<Screen>("path");
  const [progress, setProgress] = useState<UsineProgress>(emptyUsineProgress);
  const [muted, setMuted] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [levelId, setLevelId] = useState(USINE_LEVELS[0].id);

  const [queue, setQueue] = useState<UsineRound[]>([]);
  const [index, setIndex] = useState(0);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [shipped, setShipped] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [charges, setCharges] = useState(0);
  const [slowRounds, setSlowRounds] = useState(0);
  const [integrity, setIntegrity] = useState(USINE_MACHINE_BOLTS);
  const [retriesUsed, setRetriesUsed] = useState(0);
  const [correctIds, setCorrectIds] = useState<string[]>([]);
  const [wrongIds, setWrongIds] = useState<string[]>([]);
  const [remainingMs, setRemainingMs] = useState(0);
  const [totalMs, setTotalMs] = useState(1);
  const [hintUsed, setHintUsed] = useState(false);
  const [eliminated, setEliminated] = useState<string | null>(null);
  const [timeUsed, setTimeUsed] = useState(false);
  const [burst, setBurst] = useState(0);
  const [tick, setTick] = useState(0);
  const [result, setResult] = useState<ShiftResult | null>(null);
  const [reward, setReward] = useState<AnimeReward | null>(null);

  const sessionIdRef = useRef("");
  const seedRef = useRef(0);
  const finishedRef = useRef("");
  const answeredRef = useRef("");

  const level = usineLevelById(levelId);
  const round = queue[index] as UsineRound | undefined;
  const frontier = usineFrontierLevel(progress);

  useEffect(() => {
    setMuted(loadTop30SoundMuted());
    try {
      setReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
      const raw = window.localStorage.getItem(USINE_STORAGE_KEY);
      if (raw) setProgress(mergeUsineProgress(JSON.parse(raw)));
    } catch {
      // Own progress is best-effort local storage only.
    }
  }, []);

  const saveProgress = (next: UsineProgress) => {
    setProgress(next);
    try {
      window.localStorage.setItem(USINE_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Best-effort only.
    }
  };

  const toggleMute = () => {
    setMuted((m) => {
      saveTop30SoundMuted(!m);
      return !m;
    });
  };

  /* Belt clock: 100ms ticks move the box, gears, smoke and workers. */
  useEffect(() => {
    const id = window.setInterval(() => {
      setTick((t) => t + 1);
      if (screen === "play" && !feedback) setRemainingMs((ms) => Math.max(0, ms - 100));
    }, screen === "play" ? 100 : 400);
    return () => window.clearInterval(id);
  }, [screen, feedback]);

  useEffect(() => {
    if (screen === "play" && round && !feedback && remainingMs <= 0 && totalMs > 1) {
      submit(null);
    }
    // submit is intentionally read from the current render for this round.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remainingMs, screen, index, feedback]);

  const armBelt = (forLevel: UsineLevel, slow: boolean) => {
    const ms = Math.round(usineBeltSeconds(forLevel, slow) * 1000);
    setTotalMs(ms);
    setRemainingMs(ms);
    setHintUsed(false);
    setEliminated(null);
    setTimeUsed(false);
    setFeedback(null);
  };

  const startShift = (target: UsineLevel) => {
    const seed = Date.now() + Math.floor(Math.random() * 100000);
    seedRef.current = seed;
    sessionIdRef.current = `usine:${target.id}:${seed}`;
    finishedRef.current = "";
    setLevelId(target.id);
    setQueue(buildUsineSession(target.id, { seed }));
    setIndex(0);
    setShipped(0); setCorrect(0); setAnswered(0); setWrong(0);
    setCombo(0); setBestCombo(0); setCharges(0); setSlowRounds(0);
    setIntegrity(USINE_MACHINE_BOLTS); setRetriesUsed(0);
    setCorrectIds([]); setWrongIds([]);
    setResult(null); setReward(null);
    armBelt(target, false);
    setScreen("play");
    playTop30Sound(target.boss ? "event" : "unlock", muted);
  };

  const submit = (chosenForm: string | null) => {
    if (!round || feedback) return;
    const guard = `${sessionIdRef.current}:${index}:${round.id}`;
    if (answeredRef.current === guard) return;
    answeredRef.current = guard;
    const choice = chosenForm ? round.choices.find((c) => c.form === chosenForm) : undefined;
    const isCorrect = !!choice && choice.kind === "correct";
    setAnswered((n) => n + 1);
    if (isCorrect) {
      const nextCombo = combo + 1;
      const charged = usineChargeEarned(combo, nextCombo);
      setCombo(nextCombo);
      setBestCombo((b) => Math.max(b, nextCombo));
      setCorrect((n) => n + 1);
      setShipped((n) => n + 1);
      setCorrectIds((ids) => [...ids, round.itemId]);
      if (charged) setCharges((c) => Math.min(USINE_MAX_CHARGES, c + 1));
      setBurst((b) => b + 1);
      setFeedback({ correct: true, chosenForm, kind: "correct", timeout: false, charged });
      playTop30Sound(charged ? "specialCreate" : nextCombo >= 3 ? "combo" : "match", muted);
      top30Haptic(18, muted);
    } else {
      // Wrong earns nothing, breaks the combo, cracks the machine, and the
      // lesson returns later as a fresh sentence — never this one again.
      setCombo(0);
      setWrong((n) => n + 1);
      setIntegrity((n) => Math.max(0, n - 1));
      setWrongIds((ids) => [...ids, round.itemId]);
      setFeedback({
        correct: false,
        chosenForm,
        kind: choice?.kind ?? null,
        timeout: chosenForm === null,
        charged: false,
      });
      playTop30Sound("invalid", muted);
      top30Haptic([30, 40, 30], muted);
      if (retriesUsed < USINE_MAX_RETRIES) {
        const fresh = buildUsineRetry(level.id, {
          seed: seedRef.current + retriesUsed * 104729 + answered * 37,
          excludeSentenceIds: queue.map((r) => r.id),
          focusTense: round.tense,
        });
        if (fresh) {
          setQueue((q) => [...q, fresh]);
          setRetriesUsed((n) => n + 1);
        }
      }
    }
  };

  const finishShift = () => {
    if (finishedRef.current === sessionIdRef.current) return;
    finishedRef.current = sessionIdRef.current;
    const stats: UsineShiftStats = {
      correct, total: answered, wrong, bestCombo, shipped, target: level.rounds,
    };
    const applied = applyUsineShift(progress, level.id, stats);
    saveProgress(applied.progress);
    const won = shipped >= level.rounds;
    setResult({
      level,
      stats,
      stars: applied.stars,
      missionsDone: applied.missionsDone,
      newlyDone: applied.newlyDone,
      unlockedNext: applied.unlockedNext,
      won,
      session: {
        districtId: USINE_DISTRICT_ID,
        sessionId: sessionIdRef.current,
        correctIds,
        wrongIds,
        correct,
        total: answered,
        bestCombo,
        day: today,
      },
    });
    setReward(null);
    setScreen("result");
    playTop30Sound(won ? "win" : "lose", muted);
  };

  const nextBox = () => {
    playTop30Sound("tap", muted);
    if (shipped >= level.rounds || integrity <= 0 || index + 1 >= queue.length) {
      finishShift();
      return;
    }
    const slow = slowRounds > 0;
    if (slow) setSlowRounds((n) => Math.max(0, n - 1));
    setIndex((i) => i + 1);
    armBelt(level, slow);
  };

  const spendSpecial = (special: UsineSpecial) => {
    if (!round || feedback || charges <= 0) return;
    if (special === "hint" && hintUsed) return;
    if (special === "time" && timeUsed) return;
    if (special === "slow" && slowRounds > 0) return;
    setCharges((c) => Math.max(0, c - 1));
    if (special === "slow") {
      // This box plus the next ones ride a slower belt.
      setRemainingMs((ms) => Math.round(ms * 1.6));
      setTotalMs((ms) => Math.round(ms * 1.6));
      setSlowRounds(USINE_SLOW_ROUNDS - 1);
      playTop30Sound("water", muted);
    } else if (special === "time") {
      setRemainingMs((ms) => ms + USINE_EXTRA_SECONDS * 1000);
      setTotalMs((ms) => ms + USINE_EXTRA_SECONDS * 1000);
      setTimeUsed(true);
      playTop30Sound("power", muted);
    } else {
      setHintUsed(true);
      const wrongChoices = round.choices.filter((c) => c.kind !== "correct");
      const pickAt = Math.abs(round.id.split("").reduce((a, ch) => a + ch.charCodeAt(0), 0)) % wrongChoices.length;
      setEliminated(wrongChoices[pickAt]?.form ?? null);
      playTop30Sound("reveal", muted);
    }
    top30Haptic(12, muted);
  };

  const claimChest = () => {
    if (!result || reward) return;
    playTop30Sound("chestReveal", muted);
    setReward(onClaim(result.session));
  };

  const shellStyle: React.CSSProperties = {
    background: "linear-gradient(180deg,#160a2e 0%,#2b1055 52%,#4a0e4e 100%)",
    color: "#fff",
    boxShadow: "0 18px 44px rgb(43 16 85 / .45)",
  };
  const shellClass =
    "relative flex h-[calc(100dvh-168px)] min-h-0 max-h-[920px] flex-col gap-2 overflow-hidden rounded-[22px] p-2.5 sm:h-[calc(100dvh-132px)] sm:min-h-[540px] sm:gap-2.5 sm:p-3";

  const header = (title: string, back: () => void, backLabel: string) => (
    <div className="flex flex-none items-center gap-2">
      <button
        type="button"
        onClick={back}
        aria-label={backLabel}
        className="flex h-11 w-11 flex-none items-center justify-center rounded-full text-lg font-black"
        style={{ background: "rgb(255 255 255 / .16)" }}
      >
        ←
      </button>
      <div className="min-w-0 flex-1">
        <b className="block truncate text-[17px] leading-tight" lang="fr">{title}</b>
        <span className="block truncate text-[11px] opacity-75">
          {say("معمل الأزمنة", "Tense Factory", "Usine des Temps")} · ★ {usineTotalStars(progress)}/{USINE_LEVELS.length * 3}
          {" "}· 📦 {progress.boxesShipped}
        </span>
      </div>
      <button
        type="button"
        onClick={toggleMute}
        aria-label={muted ? "Sound on" : "Sound off"}
        className="flex h-11 w-11 flex-none items-center justify-center rounded-full text-lg"
        style={{ background: "rgb(255 255 255 / .16)" }}
      >
        {muted ? "🔇" : "🔊"}
      </button>
    </div>
  );

  /* ---------------- level path ---------------- */
  if (screen === "path") {
    return (
      <div className={shellClass} style={shellStyle}>
        {header("Usine des Temps", onExit, say("رجع للمدينة", "Back to city", "Retour à la ville"))}
        <button
          type="button"
          onClick={() => { setLevelId(frontier.id); setScreen("intro"); playTop30Sound("tap", muted); }}
          className="flex flex-none items-center gap-2 rounded-2xl px-3 py-2 text-start"
          style={{ background: "linear-gradient(90deg,#f72585,#7209b7)", boxShadow: "0 4px 0 rgb(0 0 0 / .3)" }}
        >
          <span className="text-2xl" aria-hidden>{frontier.emoji}</span>
          <span className="min-w-0 flex-1">
            <b className="block truncate text-sm">
              {say("مهمة اليوم", "Today's mission", "Mission du jour")} · {today}
            </b>
            <span className="block truncate text-xs opacity-90" dir="auto">
              {say(
                `صيّفط ${frontier.rounds} صندوق في ${LEVEL_DARIJA[levelKey(frontier)]}`,
                `Ship ${frontier.rounds} boxes in ${frontier.titleFr}`,
                `Expédie ${frontier.rounds} boîtes : ${frontier.titleFr}`,
              )}
            </span>
          </span>
          <b aria-hidden>▶</b>
        </button>

        {/* Snake path: 1-2-3, 6-5-4, 7-8-boss — whole map in one viewport */}
        <div
          className="relative grid min-h-0 flex-1 grid-cols-3 content-center gap-2"
          aria-label={say("طريق المستويات", "Level path", "Chemin des niveaux")}
        >
          {[0, 1, 2, 5, 4, 3, 6, 7, 8].map((levelIndex) => {
            const item = USINE_LEVELS[levelIndex];
            const unlocked = isUsineLevelUnlocked(progress, item);
            const stars = progress.stars[item.id] ?? 0;
            const isFrontier = item.id === frontier.id;
            const missionsDone = (progress.missions[item.id] ?? []).length;
            return (
              <button
                key={item.id}
                type="button"
                disabled={!unlocked}
                onClick={() => { setLevelId(item.id); setScreen("intro"); playTop30Sound("tap", muted); }}
                aria-label={`${item.index + 1}. ${item.titleFr}${unlocked ? "" : " 🔒"}`}
                className="relative flex flex-col items-center gap-0.5 rounded-3xl px-1.5 py-2 text-center disabled:opacity-55"
                style={{
                  background: isFrontier
                    ? "linear-gradient(160deg,rgb(255 209 102 / .97),rgb(255 133 0 / .97))"
                    : "rgb(255 255 255 / .12)",
                  color: isFrontier ? "#331a00" : "#fff",
                  boxShadow: isFrontier ? "0 0 24px rgb(255 209 102 / .6)" : "0 4px 0 rgb(0 0 0 / .25)",
                }}
              >
                <span
                  className="flex flex-none items-center justify-center rounded-full font-black"
                  style={{
                    width: item.boss ? 56 : 48,
                    height: item.boss ? 56 : 48,
                    fontSize: item.boss ? 27 : 22,
                    background: unlocked ? item.color : "#3a3350",
                    border: "3px solid rgb(255 255 255 / .8)",
                    transform: isFrontier && !reducedMotion ? `scale(${1 + Math.sin(tick / 3) * 0.05})` : undefined,
                  }}
                  aria-hidden
                >
                  {unlocked ? item.emoji : "🔒"}
                </span>
                <b className="block text-[11px] leading-tight" style={{ minHeight: 26 }} lang="fr">
                  {item.index + 1}. {item.titleFr}
                </b>
                <span className="block max-w-full truncate text-[10px] opacity-85" dir="auto">
                  {say(LEVEL_DARIJA[levelKey(item)], LEVEL_ENGLISH[levelKey(item)], LEVEL_ENGLISH[levelKey(item)])}
                </span>
                <span className="text-[12px] leading-none" aria-label={`${stars} stars`} style={{ color: isFrontier ? "#7a3b00" : "#ffd166" }}>
                  {"★".repeat(stars)}{"☆".repeat(3 - stars)}
                  <span className="opacity-80"> 🎯{missionsDone}/3</span>
                </span>
                {isFrontier && (
                  <span className="absolute -top-2 right-2 rounded-full px-2 py-0.5 text-[10px] font-black" style={{ background: "#e63946", color: "#fff" }}>
                    ▶ {say("دابا", "NOW", "ICI")}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <p className="flex-none text-center text-[11px] leading-snug opacity-80" dir="auto">
          {say(
            "نجمة وحدة كتحل الورشة الجاية. الغلطة ما كتعطي حتى نقطة، وكترجع بجملة جديدة.",
            "One star opens the next workshop. A mistake earns nothing and returns as a fresh sentence.",
            "Une étoile ouvre l'atelier suivant. Une erreur ne rapporte rien et revient en phrase fraîche.",
          )}
        </p>
      </div>
    );
  }

  /* ---------------- level brief ---------------- */
  if (screen === "intro") {
    const example = usineExampleVerb(level);
    const order = ["present", "passeCompose", "imparfait", "futurSimple"] as const;
    const day = trioSentences(example);
    const unlocked = isUsineLevelUnlocked(progress, level);
    return (
      <div className={shellClass} style={shellStyle}>
        {header(level.titleFr, () => setScreen("path"), say("رجع للطريق", "Back to path", "Retour au chemin"))}
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div
            className="rounded-3xl p-3"
            style={{ background: `linear-gradient(135deg,${level.color},rgb(255 255 255 / .14))` }}
          >
            <div className="flex items-center gap-3">
              <span className="text-5xl" aria-hidden>{level.emoji}</span>
              <div className="min-w-0">
                <b className="block text-lg leading-tight" lang="fr">{level.titleFr}</b>
                <span className="text-sm opacity-90" dir="auto">
                  {say(LEVEL_DARIJA[levelKey(level)], LEVEL_ENGLISH[levelKey(level)], LEVEL_ENGLISH[levelKey(level)])}
                </span>
                <span className="block text-[11px] opacity-80">
                  📦 {level.rounds} · ⏱️ {level.beltSeconds}s · {usineVerbPool(level).length} {say("فعل", "verbs", "verbes")}
                  {" "}· ★ {progress.stars[level.id] ?? 0}/3
                </span>
              </div>
            </div>
            <p className="mt-2 text-sm leading-relaxed" dir="auto">
              {say(level.patternDarija, level.patternEnglish, level.patternFrancais)}
            </p>
            {lang === "darija" && <p className="mt-1 text-[11px] opacity-75">{level.patternEnglish}</p>}
          </div>

          <div className="mt-2 rounded-3xl p-3" style={{ background: "rgb(255 255 255 / .12)" }}>
            <b className="text-sm">
              {say("شوف نهار واحد بأربعة أزمنة", "One day in four tenses", "Un jour en quatre temps")}
              {" "}· <span lang="fr">{example.infinitive}</span>
              <span className="font-normal opacity-80" dir="auto"> — {darijaAr(example.darija)}</span>
              <small className="font-normal opacity-70"> · {example.english}</small>
            </b>
            <div className="mt-2 grid gap-1.5">
              {order.map((tense) => {
                const row = day.find((d) => d.tense === tense);
                const meta = USINE_TENSE_META[tense];
                return (
                  <div key={tense} className="flex items-baseline gap-2 rounded-xl px-2.5 py-1.5" style={{ background: "rgb(0 0 0 / .22)" }}>
                    <span aria-hidden>{meta.icon}</span>
                    <span className="min-w-0 flex-1">
                      <b className="block truncate text-[13px]" lang="fr">{row?.sentence}</b>
                      <small className="opacity-75" dir="auto">
                        <span lang="fr">{meta.fr}</span> · {say(meta.darija, meta.english, meta.francais)}
                      </small>
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-2 grid gap-1.5">
            {usineMissions(level).map((mission) => {
              const done = (progress.missions[level.id] ?? []).includes(mission.id);
              return (
                <div key={mission.id} className="flex items-center gap-2 rounded-2xl px-3 py-2 text-sm" style={{ background: "rgb(255 255 255 / .12)" }}>
                  <span aria-hidden>{done ? "✅" : mission.icon}</span>
                  <span className="flex-1" dir="auto">{say(mission.darija, mission.english, mission.francais)}</span>
                </div>
              );
            })}
          </div>
          <p className="mt-2 text-center text-[11px] leading-snug opacity-80" dir="auto">
            {say(
              "كل ثلاثة صحاح ورا بعضهم كتشحن قوة خاصة: بطّأ الحزام، زيد الوقت، ولا تلميح.",
              "Every 3-combo charges a special: slow belt, extra time, or a hint.",
              "Chaque combo de 3 charge un spécial : tapis lent, temps bonus ou indice.",
            )}
          </p>
        </div>
        <button
          type="button"
          disabled={!unlocked}
          onClick={() => startShift(level)}
          className="min-h-[56px] flex-none rounded-2xl text-lg font-black disabled:opacity-50"
          style={{ background: "linear-gradient(90deg,#ffd166,#ff8500)", color: "#331a00", boxShadow: "0 5px 0 #9a3412" }}
        >
          {unlocked
            ? `▶ ${say("بدا الخدمة", "Start the shift", "Commence le service")}`
            : `🔒 ${say("سالي الورشة اللي قبل", "Finish the previous workshop", "Finis l'atelier précédent")}`}
        </button>
      </div>
    );
  }

  /* ---------------- result / chest ---------------- */
  if (screen === "result" && result) {
    const nextLevel = USINE_LEVELS[result.level.index + 1] as UsineLevel | undefined;
    const nextOpen = nextLevel ? isUsineLevelUnlocked(progress, nextLevel) : false;
    return (
      <div className={shellClass} style={shellStyle}>
        {header(result.level.titleFr, () => setScreen("path"), say("رجع للطريق", "Back to path", "Retour au chemin"))}
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-2.5 overflow-y-auto text-center">
          <div className="text-5xl" aria-hidden style={{ transform: reducedMotion ? undefined : `scale(${1 + Math.sin(tick / 3) * 0.06})` }}>
            {result.won ? (result.level.boss ? "👑" : "🏭") : "🔧"}
          </div>
          <h2 className="text-2xl font-black leading-tight" dir="auto">
            {result.won
              ? say("ساليتي الخدمة، الصناديق تصيّفطو", "Shift complete — boxes shipped", "Service terminé, boîtes expédiées")
              : say("الماكينة وقفات، ولكن اللي صح ربحتيه", "Machine stopped — correct boxes still count", "Machine arrêtée, les bonnes boîtes comptent")}
          </h2>
          <div className="text-3xl tracking-[.2em]" aria-label={`${result.stars} stars`} style={{ color: "#ffd166" }}>
            {"★".repeat(result.stars)}{"☆".repeat(3 - result.stars)}
          </div>
          <div className="flex flex-wrap justify-center gap-1.5 text-sm font-bold">
            <span className="rounded-full px-3 py-1" style={{ background: "rgb(255 255 255 / .16)" }}>📦 {result.stats.shipped}/{result.stats.target}</span>
            <span className="rounded-full px-3 py-1" style={{ background: "rgb(255 255 255 / .16)" }}>✓ {result.stats.correct}/{result.stats.total}</span>
            <span className="rounded-full px-3 py-1" style={{ background: "rgb(255 255 255 / .16)" }}>🔥 {result.stats.bestCombo}</span>
            {result.unlockedNext && (
              <span className="rounded-full px-3 py-1" style={{ background: "#06d6a0", color: "#04231a" }}>
                🔓 {say("ورشة جديدة تحلات", "New workshop unlocked", "Nouvel atelier ouvert")}
              </span>
            )}
          </div>
          <div className="grid w-full max-w-sm gap-1.5 text-start">
            {usineMissions(result.level).map((mission) => {
              const done = result.missionsDone.includes(mission.id);
              const fresh = result.newlyDone.includes(mission.id);
              return (
                <div
                  key={mission.id}
                  className="flex items-center gap-2 rounded-2xl px-3 py-2 text-sm"
                  style={{ background: done ? "rgb(6 214 160 / .25)" : "rgb(255 255 255 / .1)", opacity: done ? 1 : 0.65 }}
                >
                  <span aria-hidden>{done ? "✅" : mission.icon}</span>
                  <span className="flex-1" dir="auto">{say(mission.darija, mission.english, mission.francais)}</span>
                  {fresh && <b className="text-xs" style={{ color: "#ffd166" }}>{say("جديدة", "NEW", "NOUVEAU")}</b>}
                </div>
              );
            })}
          </div>
          {!reward ? (
            <button
              type="button"
              onClick={claimChest}
              aria-label={say("افتح الصندوق", "Open the chest", "Ouvre le coffre")}
              className="flex min-h-[104px] w-[min(280px,90%)] flex-col items-center justify-center gap-1 rounded-3xl font-black"
              style={{
                background: "linear-gradient(160deg,#ffd166,#fb8500)",
                color: "#3d2400",
                boxShadow: "0 10px 0 #9a3412,0 0 34px rgb(255 209 102 / .6)",
                transform: reducedMotion ? undefined : `scale(${1 + Math.sin(tick / 2.5) * 0.03})`,
              }}
            >
              <span className="text-5xl" aria-hidden>🎁</span>
              {say("افتح الصندوق", "Open the chest", "Ouvre le coffre")}
            </button>
          ) : (
            <div className="flex flex-wrap justify-center gap-1.5 font-black" aria-live="polite">
              <span className="rounded-full px-3 py-1.5" style={{ background: "rgb(255 255 255 / .16)" }}>+{reward.xp} XP</span>
              <span className="rounded-full px-3 py-1.5" style={{ background: "rgb(255 255 255 / .16)" }}>
                +{reward.coins} {say("عملات", "coins", "pièces")}
              </span>
              <span className="rounded-full px-3 py-1.5" style={{ background: "rgb(255 255 255 / .16)", color: "#ffd166" }}>
                {"★".repeat(reward.stars) || "☆"}
              </span>
              {reward.keys > 0 && (
                <span className="rounded-full px-3 py-1.5" style={{ background: "rgb(255 255 255 / .16)" }}>+{reward.keys} 🔑</span>
              )}
            </div>
          )}
        </div>
        <div className="grid flex-none grid-cols-2 gap-2">
          {nextLevel && nextOpen ? (
            <button
              type="button"
              onClick={() => { setLevelId(nextLevel.id); setScreen("intro"); playTop30Sound("unlock", muted); }}
              className="min-h-[52px] rounded-2xl font-black"
              style={{ background: "linear-gradient(90deg,#ffd166,#ff8500)", color: "#331a00" }}
            >
              ▶ <span lang="fr">{nextLevel.titleFr}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onNext}
              className="min-h-[52px] rounded-2xl font-black"
              style={{ background: "linear-gradient(90deg,#ffd166,#ff8500)", color: "#331a00" }}
            >
              ▶ {say("الحي الجاي", "Next district", "Quartier suivant")}
            </button>
          )}
          <button
            type="button"
            onClick={() => startShift(result.level)}
            className="min-h-[52px] rounded-2xl font-black"
            style={{ background: "rgb(255 255 255 / .16)" }}
          >
            ↺ {say("عاود الخدمة", "Replay shift", "Rejouer")}
          </button>
          <button
            type="button"
            onClick={() => setScreen("path")}
            className="min-h-[48px] rounded-2xl font-bold"
            style={{ background: "rgb(255 255 255 / .12)" }}
          >
            🗺️ {say("طريق الورشات", "Workshop path", "Chemin des ateliers")}
          </button>
          <button
            type="button"
            onClick={onNext}
            className="min-h-[48px] rounded-2xl font-bold"
            style={{ background: "rgb(255 255 255 / .12)" }}
          >
            ▶ {say("الحي الجاي", "Next district", "Quartier suivant")}
          </button>
        </div>
      </div>
    );
  }

  /* ---------------- play: conveyor belt ---------------- */
  if (!round) {
    return (
      <div className={shellClass} style={shellStyle}>
        {header(level.titleFr, () => setScreen("path"), say("رجع للطريق", "Back to path", "Retour au chemin"))}
        <div className="flex flex-1 items-center justify-center">
          <button
            type="button"
            onClick={() => startShift(level)}
            className="min-h-[56px] rounded-2xl px-6 font-black"
            style={{ background: "linear-gradient(90deg,#ffd166,#ff8500)", color: "#331a00" }}
          >
            ▶ {say("بدا الخدمة", "Start the shift", "Commence le service")}
          </button>
        </div>
      </div>
    );
  }

  const meta = USINE_TENSE_META[round.tense];
  const beltProgress = feedback?.correct
    ? 1
    : Math.max(0, Math.min(1, 1 - remainingMs / Math.max(1, totalMs)));
  const secondsLeft = Math.ceil(remainingMs / 1000);
  const phase = reducedMotion ? 0 : tick;
  const willFinish = shipped >= level.rounds || integrity <= 0 || index + 1 >= queue.length;
  const hintText = say(meta.hintDarija, meta.hintEnglish, meta.hintFrancais);

  return (
    <div className={shellClass} style={shellStyle}>
      {header(level.titleFr, () => setScreen("path"), say("رجع للطريق", "Back to path", "Retour au chemin"))}

      {/* HUD */}
      <div className="flex flex-none items-center gap-1.5 text-[13px] font-black">
        <span className="rounded-full px-2.5 py-1" style={{ background: "rgb(255 255 255 / .16)" }}>
          📦 {shipped}/{level.rounds}
        </span>
        <span
          className="rounded-full px-2.5 py-1"
          style={{
            background: combo >= 3 ? "#ff8500" : "rgb(255 255 255 / .16)",
            transform: reducedMotion || combo < 3 ? undefined : `scale(${1 + Math.sin(tick / 2) * 0.07})`,
          }}
        >
          🔥 {combo}
        </span>
        <span className="rounded-full px-2.5 py-1" style={{ background: charges > 0 ? "#ffd166" : "rgb(255 255 255 / .16)", color: charges > 0 ? "#331a00" : "#fff" }}>
          ⚡ {"●".repeat(charges)}{"○".repeat(USINE_MAX_CHARGES - charges)}
        </span>
        <span className="ms-auto rounded-full px-2.5 py-1" aria-label={`${integrity} machine bolts`} style={{ background: "rgb(255 255 255 / .16)" }}>
          {"🔩".repeat(integrity)}{"·".repeat(USINE_MACHINE_BOLTS - integrity)}
        </span>
        <span
          className="rounded-full px-2.5 py-1 tabular-nums"
          style={{ background: secondsLeft <= 4 && !feedback ? "#e63946" : "rgb(255 255 255 / .16)" }}
        >
          ⏱️ {feedback ? "—" : secondsLeft}
        </span>
      </div>
      <div className="h-2 flex-none overflow-hidden rounded-full" style={{ background: "rgb(255 255 255 / .2)" }} aria-hidden>
        <div
          className="h-full rounded-full"
          style={{
            width: `${(shipped / level.rounds) * 100}%`,
            background: "linear-gradient(90deg,#06d6a0,#ffd166,#ff5d8f)",
            transition: "width .35s ease",
          }}
        />
      </div>

      {/* Factory scene + conveyor */}
      <section
        className="relative h-[118px] flex-none overflow-hidden rounded-3xl sm:h-[150px]"
        style={{ background: `linear-gradient(180deg,#1b1035 0%,${level.color}55 62%,#12082e 100%)` }}
        aria-label={say("الحزام كيوصل الصندوق للماكينة", "The belt carries the box to the machine", "Le tapis porte la boîte vers la machine")}
      >
        <svg viewBox="0 0 360 154" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
          <circle cx="322" cy="24" r="14" fill="#fff8d6" opacity=".9" />
          <g fill="#12082e" opacity=".85">
            <rect x="0" y="76" width="70" height="78" />
            <rect x="76" y="58" width="52" height="96" />
            <rect x="232" y="66" width="58" height="88" />
            <rect x="18" y="34" width="14" height="48" />
            <rect x="96" y="26" width="14" height="40" />
          </g>
          <g fill="#ffe66d">
            {[12, 34, 88, 108, 244, 266].map((x, i) => (
              <rect key={x} x={x} y={88 + (i % 2) * 18} width="9" height="11" rx="1" opacity={i % 3 === tick % 3 ? 1 : 0.45} />
            ))}
          </g>
          {[0, 1, 2].map((i) => (
            <circle
              key={i}
              cx={25 + ((tick * 2 + i * 26) % 34)}
              cy={28 - ((tick + i * 9) % 18)}
              r={5 + i * 2}
              fill="#ffffff"
              opacity={0.35 - i * 0.08}
            />
          ))}
        </svg>

        {/* workers: Adam, Lina, Nono */}
        <svg
          viewBox="0 0 110 46"
          className="absolute bottom-[30px] left-1 h-10 w-auto"
          style={{ transform: `translateY(${Math.sin(phase / 2.4) * 2.5}px)` }}
          role="img"
          aria-label="Adam, Lina, Nono"
        >
          <circle cx="20" cy="16" r="10" fill="#ffd9b3" />
          <path d="M10 14 Q12 3 20 4 Q29 3 30 15 L25 9 L19 13 L14 8 Z" fill="#263238" />
          <path d="M9 44 Q12 27 20 26 Q29 27 31 44 Z" fill="#4361ee" />
          <circle cx="55" cy="17" r="9" fill="#ffe0c7" />
          <path d="M45 44 Q43 12 55 6 Q67 12 65 44 L60 44 Q61 20 55 16 Q49 20 50 44 Z" fill="#9d4edd" />
          <path d="M47 44 Q50 28 55 27 Q61 28 63 44 Z" fill="#ff5d8f" />
          <path d="M78 12 L84 26 L72 24 Z M102 12 L96 26 L108 24 Z" fill="#fb8500" />
          <circle cx="90" cy="30" r="13" fill="#ff9e2c" />
          <ellipse cx="90" cy="36" rx="7" ry="5" fill="#fff3e0" />
          <circle cx="85" cy="28" r="1.8" fill="#17202a" /><circle cx="95" cy="28" r="1.8" fill="#17202a" />
        </svg>

        {/* travelling box: pronoun + time marker + infinitive */}
        <div
          className="absolute bottom-[40px] w-[124px] rounded-2xl px-2 py-1.5 text-center"
          style={{
            left: `calc(2% + ${beltProgress * 58}%)`,
            background: feedback ? (feedback.correct ? "#06d6a0" : "#e63946") : "#fff3e0",
            color: "#2b123d",
            border: `3px solid ${meta.color}`,
            boxShadow: "0 6px 0 rgb(0 0 0 / .35)",
            transform: `translateY(${Math.sin(phase / 2) * 1.6}px) rotate(${feedback && !feedback.correct ? Math.sin(phase * 1.7) * 3 : Math.sin(phase / 3) * 1.2}deg) scale(${feedback?.correct ? 0.86 : 1})`,
            transition: reducedMotion ? undefined : "left .12s linear, background .2s ease",
            zIndex: 3,
          }}
        >
          <span
            className="inline-block rounded-full px-2 py-0.5 text-[11px] font-black text-white"
            style={{ background: meta.color }}
            lang="fr"
          >
            {meta.icon} {round.marker}
          </span>
          <b className="block truncate text-[15px] leading-tight" lang="fr">
            {round.pronoun} + {round.verb.infinitive}
          </b>
        </div>

        {/* machine / boss */}
        <div className="absolute bottom-[26px] right-1.5 z-[2] flex w-[68px] flex-col items-center">
          {level.boss && (
            <div className="mb-1 w-full" aria-label={`Boss ${level.rounds - shipped}`}>
              <div className="h-2 overflow-hidden rounded-full" style={{ background: "rgb(255 255 255 / .25)" }}>
                <div
                  className="h-full"
                  style={{ width: `${100 - (shipped / level.rounds) * 100}%`, background: "#e63946", transition: "width .35s ease" }}
                />
              </div>
              <span className="block text-center text-[9px] font-black tracking-wide">BOSS</span>
            </div>
          )}
          <div
            className="flex h-[66px] w-full flex-col items-center justify-center rounded-2xl sm:h-[78px]"
            style={{
              background: feedback ? (feedback.correct ? "#0a5c46" : "#6d1020") : "#241243",
              border: `3px solid ${level.color}`,
              boxShadow: feedback?.correct ? "0 0 26px rgb(6 214 160 / .8)" : undefined,
            }}
          >
            <span
              className="text-3xl leading-none"
              aria-hidden
              style={{ transform: `rotate(${phase * (feedback ? 2 : 9)}deg)`, display: "inline-block" }}
            >
              {level.boss ? "👑" : "⚙️"}
            </span>
            <span
              className="mt-1 h-3.5 w-10 rounded-full"
              aria-hidden
              style={{ background: feedback ? (feedback.correct ? "#06d6a0" : "#e63946") : "#ffd166" }}
            />
          </div>
        </div>

        {/* belt */}
        <div
          className="absolute bottom-[18px] left-0 right-[76px] h-4 rounded-r-full"
          aria-hidden
          style={{
            background: "repeating-linear-gradient(90deg,#3a3350 0 18px,#574b7a 18px 36px)",
            backgroundPositionX: `${-phase * 7}px`,
            boxShadow: "inset 0 3px 0 rgb(255 255 255 / .25)",
          }}
        />
        {/* belt timer */}
        <div className="absolute bottom-0 left-0 right-0 h-[7px]" style={{ background: "rgb(255 255 255 / .18)" }} aria-hidden>
          <div
            className="h-full"
            style={{
              width: `${(remainingMs / Math.max(1, totalMs)) * 100}%`,
              background: secondsLeft <= 4 && !feedback ? "#e63946" : meta.color,
              transition: "width .12s linear",
            }}
          />
        </div>
        {burst > 0 && feedback?.correct && (
          <div key={burst} className="pointer-events-none absolute inset-0 z-[4]" aria-hidden>
            {Array.from({ length: 14 }, (_, i) => (
              <span
                key={i}
                className="absolute h-2 w-2 rounded-sm"
                style={{
                  left: `${72 + ((i * 37) % 24)}%`,
                  top: `${18 + ((i * 29 + tick * 3) % 55)}%`,
                  background: ["#ff5d8f", "#ffd166", "#06d6a0", "#4cc9f0"][i % 4],
                  transform: `rotate(${i * 40 + tick * 12}deg)`,
                  opacity: 0.9,
                }}
              />
            ))}
          </div>
        )}
      </section>

      {/* daily sentence to complete */}
      <section className="flex-none rounded-3xl px-3 py-2" style={{ background: "#fff", color: "#221133", boxShadow: "0 5px 0 rgb(0 0 0 / .25)" }}>
        <p className="text-[17px] font-black leading-snug" lang="fr">
          {feedback ? round.sentenceFull : round.sentenceBlank}
        </p>
        <p className="truncate text-[12px] opacity-80" dir="auto">
          <b lang="fr">{round.verb.infinitive}</b> — {lang === "francais" ? round.verb.francais : round.meaningDarija}
          <small className="opacity-75"> · {round.meaningEnglish}</small>
          {slowRounds > 0 && <span> · 🐌 ×{slowRounds + 1}</span>}
        </p>
        {hintUsed && !feedback && (
          <p className="mt-1 rounded-xl px-2 py-1 text-[12px] font-bold leading-snug" style={{ background: "#fff3cd" }} dir="auto" aria-live="polite">
            💡 <span lang="fr">{meta.fr}</span> — {hintText}
          </p>
        )}
      </section>

      {/* build the form: four machine gates */}
      <div className="grid min-h-0 flex-1 grid-cols-2 gap-2" role="group" aria-label={say("اختار الصيغة الصحيحة", "Choose the correct form", "Choisis la bonne forme")}>
        {round.choices.map((choice) => {
          const isEliminated = eliminated === choice.form && !feedback;
          const stateStyle: React.CSSProperties = feedback
            ? choice.kind === "correct"
              ? { background: "#06d6a0", color: "#04231a", borderColor: "#06d6a0" }
              : feedback.chosenForm === choice.form
                ? { background: "#e63946", color: "#fff", borderColor: "#e63946" }
                : { background: "rgb(255 255 255 / .1)", color: "#fff", opacity: 0.55 }
            : isEliminated
              ? { background: "rgb(255 255 255 / .06)", color: "#fff", opacity: 0.4 }
              : { background: "rgb(255 255 255 / .14)", color: "#fff" };
          return (
            <button
              key={choice.form}
              type="button"
              disabled={!!feedback || isEliminated}
              onClick={() => submit(choice.form)}
              aria-label={choice.form}
              className="min-h-[46px] rounded-2xl px-2 py-1.5 text-[15px] font-black leading-tight sm:min-h-[52px] sm:text-[16px]"
              style={{ border: "2px solid rgb(255 255 255 / .35)", boxShadow: "0 4px 0 rgb(0 0 0 / .3)", ...stateStyle }}
              lang="fr"
            >
              {isEliminated ? <s>{choice.form}</s> : choice.form}
              {feedback && choice.kind === "correct" && <span aria-hidden> ✓</span>}
              {feedback && feedback.chosenForm === choice.form && choice.kind !== "correct" && <span aria-hidden> ✕</span>}
            </button>
          );
        })}
      </div>

      {/* specials or feedback — same reserved slot, one viewport */}
      {feedback ? (
        <section
          className="flex min-h-[84px] flex-none items-center gap-2 rounded-3xl px-3 py-2 sm:min-h-[92px]"
          style={{ background: feedback.correct ? "rgb(6 214 160 / .22)" : "rgb(230 57 70 / .22)" }}
          aria-live="polite"
        >
          <div className="min-w-0 flex-1">
            <b className="block text-sm leading-tight" dir="auto">
              {feedback.correct
                ? say("صحيح، الصندوق تصيّفط", "Correct — box shipped", "Correct, boîte expédiée")
                : feedback.timeout
                  ? say("وصل الصندوق للماكينة بلا صيغة", "The box reached the machine unfinished", "La boîte est arrivée sans forme")
                  : say("ماشي هادي، الغلطة ما كتعطي والو", "Not that one — a mistake earns nothing", "Pas celle-ci, une erreur ne rapporte rien")}
              {feedback.charged && <span style={{ color: "#ffd166" }}> · ⚡ +1</span>}
            </b>
            <p className="text-[12px] leading-snug opacity-95" dir="auto">
              <span lang="fr">
                {meta.icon} {meta.fr} · {round.pronoun} → <b>{round.correctForm}</b>
              </span>
              {" — "}
              {feedback.correct || !feedback.kind || feedback.kind === "correct"
                ? say(meta.darija, meta.english, meta.francais)
                : say(
                    USINE_WRONG_WHY[feedback.kind].darija,
                    USINE_WRONG_WHY[feedback.kind].english,
                    USINE_WRONG_WHY[feedback.kind].francais,
                  )}
              {!feedback.correct && (
                <span> {say("غادي ترجع بجملة جديدة.", "It returns as a fresh sentence.", "Elle revient en phrase fraîche.")}</span>
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={nextBox}
            className="min-h-[54px] flex-none rounded-2xl px-3 font-black"
            style={{ background: "linear-gradient(90deg,#ffd166,#ff8500)", color: "#331a00", boxShadow: "0 4px 0 #9a3412" }}
          >
            {willFinish
              ? `🎁 ${say("الصندوق", "Chest", "Coffre")}`
              : `${say("الصندوق الجاي", "Next box", "Boîte suivante")} ▶`}
          </button>
        </section>
      ) : (
        <section className="flex min-h-[84px] flex-none flex-col justify-center gap-1.5 sm:min-h-[92px]">
          <div className="grid grid-cols-3 gap-2">
            {USINE_SPECIALS.map((special) => {
              const metaSpecial = USINE_SPECIAL_META[special];
              const disabled =
                charges <= 0 ||
                (special === "hint" && hintUsed) ||
                (special === "time" && timeUsed) ||
                (special === "slow" && slowRounds > 0);
              return (
                <button
                  key={special}
                  type="button"
                  disabled={disabled}
                  onClick={() => spendSpecial(special)}
                  aria-label={`${say(metaSpecial.darija, metaSpecial.english, metaSpecial.francais)} ⚡1`}
                  className="min-h-[48px] rounded-2xl px-1 py-1 text-[12px] font-black leading-tight disabled:opacity-40 sm:min-h-[52px]"
                  style={{
                    background: charges > 0 && !disabled ? "linear-gradient(160deg,#ffd166,#fb8500)" : "rgb(255 255 255 / .14)",
                    color: charges > 0 && !disabled ? "#331a00" : "#fff",
                    boxShadow: "0 4px 0 rgb(0 0 0 / .3)",
                  }}
                >
                  <span className="block text-lg leading-none" aria-hidden>{metaSpecial.icon}</span>
                  <span dir="auto">{say(metaSpecial.darija, metaSpecial.english, metaSpecial.francais)}</span>
                  <small className="block opacity-75">⚡1</small>
                </button>
              );
            })}
          </div>
          <p className="text-center text-[11px] leading-snug opacity-80" dir="auto">
            {charges > 0
              ? say("عندك قوة خاصة، استعملها قبل ما يوصل الصندوق", "You have a special — use it before the box lands", "Tu as un spécial, utilise-le avant l'arrivée")
              : say("ثلاثة صحاح ورا بعضهم كتشحن قوة خاصة", "A 3-combo charges a special", "Un combo de 3 charge un spécial")}
            {" "}· {say("صاوب الصيغة قبل الماكينة", "Build the form before the machine", "Fabrique la forme avant la machine")}
          </p>
        </section>
      )}
    </div>
  );
}

export const UsineDesTempsGame = GameUsine;
export default GameUsine;
