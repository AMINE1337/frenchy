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
import { INTERVIEW_CHAPTERS, INTERVIEW_LEVELS, INTERVIEW_SCRIPT, type InterviewLevel } from "../data/interview-script";
import { pronunciationGuide } from "../lib/street-pedagogy";
import { VoiceRecorder } from "./VoiceRecorder";

interface AudioStoryConfig {
  titleDarija: string; titleEnglish: string; titleFrench: string;
  subtitleDarija: string; subtitleEnglish: string; subtitleFrench: string;
  audio: { src: string; downloadName: string; durationLabel: string; sizeLabel: string };
  phrases: string[];
  chapters?: { titleDarija: string; titleEnglish: string; titleFrench: string; phrases: string[] }[];
  sources: readonly { label: string; href: string; note: string }[];
}

export function StoryAudio({ lang, onExit }: { lang: HelpLang; onExit: () => void }) {
  return <AudioStoryPlayer lang={lang} onExit={onExit} config={{
    titleDarija: "قصة بصوت حقيقي", titleEnglish: "Story in a real voice", titleFrench: "Histoire en vraie voix",
    subtitleDarija: "سمع العبارة، عاودها بصوتك في السكات، وغادي تعاود مرة وحدة. صافي، بلا ما تلمس التيليفون.",
    subtitleEnglish: "Hear the phrase, say it aloud in the silence, it repeats once. Then put the phone away.",
    subtitleFrench: "Écoute la phrase, répète-la dans le silence, elle se répète une fois. Puis range le téléphone.",
    audio: STORY_AUDIO, phrases: STORY_AUDIO_PHRASES, sources: STORY_AUDIO_SOURCES,
  }} />;
}

/** جمل المقابلة بصوتي — exact interview script, read aloud by learner.
 * No model audio and no synthetic voice: big sentence, respelling,
 * record own voice, listen back, next. */
export function DayAudio({ lang, onExit }: { lang: HelpLang; onExit: () => void }) {
  const [level, setLevel] = useState<InterviewLevel>("A1");
  const [index, setIndex] = useState(0);
  const lines = INTERVIEW_SCRIPT[level];
  const line = lines[Math.min(index, lines.length - 1)];
  const chapter = INTERVIEW_CHAPTERS.find((c) => c.id === line.chapter) ?? INTERVIEW_CHAPTERS[0];
  const chapterLines = lines.filter((l) => l.chapter === line.chapter);
  const inChapter = chapterLines.indexOf(line) + 1;
  const rtl = lang === "darija";
  const guide = pronunciationGuide(line.fr);
  const chooseLevel = (lv: InterviewLevel) => { setLevel(lv); setIndex(0); };
  return (
    <div className="mx-auto w-full max-w-xl pb-4">
      <button type="button" onClick={onExit} className="pressable flex min-h-[56px] items-center gap-2 rounded-full bg-control px-5 text-lg font-semibold text-ink">
        <span aria-hidden>←</span>{L(lang, "رجع", "Back", "Retour")}
      </button>
      <h1 dir={rtl ? "rtl" : undefined} lang={rtl ? "ar" : undefined} className="mt-8 text-4xl font-semibold leading-tight break-words">
        {L(lang, "جمل المقابلة بصوتي", "Interview sentences in my voice", "Mes phrases d'entretien, avec ma voix")}
      </h1>
      <p dir={rtl ? "rtl" : undefined} lang={rtl ? "ar" : undefined} className="mt-3 text-xl leading-relaxed text-ink2 break-words">
        {L(lang, "قرا الجملة بصوت عالي، سجل صوتك، سمع راسك، ومن بعد دوز للجملة اللي جاية.", "Read the sentence aloud, record yourself, listen back, then go to the next sentence.", "Lis la phrase à voix haute, enregistre-toi, écoute-toi, puis passe à la phrase suivante.")}
      </p>
      <div className="mt-6 flex gap-2" role="tablist" aria-label="Level">
        {INTERVIEW_LEVELS.map((lv) => (
          <button key={lv} type="button" role="tab" aria-selected={level === lv} onClick={() => chooseLevel(lv)}
            className={`pressable flex min-h-[64px] flex-1 items-center justify-center rounded-[var(--r-xl)] text-2xl font-semibold ${level === lv ? "bg-primary text-onPrimary" : "bg-control text-ink"}`}>
            {lv}
          </button>
        ))}
      </div>
      <p dir={rtl ? "rtl" : undefined} lang={rtl ? "ar" : undefined} className="mt-8 text-lg font-semibold text-muted break-words">
        {L(lang, chapter.titleDarija, chapter.titleEnglish, chapter.titleFrench)} · {inChapter}/{chapterLines.length} · {index + 1}/{lines.length}
      </p>
      <div aria-hidden className="mt-3 h-3 overflow-hidden rounded-full bg-control">
        <div className="h-full rounded-full bg-primary" style={{ width: `${((index + 1) / lines.length) * 100}%` }} />
      </div>
      <p lang="fr" className="mt-10 text-4xl font-semibold leading-snug break-words">{line.fr}</p>
      {guide.respelling && <p className="mt-5 text-2xl leading-relaxed text-ink2 break-words">{guide.respelling}</p>}
      <div className="mt-10">
        <VoiceRecorder key={`${level}-${index}`} lang={lang} bare resetKey={`${level}-${index}`} />
      </div>
      <div className="mt-8 flex gap-3">
        <button type="button" disabled={index === 0} onClick={() => setIndex((i) => Math.max(0, i - 1))}
          className="pressable flex min-h-[72px] flex-1 items-center justify-center rounded-[var(--r-xl)] bg-control px-4 text-xl font-semibold text-ink disabled:opacity-40">
          {L(lang, "اللي قبل", "Previous", "Précédente")}
        </button>
        <button type="button" disabled={index >= lines.length - 1} onClick={() => setIndex((i) => Math.min(lines.length - 1, i + 1))}
          className="pressable flex min-h-[72px] flex-[2] items-center justify-center rounded-[var(--r-xl)] bg-primary px-4 text-2xl font-semibold text-onPrimary disabled:opacity-40">
          {L(lang, "الجملة اللي جاية", "Next sentence", "Phrase suivante")}
        </button>
      </div>
      {index >= lines.length - 1 && (
        <button type="button" onClick={() => setIndex(0)} className="pressable mt-4 flex min-h-[64px] w-full items-center justify-center rounded-[var(--r-xl)] bg-control px-4 text-xl font-semibold text-ink">
          {L(lang, "عاود من الأول", "Start again", "Recommencer")}
        </button>
      )}
    </div>
  );
}

