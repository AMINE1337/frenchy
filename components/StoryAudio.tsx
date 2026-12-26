"use client";

/**
 * قصة بصوت حقيقي — radically simple mobile player.
 * One column, one huge play button, the native player under it
 * for seek, a download link, then the phrases in order.
 * One tap, phone in pocket, listen and repeat. Nothing else.
 */
import { useEffect, useRef, useState } from "react";
import type { HelpLang } from "../lib/types";
import { pick as L } from "../lib/i18n";
import { STORY_AUDIO, STORY_AUDIO_PHRASES, STORY_AUDIO_SOURCES } from "../data/story-audio";

export function StoryAudio({ lang, onExit }: { lang: HelpLang; onExit: () => void }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const rtl = lang === "darija";

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || typeof navigator === "undefined" || !("mediaSession" in navigator)) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: L(lang, "قصة بصوت حقيقي", "Story in a real voice", "Histoire en vraie voix"),
        artist: "Frenchy",
      });
      navigator.mediaSession.setActionHandler("play", () => { void audio.play().catch(() => setFailed(true)); });
      navigator.mediaSession.setActionHandler("pause", () => audio.pause());
      navigator.mediaSession.setActionHandler("seekbackward", () => { audio.currentTime = Math.max(0, audio.currentTime - 10); });
      navigator.mediaSession.setActionHandler("seekforward", () => { audio.currentTime = Math.min(audio.duration || 0, audio.currentTime + 10); });
    } catch {
      /* media session is a bonus, never a blocker */
    }
    return () => {
      try {
        for (const action of ["play", "pause", "seekbackward", "seekforward"] as const) {
          navigator.mediaSession.setActionHandler(action, null);
        }
      } catch { /* ignore */ }
    };
  }, [lang]);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      setFailed(false);
      // Play inside the tap gesture so phones accept it.
      void audio.play().catch(() => setFailed(true));
    } else {
      audio.pause();
    }
  };

  return (
    <div className="mx-auto w-full max-w-xl pb-4">
      <button
        type="button"
        onClick={onExit}
        className="pressable flex min-h-[56px] items-center gap-2 rounded-full bg-control px-5 text-lg font-semibold text-ink"
      >
        <span aria-hidden>←</span>
        {L(lang, "رجع", "Back", "Retour")}
      </button>

      <h1
        dir={rtl ? "rtl" : undefined}
        lang={rtl ? "ar" : undefined}
        className="mt-8 text-4xl font-semibold leading-tight break-words"
      >
        {L(lang, "قصة بصوت حقيقي", "Story in a real voice", "Histoire en vraie voix")}
      </h1>
      <p
        dir={rtl ? "rtl" : undefined}
        lang={rtl ? "ar" : undefined}
        className="mt-3 text-xl leading-relaxed text-ink2 break-words"
      >
        {L(
          lang,
          "سمع العبارة، عاودها بصوتك في السكات، وغادي تعاود مرة وحدة. صافي، بلا ما تلمس التيليفون.",
          "Hear the phrase, say it aloud in the silence, it repeats once. Then put the phone away.",
          "Écoute la phrase, répète-la dans le silence, elle se répète une fois. Puis range le téléphone.",
        )}
      </p>
      <p className="mt-2 text-lg font-semibold tabular-nums">
        {STORY_AUDIO.durationLabel} · {STORY_AUDIO_PHRASES.length}{" "}
        {L(lang, "عبارة", "phrases", "phrases")} · {STORY_AUDIO.sizeLabel}
      </p>

      <button
        type="button"
        onClick={toggle}
        aria-label={playing
          ? L(lang, "حبس", "Pause", "Pause")
          : L(lang, "سمع وعاود", "Listen and repeat", "Écoute et répète")}
        className="pressable mt-8 flex min-h-[104px] w-full items-center justify-center gap-4 rounded-[var(--r-xl)] bg-primary px-6 text-3xl font-semibold text-onPrimary"
      >
        <span aria-hidden className="text-4xl leading-none">{playing ? "❚❚" : "▶"}</span>
        {playing
          ? L(lang, "حبس", "Pause", "Pause")
          : L(lang, "سمع وعاود", "Listen and repeat", "Écoute et répète")}
      </button>

      {failed && (
        <p role="alert" dir={rtl ? "rtl" : undefined} lang={rtl ? "ar" : undefined}
          className="mt-4 rounded-[var(--r-xl)] border border-line bg-surface px-5 py-4 text-lg font-semibold break-words">
          {L(
            lang,
            "الصوت ما خدمش. شوف الانترنت وعاود كليكي على سمع وعاود.",
            "The sound did not start. Check your connection and tap play again.",
            "Le son n'a pas démarré. Vérifie ta connexion et retouche lecture.",
          )}
        </p>
      )}

      {/* Native player: seek, speed and locked-screen controls. */}
      <audio
        ref={audioRef}
        src={STORY_AUDIO.src}
        controls
        preload="metadata"
        playsInline
        className="mt-5 w-full"
        onPlaying={() => { setPlaying(true); setFailed(false); }}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onError={() => { setPlaying(false); setFailed(true); }}
      />

      <a
        href={STORY_AUDIO.src}
        download={STORY_AUDIO.downloadName}
        className="pressable mt-5 flex min-h-[64px] w-full items-center justify-center rounded-[var(--r-xl)] bg-control px-6 text-xl font-semibold text-ink"
      >
        {L(lang, "نزلها في التيليفون", "Download to your phone", "Télécharger sur ton téléphone")}
        {" "}· {STORY_AUDIO.sizeLabel}
      </a>

      <h2 dir={rtl ? "rtl" : undefined} lang={rtl ? "ar" : undefined}
        className="mt-12 text-2xl font-semibold">
        {L(lang, "العبارات بالترتيب", "The phrases, in order", "Les phrases, dans l'ordre")}
      </h2>
      <ol className="mt-4 divide-y divide-line">
        {STORY_AUDIO_PHRASES.map((phrase, i) => (
          <li key={`${i}-${phrase}`} className="flex items-baseline gap-4 py-4">
            <span aria-hidden className="w-8 shrink-0 text-lg font-semibold tabular-nums text-muted">
              {i + 1}
            </span>
            <span lang="fr" className="min-w-0 text-xl leading-relaxed break-words">{phrase}</span>
          </li>
        ))}
      </ol>

      <p className="mt-8 text-base leading-relaxed text-muted break-words">
        {STORY_AUDIO_SOURCES.map((s, i) => (
          <span key={s.href}>
            {i > 0 ? " · " : ""}
            <a href={s.href} target="_blank" rel="noreferrer" className="underline underline-offset-4">
              {s.label}
            </a>{" "}
            ({s.note})
          </span>
        ))}
      </p>
    </div>
  );
}
