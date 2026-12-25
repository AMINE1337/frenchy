"use client";

/**
 * Hands-free shadowing — earbuds in, phone in pocket, no clicking.
 *
 * One tap on «ابدا» and the sequence runs itself:
 *   model line -> silence to repeat aloud -> model again
 *   -> silence -> next line -> loop the whole conversation.
 *
 * A line is only *heard* when a verified real human recording of
 * that exact line exists (played through the same-origin proxy).
 * Interview lines mostly have none, so their model phase is a timed
 * respelling read-along — honest, never a robot voice. The
 * «أصوات حقيقية فقط» playlist is pure listening: real voices only.
 *
 * Earbud / lock-screen buttons go through the Media Session API
 * (play, pause, stop, next, previous). Optional WakeLock keeps the
 * screen on. Honest limits: during the silent repeat gaps and the
 * read-along phases no audio is playing, so some browsers pause
 * media-session controls and throttle timers in the background /
 * on a locked screen; real-audio lines keep playing where the
 * browser allows background audio. Nothing here can force a locked
 * phone to keep a web page's timers running.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { HelpLang } from "../lib/types";
import type { ProgressState } from "../lib/storage";
import { pick as L } from "../lib/i18n";
import { haptic } from "../lib/soul";
import { proxyUrlFor } from "../lib/audio-proxy";
import { withSkillResult } from "../lib/street-pedagogy";
import {
  HANDS_FREE_GAP_MULTIPLIERS, HANDS_FREE_MEDIA_ACTIONS,
  HANDS_FREE_SPEEDS, handsFreePlaylists,
  litChunkAt, mediaMetaFor, nextStep, playlistMinutes, readAlongMs, remainingMs,
  repeatGapMs, stepIndex,
  type HandsFreeGapMultiplier, type HandsFreePhase, type HandsFreeRepeats,
  type HandsFreeSource, type HandsFreeSpeed,
} from "../lib/hands-free";
import { Btn, Heading, Meta } from "./ui";
import { Attribution } from "./StreetListening";

type Update = (fn: (s: ProgressState) => ProgressState) => void;

interface WakeLockSentinelLike { release: () => Promise<void> }

export function HandsFree({ lang, update, onExit }: {
  lang: HelpLang; update: Update; onExit: () => void;
}) {
  const playlists = useMemo(() => handsFreePlaylists(), []);
  const [source, setSource] = useState<HandsFreeSource>("story");
  const [speed, setSpeed] = useState<HandsFreeSpeed>(1);
  const [loop, setLoop] = useState(true);
  const [repeatOnce, setRepeatOnce] = useState(false);
  const repeats: HandsFreeRepeats = repeatOnce ? 2 : 1;
  const [gapMultiplier, setGapMultiplier] = useState<HandsFreeGapMultiplier>(1.5);
  const [keepAwake, setKeepAwake] = useState(true);

  const [running, setRunning] = useState(false);
  const [paused, setPaused] = useState(false);
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<HandsFreePhase>("model");
  const [round, setRound] = useState(0);
  const [lit, setLit] = useState(-1);
  const [gapLeft, setGapLeft] = useState(0);
  const [loops, setLoops] = useState(0);
  const [audioError, setAudioError] = useState(false);

  const playlist = playlists.find((p) => p.source === source) ?? playlists[0];
  const item = playlist.items[Math.min(index, playlist.items.length - 1)];

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const wakeRef = useRef<WakeLockSentinelLike | null>(null);
  const rewardedRef = useRef(false);
  // Latest values for media-session handlers / timers.
  const liveRef = useRef({ running, paused, index, phase, round, source, speed, loop, repeats });
  liveRef.current = { running, paused, index, phase, round, source, speed, loop, repeats };

  const clearTimers = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
    if (tickRef.current) clearInterval(tickRef.current);
    tickRef.current = null;
  }, []);
  const later = useCallback((ms: number, fn: () => void) => {
    timersRef.current.push(setTimeout(fn, ms));
  }, []);

  const releaseWake = useCallback(() => {
    void wakeRef.current?.release().catch(() => undefined);
    wakeRef.current = null;
  }, []);
  const acquireWake = useCallback(async () => {
    try {
      const nav = navigator as Navigator & {
        wakeLock?: { request: (t: "screen") => Promise<WakeLockSentinelLike> };
      };
      if (nav.wakeLock && !wakeRef.current) {
        wakeRef.current = await nav.wakeLock.request("screen");
      }
    } catch {
      /* WakeLock unavailable / denied: playback continues without it. */
    }
  }, []);

  /* ---------- sequence ---------- */

  const advance = useCallback(() => {
    const live = liveRef.current;
    const next = nextStep({ phase: live.phase, round: live.round }, live.repeats);
    if (next !== "next-line") { setPhase(next.phase); setRound(next.round); return; }
    const pl = handsFreePlaylists().find((p) => p.source === live.source);
    const total = pl?.items.length ?? 0;
    if (live.index + 1 >= total) {
      if (!rewardedRef.current) {
        rewardedRef.current = true;
        update((s) => withSkillResult(s, "hands-free", 100, 30));
      }
      setLoops((n) => n + 1);
      if (!live.loop) {
        setRunning(false); setPaused(false); setIndex(0); setPhase("model"); setRound(0);
        return;
      }
      setIndex(0);
    } else {
      setIndex(live.index + 1);
    }
    setPhase("model");
    setRound(0);
  }, [update]);

  // Run the current phase whenever it (or the line) changes.
  useEffect(() => {
    if (!running || paused || !item) return;
    clearTimers();
    setAudioError(false);
    const el = audioRef.current;
    const isModel = phase === "model";

    if (!isModel) {
      // Silence: his turn to repeat aloud, hands free.
      el?.pause();
      setLit(-1);
      const gap = repeatGapMs(item.fr, speed, gapMultiplier);
      const started = Date.now();
      setGapLeft(Math.ceil(gap / 1000));
      tickRef.current = setInterval(() => {
        setGapLeft(Math.max(0, Math.ceil((gap - (Date.now() - started)) / 1000)));
      }, 250);
      later(gap, advance);
      return clearTimers;
    }

    const src = item.recording ? proxyUrlFor(item.recording) : null;
    if (item.recording && src && el) {
      // Real human voice, through the same-origin proxy.
      setLit(-1);
      if (el.getAttribute("src") !== src) el.src = src;
      el.playbackRate = speed;
      el.currentTime = 0;
      el.play().catch(() => {
        // Honest fallback for this line: timed read-along, no fake voice.
        setAudioError(true);
        const total = readAlongMs(item, speed);
        const started = Date.now();
        setLit(0);
        tickRef.current = setInterval(() => {
          setLit(litChunkAt(item, Date.now() - started, speed));
        }, 120);
        later(total, advance);
      });
      return clearTimers;
    }

    // No real recording: chunks light up at speakable pace, he reads
    // aloud with them, then the repeat gap. Never a robot voice.
    const total = readAlongMs(item, speed);
    const started = Date.now();
    setLit(0);
    tickRef.current = setInterval(() => {
      setLit(litChunkAt(item, Date.now() - started, speed));
    }, 120);
    later(total, advance);
    return clearTimers;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, paused, index, phase, round, source, speed, gapMultiplier]);

  const stop = useCallback(() => {
    clearTimers();
    audioRef.current?.pause();
    setRunning(false);
    setPaused(false);
    setIndex(0);
    setPhase("model");
    setRound(0);
    setLit(-1);
    releaseWake();
    if ("mediaSession" in navigator) navigator.mediaSession.playbackState = "none";
  }, [clearTimers, releaseWake]);

  const start = () => {
    haptic(12);
    rewardedRef.current = false;
    setLoops(0);
    setIndex(0);
    setPhase("model");
    setRound(0);
    setPaused(false);
    setRunning(true);
    if (keepAwake) void acquireWake();
  };

  const togglePause = useCallback(() => {
    const live = liveRef.current;
    if (!live.running) return;
    if (live.paused) {
      setPaused(false);
      if (keepAwake) void acquireWake();
    } else {
      clearTimers();
      audioRef.current?.pause();
      setPaused(true);
    }
  }, [acquireWake, clearTimers, keepAwake]);

  const skip = useCallback((delta: 1 | -1) => {
    const live = liveRef.current;
    const pl = handsFreePlaylists().find((p) => p.source === live.source);
    clearTimers();
    audioRef.current?.pause();
    setIndex(stepIndex(live.index, delta, pl?.items.length ?? 0));
    setPhase("model");
    setRound(0);
    setPaused(false);
  }, [clearTimers]);

  /* ---------- media session: earbud / lock-screen buttons ---------- */
  useEffect(() => {
    if (!running || !item || !("mediaSession" in navigator)) return;
    const meta = mediaMetaFor(item, index, playlist.items.length);
    try {
      navigator.mediaSession.metadata = new MediaMetadata(meta);
      navigator.mediaSession.playbackState = paused ? "paused" : "playing";
      const handlers: Record<string, () => void> = {
        play: () => { if (liveRef.current.paused) togglePause(); },
        pause: () => { if (!liveRef.current.paused) togglePause(); },
        stop,
        nexttrack: () => skip(1),
        previoustrack: () => skip(-1),
      };
      for (const action of HANDS_FREE_MEDIA_ACTIONS) {
        try {
          navigator.mediaSession.setActionHandler(action, handlers[action]);
        } catch { /* action unsupported on this browser */ }
      }
    } catch { /* Media Session unavailable: on-screen controls still work */ }
  }, [running, paused, index, item, playlist.items.length, skip, stop, togglePause]);

  // Re-acquire WakeLock when the tab becomes visible again mid-session.
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible"
        && liveRef.current.running && !liveRef.current.paused && keepAwake) {
        void acquireWake();
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [acquireWake, keepAwake]);

  // Leaving the screen stops everything: no orphan audio or timers.
  useEffect(() => () => {
    clearTimers();
    audioRef.current?.pause();
    releaseWake();
  }, [clearTimers, releaseWake]);

  const phaseLabel = phase === "repeat"
    ? L(lang, "دورك: عاودها بصوتك", "Your turn: repeat it aloud", "À toi : répète-la")
    : item?.recording
      ? L(lang, "سمع وعاود معاه", "Listen and repeat with it", "Écoute et répète avec la voix")
      : L(lang, "قراها معايا وعاود", "Read it with me and repeat", "Lis-la avec moi et répète");

  /* ---------- setup: choose once, then one tap ---------- */
  if (!running) {
    return (
      <div className="pb-10">
        <Btn variant="link" onClick={onExit}>
          ← {L(lang, "فرنسية الشارع والعبارات", "Street French", "Français de rue")}
        </Btn>
        <Heading title={L(lang, "وضع السماعات", "Earbuds mode", "Mode écouteurs")} />
        <p dir="auto" className="mt-1 text-lg font-semibold text-muted break-words">
          {L(lang, "كليكي مرة وحدة، حط التيليفون في جيبك، سمع وعاود بصوتك. بلا ما تلمس والو",
            "Tap once, phone in your pocket, listen and repeat aloud. No touching after that.",
            "Un seul toucher, téléphone en poche, écoute et répète.")}
        </p>

        <div className="grid gap-2.5 mt-5">
          {playlists.map((p) => (
            <button key={p.source} type="button" aria-pressed={source === p.source}
              onClick={() => setSource(p.source)}
              className={
                "text-start rounded-2xl border px-4 py-3.5 pressable min-h-[56px] " +
                (source === p.source ? "border-transparent bg-accent text-accentInk" : "border-line bg-surface hover:border-muted")
              }>
              <span dir="auto" className="block text-lg font-bold break-words">
                {L(lang, p.titleDarija, p.titleEn, p.titleEn)}
              </span>
              <span dir="auto" className="mt-1 block font-semibold opacity-80 break-words">
                {p.items.length} {L(lang, "سطر", "lines", "lignes")} ·{" "}
                {playlistMinutes(p, speed, repeats, gapMultiplier)} {L(lang, "دقيقة", "min", "min")} ·{" "}
                {p.withAudio} {L(lang, "بصوت حقيقي", "with a real voice", "avec une vraie voix")}
              </span>
            </button>
          ))}
        </div>

        <p dir="auto" className="mt-4 text-lg font-bold break-words">
          {L(lang, "الحكاية كاملة حوالي ثلاثين دقيقة: جولة المستودع، من بعد مقابلة عامل مناولة، من بعد مقابلة مطعم مدرسي، سطر بسطر بلا ما تلمس والو",
            "The whole story is about 30 minutes: warehouse tour, then manutentionnaire, then canteen, line by line, no touching.",
            "Toute l'histoire dure environ trente minutes, ligne par ligne, sans toucher.")}
          {" · "}
          {L(lang, "المختار دابا", "Selected now", "Sélection")} :{" "}
          {playlistMinutes(playlist, speed, repeats, gapMultiplier)}{" "}
          {L(lang, "دقيقة", "minutes", "minutes")}
        </p>
        <p dir="auto" className="mt-3 font-semibold text-muted break-words">
          {playlist.withAudio < playlist.items.length
            ? L(lang, "أغلب سطور المقابلة ما عندهاش تسجيل حقيقي، فالنموذج كيبان مكتوب بالنطق وكتقراه بصوتك، من بعد كيجي وقت التكرار. بلا صوت آلي. إلا بغيتي غير السمع، اختار أصوات حقيقية فقط",
                "Most interview lines have no real recording, so the model shows as respelling you read aloud, then the repeat gap. No robot voice. For pure listening, choose Real voices only.",
                "La plupart des lignes n'ont pas d'enregistrement réel : modèle en lecture, puis répétition. Pas de voix robot.")
            : L(lang, "كل سطر هنا بصوت إنسان حقيقي",
                "Every line here is a real human voice.",
                "Chaque ligne est une vraie voix humaine.")}
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span dir="auto" className="font-bold">{L(lang, "السرعة", "Speed", "Vitesse")}</span>
          {HANDS_FREE_SPEEDS.map((s) => (
            <Btn key={s} variant={speed === s ? "primary" : "secondary"} onClick={() => setSpeed(s)}>
              {s}×
            </Btn>
          ))}
          <button type="button" aria-pressed={loop} onClick={() => setLoop(!loop)}
            className={
              "pressable rounded-full border px-4 py-2 font-bold min-h-[44px] " +
              (loop ? "border-transparent bg-okTint text-ok" : "border-line bg-surface text-muted")
            }>
            <span aria-hidden>↻ </span>
            {L(lang, "عاود المحادثة", "Loop it", "En boucle")} {loop ? "✓" : ""}
          </button>
          <button type="button" aria-pressed={keepAwake} onClick={() => setKeepAwake(!keepAwake)}
            className={
              "pressable rounded-full border px-4 py-2 font-bold min-h-[44px] " +
              (keepAwake ? "border-transparent bg-okTint text-ok" : "border-line bg-surface text-muted")
            }>
            {L(lang, "خلي الشاشة شاعلة", "Keep screen on", "Écran allumé")} {keepAwake ? "✓" : ""}
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button type="button" aria-pressed={repeatOnce}
            onClick={() => setRepeatOnce(!repeatOnce)}
            className={
              "pressable rounded-full border px-4 py-2 font-bold min-h-[44px] " +
              (repeatOnce ? "border-transparent bg-okTint text-ok" : "border-line bg-surface text-muted")
            }>
            <span aria-hidden>↻ </span>
            {repeatOnce
              ? L(lang, "تعاود مرة وحدة", "Repeat once", "Répéter une fois")
              : L(lang, "بلا تعاود", "No repeat", "Sans répétition")}
            {repeatOnce ? " ✓" : ""}
          </button>
          <span dir="auto" className="font-bold">
            {L(lang, "وقت التكرار", "Repeat time", "Temps pour répéter")}
          </span>
          {HANDS_FREE_GAP_MULTIPLIERS.map((g) => (
            <Btn key={g} variant={gapMultiplier === g ? "primary" : "secondary"}
              onClick={() => setGapMultiplier(g)}>
              {g}×
            </Btn>
          ))}
        </div>
        <p dir="auto" className="mt-2 font-semibold text-muted break-words">
          {L(lang, "من بعد كل سطر كيجي صمت طويل على قد السطر باش تقولو كامل بصوتك، من بعد كيتعاود ولا كيدوز للسطر اللي جاي. بلا وقوف وبلا كليك",
            "After each line comes a silence long enough to say it fully aloud, then it repeats or moves on. No pausing, no clicking.",
            "Après chaque ligne, un silence pour la dire en entier, puis elle se répète ou on avance.")}
        </p>

        <button type="button" onClick={start}
          className="btn-chunky pressable mt-6 flex min-h-[84px] w-full items-center justify-center gap-3 rounded-3xl bg-accent px-6 text-2xl font-bold text-accentInk">
          <span aria-hidden className="anim-bounce-soft">▶</span>
          {L(lang, "ابدا، بلا ما تلمس", "Start, hands free", "Commencer, mains libres")}
        </button>
        <Meta className="mt-3">
          {L(lang, "أزرار السماعات كيخدمو للوقوف والتالي إلا كان الصوت خدام. إلا سديتي الشاشة، بعض التيليفونات كيوقفو المؤقتات في وقت الصمت",
            "Earbud buttons pause/skip while audio plays. On a locked screen some phones pause the silent-gap timers.",
            "Les boutons des écouteurs marchent pendant l'audio. Écran verrouillé, certains téléphones pausent les silences.")}
        </Meta>
      </div>
    );
  }

  /* ---------- running: it plays itself ---------- */
  return (
    <div className="pb-10">
      <audio ref={audioRef} preload="auto"
        onEnded={() => { if (liveRef.current.running && !liveRef.current.paused) advance(); }}
        onError={() => setAudioError(true)} />
      <div className="flex items-center justify-between gap-2">
        <span dir="auto" className="font-bold break-words">
          {L(lang, playlist.titleDarija, playlist.titleEn, playlist.titleEn)}
        </span>
        <span className="font-semibold text-muted">
          {index + 1}/{playlist.items.length}
          {loops > 0 ? ` · ↻ ${loops}` : ""}
          {" · "}
          {Math.max(1, Math.ceil(remainingMs(playlist, index, phase, round, speed, repeats, gapMultiplier) / 60000))}
          {" "}{L(lang, "دقيقة باقية", "min left", "min restantes")}
        </span>
      </div>
      <div className="mt-2 h-2 rounded-full bg-surface2 overflow-hidden" aria-hidden>
        <div className="h-full bg-accent transition-all"
          style={{ width: `${((index + 1) / Math.max(1, playlist.items.length)) * 100}%` }} />
      </div>

      <p dir="auto" className="mt-6 text-center text-xl font-bold break-words">
        {paused
          ? L(lang, "واقف", "Paused", "En pause")
          : phaseLabel}
        {!paused && phase === "repeat" && gapLeft > 0
          ? ` · ${gapLeft}` : ""}
      </p>

      {item?.promptFr && (
        <p className="mt-4 text-center text-lg font-semibold text-muted break-words">
          « {item.promptFr} »
        </p>
      )}

      <div dir="ltr" className="mt-4 text-center">
        <p className="text-3xl sm:text-4xl font-bold leading-snug break-words">
          {item?.chunks.map((c, i) => (
            <span key={i} className={
              "rounded-xl px-1 transition-colors " +
              (lit === i && !paused ? "bg-accent text-accentInk" : "")
            }>
              {c.chunk}{i + 1 < item.chunks.length ? ", " : ""}
            </span>
          ))}
        </p>
        <p className="mt-2 text-lg font-semibold text-muted break-words">
          {item?.chunks.map((c) => c.sounds).filter(Boolean).join(" · ")}
        </p>
      </div>

      <div className="mt-4 text-center">
        {item?.recording
          ? <Attribution rec={item.recording} lang={lang} />
          : (
            <span dir="auto" className="text-sm font-semibold text-muted break-words">
              {L(lang, "ما كاينش تسجيل حقيقي لهاد السطر، بلا صوت آلي",
                "No real recording for this line — no robot voice.",
                "Pas d'enregistrement réel — pas de voix robot.")}
            </span>
          )}
        {audioError && (
          <p dir="auto" className="mt-1 font-semibold text-bad break-words">
            {L(lang, "الصوت ما خدمش هاد السطر، كنكملو بالقراءة",
              "Audio failed on this line — continuing with read-along.",
              "Audio en échec sur cette ligne, on continue en lecture.")}
          </p>
        )}
      </div>

      <button type="button" onClick={stop}
        className="btn-chunky pressable mt-8 flex min-h-[84px] w-full items-center justify-center gap-3 rounded-3xl border border-line bg-surface px-6 text-2xl font-bold text-bad">
        <span aria-hidden>⏹</span>
        {L(lang, "حبس", "Stop", "Arrêter")}
      </button>
      <Meta className="mt-4 text-center">
        {L(lang, "ما خاصك تكليكي على والو: النموذج، صمت للتكرار، النموذج مرة أخرى، السطر اللي جاي",
          "No tapping needed: model, silence to repeat, model again, next line.",
          "Aucun toucher : modèle, silence, modèle, ligne suivante.")}
      </Meta>
    </div>
  );
}