function AudioStoryPlayer({ lang, onExit, config }: { lang: HelpLang; onExit: () => void; config: AudioStoryConfig }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const rtl = lang === "darija";

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || typeof navigator === "undefined" || !("mediaSession" in navigator)) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: L(lang, config.titleDarija, config.titleEnglish, config.titleFrench),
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
  }, [lang, config.titleDarija, config.titleEnglish, config.titleFrench]);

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
        {L(lang, config.titleDarija, config.titleEnglish, config.titleFrench)}
      </h1>
      <p
        dir={rtl ? "rtl" : undefined}
        lang={rtl ? "ar" : undefined}
        className="mt-3 text-xl leading-relaxed text-ink2 break-words"
      >
{L(lang, config.subtitleDarija, config.subtitleEnglish, config.subtitleFrench)}
      </p>
      <p className="mt-2 text-lg font-semibold tabular-nums">
        {config.audio.durationLabel} · {config.phrases.length}{" "}
        {L(lang, "عبارة", "phrases", "phrases")} · {config.audio.sizeLabel}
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
        src={config.audio.src}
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
        href={config.audio.src}
        download={config.audio.downloadName}
        className="pressable mt-5 flex min-h-[64px] w-full items-center justify-center rounded-[var(--r-xl)] bg-control px-6 text-xl font-semibold text-ink"
      >
        {L(lang, "نزلها في التيليفون", "Download to your phone", "Télécharger sur ton téléphone")}
        {" "}· {config.audio.sizeLabel}
      </a>

      <h2 dir={rtl ? "rtl" : undefined} lang={rtl ? "ar" : undefined}
        className="mt-12 text-2xl font-semibold">
        {L(lang, "العبارات بالترتيب", "The phrases, in order", "Les phrases, dans l'ordre")}
      </h2>
      {config.chapters ? (
        config.chapters.map((chapter, ci) => {
          const start = config.chapters!.slice(0, ci).reduce((n, c) => n + c.phrases.length, 0);
          return (
            <section key={chapter.titleDarija} className="mt-8">
              <h3 dir={rtl ? "rtl" : undefined} lang={rtl ? "ar" : undefined} className="text-xl font-semibold">
                {L(lang, chapter.titleDarija, chapter.titleEnglish, chapter.titleFrench)}
              </h3>
              <ol className="mt-2 divide-y divide-line">
                {chapter.phrases.map((phrase, i) => (
                  <li key={`${start + i}-${phrase}`} className="flex items-baseline gap-4 py-4">
                    <span aria-hidden className="w-8 shrink-0 text-lg font-semibold tabular-nums text-muted">
                      {start + i + 1}
                    </span>
                    <span lang="fr" className="min-w-0 text-xl leading-relaxed break-words">{phrase}</span>
                  </li>
                ))}
              </ol>
            </section>
          );
        })
      ) : (
        <ol className="mt-4 divide-y divide-line">
          {config.phrases.map((phrase, i) => (
            <li key={`${i}-${phrase}`} className="flex items-baseline gap-4 py-4">
              <span aria-hidden className="w-8 shrink-0 text-lg font-semibold tabular-nums text-muted">
                {i + 1}
              </span>
              <span lang="fr" className="min-w-0 text-xl leading-relaxed break-words">{phrase}</span>
            </li>
          ))}
        </ol>
      )}

      <p className="mt-8 text-base leading-relaxed text-muted break-words">
        {config.sources.map((s, i) => (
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
