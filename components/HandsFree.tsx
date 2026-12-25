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
import { Btn } from "./ui";
import { SoulFox } from "./SoulFox";
import { Attribution } from "./StreetListening";

type Update = (fn: (s: ProgressState) => ProgressState) => void;

interface WakeLockSentinelLike { release: () => Promise<void> }

export function HandsFree({ lang, update, onExit }: {
  lang: HelpLang; update: Update; onExit: () => void;
}) {
  const playlists = useMemo(() => handsFreePlaylists(), []);
  // Default = the audible path. The story/interview lines have no real
  // recordings (0/96), so defaulting to them = silence in earbuds.
  const [source, setSource] = useState<HandsFreeSource>("real-voices");
  const [soundTest, setSoundTest] = useState<"idle" | "playing" | "ok" | "error">("idle");
  // Which single interview, when the «مقابلة وحدة» card is chosen.
  const [interview, setInterview] = useState<HandsFreeSource>("manutentionnaire-tour-full");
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
  const [gapFraction, setGapFraction] = useState(1);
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
      setGapFraction(1);
      tickRef.current = setInterval(() => {
        const left = Math.max(0, gap - (Date.now() - started));
        setGapLeft(Math.ceil(left / 1000));
        setGapFraction(left / gap);
      }, 100);
      later(gap, advance);
      return clearTimers;
    }

    const src = item.recording ? proxyUrlFor(item.recording) : null;
    if (item.recording && src && el) {
      // Real human voice, through the same-origin proxy.
      setLit(-1);
      el.playbackRate = speed;
      // start() already primed this exact src inside the tap gesture;
      // restarting it here would cut the first word / lose the unlock.
      if (el.getAttribute("src") === src && !el.paused && el.currentTime > 0) {
        return clearTimers;
      }
      if (el.getAttribute("src") !== src) el.src = src;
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

  // A short, clear real recording for the sound test / audio unlock.
  const testRecording = () => {
    const real = playlists.find((p) => p.source === "real-voices");
    return real?.items.find((it) => it.fr.startsWith("Comment ça va"))?.recording
      ?? real?.items[0]?.recording ?? null;
  };

  const playSoundTest = () => {
    const el = audioRef.current;
    const rec = testRecording();
    const src = rec ? proxyUrlFor(rec) : null;
    if (!el || !src) { setSoundTest("error"); return; }
    haptic(12);
    setSoundTest("playing");
    el.muted = false;
    el.src = src;
    el.currentTime = 0;
    el.play()
      .then(() => setSoundTest("ok"))
      .catch(() => setSoundTest("error"));
  };

  const start = () => {
    haptic(12);
    // Prime audio INSIDE the tap gesture: browsers (iOS especially)
    // reject play() called later from an effect, which silently fell
    // back to read-along. Play the first real line now, or unlock the
    // element muted when the chosen playlist has no recordings.
    const el = audioRef.current;
    if (el) {
      const first = playlist.items[0]?.recording ?? null;
      const src = first ? proxyUrlFor(first) : null;
      if (src) {
        el.muted = false;
        el.src = src;
        el.currentTime = 0;
        void el.play().catch(() => setAudioError(true));
      } else {
        const rec = testRecording();
        const testSrc = rec ? proxyUrlFor(rec) : null;
        if (testSrc) {
          el.muted = true;
          el.src = testSrc;
          void el.play()
            .then(() => { el.pause(); el.muted = false; })
            .catch(() => { el.muted = false; });
        }
      }
    }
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

  /* ---------- setup: 3 choices, 2 switches, one huge start ---------- */
  if (!running) {
    const bySource = (s: HandsFreeSource) => playlists.find((p) => p.source === s) ?? playlists[0];
    const story = bySource("story");
    const real = bySource("real-voices");
    const one = bySource(interview);
    const mins = (p: typeof story) => playlistMinutes(p, speed, repeats, gapMultiplier);
    const choices: Array<{
      key: string; glyph: string; title: string; meta: string;
      selected: boolean; onPick: () => void;
    }> = [
      {
        key: "real-voices", glyph: "♪",
        title: L(lang, "أصوات حقيقية فقط", "Real voices only", "Vraies voix seulement"),
        meta: `🔊 ${real.items.length} ${L(lang, "صوت إنسان حقيقي", "real human voices", "vraies voix humaines")} · ~${mins(real)} ${L(lang, "دقيقة", "min", "min")}`,
        selected: source === "real-voices",
        onPick: () => setSource("real-voices"),
      },
      {
        key: "story", glyph: "▶",
        title: L(lang, "الحكاية كاملة", "The whole story", "Toute l'histoire"),
        meta: `${story.items.length} ${L(lang, "سطر", "lines", "lignes")} · ~${mins(story)} ${L(lang, "دقيقة", "min", "min")} · ${L(lang, "بلا صوت، قراءة بصوتك", "no sound, read aloud", "sans son, lis à voix haute")}`,
        selected: source === "story",
        onPick: () => setSource("story"),
      },
      {
        key: "one", glyph: "★",
        title: L(lang, "مقابلة وحدة", "One interview", "Un seul entretien"),
        meta: `${one.items.length} ${L(lang, "سطر", "lines", "lignes")} · ~${mins(one)} ${L(lang, "دقيقة", "min", "min")} · ${L(lang, "بلا صوت، قراءة بصوتك", "no sound, read aloud", "sans son, lis à voix haute")}`,
        selected: source === interview,
        onPick: () => setSource(interview),
      },
    ];
    const interviews = ([
      "manutentionnaire-tour-full", "manutentionnaire-full", "cantinier-full",
    ] as HandsFreeSource[]).map(bySource);

    const switchRow = (
      label: string, state: string, on: boolean, flip: () => void,
    ) => (
      <button type="button" aria-pressed={on} onClick={flip}
        className="pressable flex min-h-[72px] w-full items-center gap-3 rounded-3xl border border-line bg-surface px-5 text-start">
        <span dir="auto" className="min-w-0 flex-1">
          <span className="block text-xl font-bold break-words">{label}</span>
          <span className="block font-semibold text-muted break-words">{state}</span>
        </span>
        <span aria-hidden
          className={
            "relative h-9 w-16 shrink-0 rounded-full transition-colors " +
            (on ? "bg-accent" : "bg-surface2")
          }>
          <span className={
            "absolute top-1 h-7 w-7 rounded-full bg-surface shadow transition-all " +
            (on ? "start-8" : "start-1")
          } />
        </span>
      </button>
    );

    return (
      <div className="pb-10">
        <audio ref={audioRef} preload="none"
          onEnded={() => {
            if (liveRef.current.running && !liveRef.current.paused) advance();
            else setSoundTest((t) => (t === "playing" ? "ok" : t));
          }}
          onError={() => setSoundTest((t) => (t === "playing" ? "error" : t))} />
        <Btn variant="link" onClick={onExit}>
          ← {L(lang, "فرنسية الشارع والعبارات", "Street French", "Français de rue")}
        </Btn>

        <div className="mt-2 flex items-center gap-4">
          <span className="anim-float shrink-0"><SoulFox mood="happy" size={72} /></span>
          <div className="min-w-0">
            <h1 dir="auto" className="text-4xl font-bold leading-tight break-words">
              {L(lang, "وضع السماعات", "Earbuds mode", "Mode écouteurs")}
            </h1>
            <p dir="auto" className="mt-1 text-lg font-semibold text-muted break-words">
              {L(lang, "سمع وعاود بصوتك. بلا ما تلمس والو",
                "Listen and repeat aloud. No touching.",
                "Écoute et répète. Sans toucher.")}
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-3">
          {choices.map((c) => (
            <div key={c.key}>
              <button type="button" aria-pressed={c.selected} onClick={c.onPick}
                className={
                  "pressable flex min-h-[84px] w-full items-center gap-4 rounded-3xl border px-5 text-start " +
                  (c.selected
                    ? "border-transparent bg-accent text-accentInk"
                    : "border-line bg-surface hover:border-muted")
                }>
                <span aria-hidden
                  className={
                    "flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-2xl font-bold " +
                    (c.selected ? "bg-accentInk/15" : "bg-surface2 text-accent")
                  }>
                  {c.glyph}
                </span>
                <span dir="auto" className="min-w-0 flex-1">
                  <span className="block text-2xl font-bold break-words">{c.title}</span>
                  <span className="block font-semibold opacity-80 break-words">{c.meta}</span>
                </span>
                <span aria-hidden
                  className={
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 text-lg font-bold " +
                    (c.selected ? "border-transparent bg-accentInk text-accent" : "border-line text-transparent")
                  }>
                  ✓
                </span>
              </button>

              {c.key === "one" && c.selected && (
                <div className="mt-2 grid gap-2 ps-4">
                  {interviews.map((p) => (
                    <button key={p.source} type="button" aria-pressed={interview === p.source}
                      onClick={() => { setInterview(p.source); setSource(p.source); }}
                      className={
                        "pressable flex min-h-[60px] w-full items-center gap-3 rounded-2xl border px-5 text-start text-lg font-bold " +
                        (interview === p.source
                          ? "border-transparent bg-okTint text-ok"
                          : "border-line bg-surface hover:border-muted")
                      }>
                      <span dir="auto" className="min-w-0 flex-1 break-words">
                        {L(lang, p.titleDarija, p.titleEn, p.titleEn)}
                      </span>
                      {interview === p.source && <span aria-hidden>✓</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="mt-4 grid gap-3">
          {switchRow(
            L(lang, "تعاود مرة وحدة", "Repeat once", "Répéter une fois"),
            repeatOnce
              ? L(lang, "كل سطر يتعاود مرة", "Each line plays twice", "Chaque ligne deux fois")
              : L(lang, "بلا تعاود", "No repeat", "Sans répétition"),
            repeatOnce, () => setRepeatOnce(!repeatOnce),
          )}
          {switchRow(
            L(lang, "عاود الحكاية", "Loop it", "En boucle"),
            loop
              ? L(lang, "ملي تسالي ترجع من الأول", "Restarts when it ends", "Recommence à la fin")
              : L(lang, "توقف ملي تسالي", "Stops at the end", "S'arrête à la fin"),
            loop, () => setLoop(!loop),
          )}
        </div>

        <details className="group mt-4 rounded-3xl border border-line bg-surface">
          <summary className="pressable flex min-h-[64px] cursor-pointer list-none items-center gap-3 px-5 text-lg font-bold [&::-webkit-details-marker]:hidden">
            <span dir="auto" className="min-w-0 flex-1 break-words">
              {L(lang, "إعدادات أخرى", "More settings", "Autres réglages")}
            </span>
            <span aria-hidden className="text-muted transition-transform group-open:rotate-180">⌄</span>
          </summary>
          <div className="grid gap-4 px-5 pb-5">
            <div>
              <p dir="auto" className="mb-2 font-bold">{L(lang, "السرعة", "Speed", "Vitesse")}</p>
              <div className="grid grid-cols-3 gap-2">
                {HANDS_FREE_SPEEDS.map((s) => (
                  <button key={s} type="button" aria-pressed={speed === s}
                    onClick={() => setSpeed(s)}
                    className={
                      "pressable min-h-[56px] rounded-2xl border text-lg font-bold " +
                      (speed === s
                        ? "border-transparent bg-accent text-accentInk"
                        : "border-line bg-surface2 hover:border-muted")
                    }>
                    {s}×
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p dir="auto" className="mb-2 font-bold">
                {L(lang, "وقت التكرار", "Repeat time", "Temps pour répéter")}
              </p>
              <div className="grid grid-cols-3 gap-2">
                {HANDS_FREE_GAP_MULTIPLIERS.map((g) => (
                  <button key={g} type="button" aria-pressed={gapMultiplier === g}
                    onClick={() => setGapMultiplier(g)}
                    className={
                      "pressable min-h-[56px] rounded-2xl border text-lg font-bold " +
                      (gapMultiplier === g
                        ? "border-transparent bg-accent text-accentInk"
                        : "border-line bg-surface2 hover:border-muted")
                    }>
                    {g}×
                  </button>
                ))}
              </div>
            </div>
            {switchRow(
              L(lang, "خلي الشاشة شاعلة", "Keep screen on", "Écran allumé"),
              keepAwake
                ? L(lang, "الشاشة ما تطفيش", "Screen stays on", "L'écran reste allumé")
                : L(lang, "الشاشة تطفي عادي", "Screen can sleep", "L'écran peut s'éteindre"),
              keepAwake, () => setKeepAwake(!keepAwake),
            )}
            <p dir="auto" className="font-semibold text-muted break-words">
              {L(lang, "سطور المقابلة ما عندهاش تسجيل حقيقي، فالنموذج كيبان مكتوب بالنطق وكتقراه بصوتك. بلا صوت آلي. إلا سديتي الشاشة، بعض التيليفونات كيوقفو وقت الصمت",
                "Interview lines have no real recording, so the model shows as respelling you read aloud. No robot voice. On a locked screen some phones pause the silent gaps.",
                "Les lignes d'entretien n'ont pas d'enregistrement réel : modèle en lecture. Pas de voix robot.")}
            </p>
          </div>
        </details>

        <button type="button" onClick={playSoundTest}
          className={
            "pressable mt-6 flex min-h-[72px] w-full items-center justify-center gap-3 rounded-3xl border px-6 text-xl font-bold " +
            (soundTest === "ok"
              ? "border-transparent bg-okTint text-ok"
              : soundTest === "error"
                ? "border-transparent bg-surface text-bad"
                : "border-line bg-surface hover:border-muted")
          }>
          <span aria-hidden className="text-2xl">🔊</span>
          <span dir="auto" className="break-words">
            {soundTest === "playing"
              ? L(lang, "كيتلعب دابا... سمعتيه؟", "Playing now... can you hear it?", "Lecture en cours... tu entends ?")
              : soundTest === "ok"
                ? L(lang, "الصوت خدام ✓", "Sound works ✓", "Le son marche ✓")
                : soundTest === "error"
                  ? L(lang, "الصوت ما خدمش، عاود جرّب", "Sound failed, try again", "Son en échec, réessaie")
                  : L(lang, "جرّب الصوت قبل ما تبدا", "Test the sound before starting", "Teste le son avant de commencer")}
          </span>
        </button>

        <button type="button" onClick={start}
          className="btn-chunky pressable sticky bottom-4 mt-3 flex min-h-[96px] w-full items-center justify-center gap-3 rounded-3xl bg-accent px-6 text-3xl font-bold text-accentInk">
          <span aria-hidden className="anim-bounce-soft">▶</span>
          <span dir="auto" className="break-words">
            {L(lang, "ابدا، بلا ما تلمس", "Start, hands free", "Commencer, mains libres")}
            {" · "}{mins(playlist)} {L(lang, "دقيقة", "min", "min")}
          </span>
        </button>
      </div>
    );
  }

  /* ---------- running: it plays itself ---------- */
  const ringR = 52;
  const ringC = 2 * Math.PI * ringR;
  const modelFraction = item && item.chunks.length > 0
    ? Math.min(1, Math.max(0, (lit + 1) / item.chunks.length))
    : 0;
  const ringFraction = paused ? 0 : phase === "repeat" ? gapFraction : modelFraction;
  return (
    <div className="pb-10">
      <audio ref={audioRef} preload="auto"
        onEnded={() => { if (liveRef.current.running && !liveRef.current.paused) advance(); }}
        onError={() => setAudioError(true)} />

      <div className="flex items-center justify-between gap-3">
        <span dir="auto" className="min-w-0 text-lg font-bold break-words">
          {L(lang, playlist.titleDarija, playlist.titleEn, playlist.titleEn)}
        </span>
        <span className="shrink-0 font-semibold text-muted">
          {index + 1}/{playlist.items.length}
          {loops > 0 ? ` · ↻ ${loops}` : ""}
        </span>
      </div>
      <div className="mt-2 h-3 overflow-hidden rounded-full bg-surface2" aria-hidden>
        <div className="h-full rounded-full bg-accent transition-all"
          style={{ width: `${((index + 1) / Math.max(1, playlist.items.length)) * 100}%` }} />
      </div>
      <p dir="auto" className="mt-2 text-center font-semibold text-muted">
        {Math.max(1, Math.ceil(remainingMs(playlist, index, phase, round, speed, repeats, gapMultiplier) / 60000))}
        {" "}{L(lang, "دقيقة باقية", "min left", "min restantes")}
      </p>

      <div className="relative mx-auto mt-6 h-[132px] w-[132px]" aria-hidden>
        <svg viewBox="0 0 132 132" className="h-full w-full -rotate-90">
          <circle cx="66" cy="66" r={ringR} fill="none" strokeWidth="10"
            className="stroke-surface2" />
          <circle cx="66" cy="66" r={ringR} fill="none" strokeWidth="10"
            strokeLinecap="round" strokeDasharray={ringC}
            strokeDashoffset={ringC * (1 - ringFraction)}
            className={
              "transition-[stroke-dashoffset] duration-100 " +
              (phase === "repeat" && !paused ? "stroke-ok" : "stroke-accent")
            } />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          {phase === "repeat" && !paused ? (
            <span className="text-5xl font-bold tabular-nums">{Math.max(0, gapLeft)}</span>
          ) : (
            <span className={"text-5xl font-bold " + (paused ? "" : "anim-bounce-soft")}>
              {paused ? "⏸" : "♪"}
            </span>
          )}
        </div>
      </div>

      <p dir="auto" className="mt-4 text-center">
        <span className={
          "inline-block rounded-full px-5 py-2 text-xl font-bold " +
          (paused
            ? "bg-surface2 text-muted"
            : phase === "repeat" ? "bg-okTint text-ok" : "bg-accent text-accentInk")
        }>
          {paused ? L(lang, "واقف", "Paused", "En pause") : phaseLabel}
        </span>
      </p>

      {item?.promptFr && (
        <p className="mx-auto mt-6 max-w-xl text-center text-lg font-semibold text-muted break-words">
          « {item.promptFr} »
        </p>
      )}

      <div dir="ltr" className="mx-auto mt-3 max-w-2xl text-center">
        <p className="text-4xl font-bold leading-snug break-words sm:text-5xl">
          {item?.chunks.map((c, i) => (
            <span key={i} className={
              "rounded-2xl px-1.5 transition-colors " +
              (lit === i && !paused ? "bg-accent text-accentInk" : "")
            }>
              {c.chunk}{i + 1 < item.chunks.length ? ", " : ""}
            </span>
          ))}
        </p>
        <p className="mt-3 text-xl font-semibold text-muted break-words">
          {item?.chunks.map((c) => c.sounds).filter(Boolean).join(" · ")}
        </p>
      </div>

      <div className="mt-5 text-center">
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
        className="btn-chunky pressable mt-10 flex min-h-[84px] w-full items-center justify-center gap-3 rounded-3xl border border-line bg-surface px-6 text-2xl font-bold text-bad">
        <span aria-hidden>⏹</span>
        {L(lang, "حبس", "Stop", "Arrêter")}
      </button>
    </div>
  );
}
