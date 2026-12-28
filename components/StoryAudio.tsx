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
import { INTERVIEW_HELP, INTERVIEW_WHY } from "../data/interview-translations";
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
 * Translation behind a tap, chapter list, search, hard/mastered,
 * repeat count and exact resume. No model audio, no synthetic voice. */
type LineStatus = "hard" | "mastered";
interface ScriptState {
  level: InterviewLevel;
  indexByLevel: Partial<Record<InterviewLevel, number>>;
  status: Record<string, LineStatus>;
  repeats: Record<string, number>;
}
const SCRIPT_KEY = "frenchy-interview-script-v1";

export function DayAudio({ lang, onExit }: { lang: HelpLang; onExit: () => void }) {
  const [level, setLevel] = useState<InterviewLevel>("A1");
  const [index, setIndex] = useState(0);
  const [showTranslation, setShowTranslation] = useState(true);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<Record<string, LineStatus>>({});
  const [repeats, setRepeats] = useState<Record<string, number>>({});
  const [indexByLevel, setIndexByLevel] = useState<Partial<Record<InterviewLevel, number>>>({});
  const [hydrated, setHydrated] = useState(false);
  const lines = INTERVIEW_SCRIPT[level];
  const safeIndex = Math.min(index, lines.length - 1);
  const line = lines[safeIndex];
  const help = INTERVIEW_HELP[level][safeIndex];
  const chapter = INTERVIEW_CHAPTERS.find((c) => c.id === line.chapter) ?? INTERVIEW_CHAPTERS[0];
  const why = INTERVIEW_WHY[line.chapter];
  const chapterLines = lines.filter((l) => l.chapter === line.chapter);
  const inChapter = chapterLines.indexOf(line) + 1;
  const rtl = lang === "darija";
  const guide = pronunciationGuide(line.fr);
  const lineKey = `${level}:${safeIndex}`;
  const mastered = lines.filter((_, i) => status[`${level}:${i}`] === "mastered").length;
  const hard = lines.filter((_, i) => status[`${level}:${i}`] === "hard").length;

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(SCRIPT_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as Partial<ScriptState>;
        if (saved.level && INTERVIEW_LEVELS.includes(saved.level)) setLevel(saved.level);
        if (saved.indexByLevel) {
          setIndexByLevel(saved.indexByLevel);
          const lv = saved.level && INTERVIEW_LEVELS.includes(saved.level) ? saved.level : "A1";
          setIndex(Math.min(saved.indexByLevel[lv] ?? 0, INTERVIEW_SCRIPT[lv].length - 1));
        }
        if (saved.status) setStatus(saved.status);
        if (saved.repeats) setRepeats(saved.repeats);
      }
    } catch { /* resume is a bonus, never a blocker */ }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      const state: ScriptState = { level, indexByLevel: { ...indexByLevel, [level]: safeIndex }, status, repeats };
      window.localStorage.setItem(SCRIPT_KEY, JSON.stringify(state));
    } catch { /* ignore */ }
  }, [hydrated, level, safeIndex, indexByLevel, status, repeats]);

  const goTo = (i: number) => { setIndex(Math.max(0, Math.min(lines.length - 1, i))); setQuery(""); };
  const chooseLevel = (lv: InterviewLevel) => {
    setIndexByLevel((prev) => ({ ...prev, [level]: safeIndex }));
    setLevel(lv);
    setIndex(Math.min(indexByLevel[lv] ?? 0, INTERVIEW_SCRIPT[lv].length - 1));
    setQuery("");
  };
  const toggleStatus = (value: LineStatus) =>
    setStatus((prev) => {
      const next = { ...prev };
      if (next[lineKey] === value) delete next[lineKey]; else next[lineKey] = value;
      return next;
    });

  const q = query.trim().toLowerCase();
  const results = q
    ? lines.map((l, i) => ({ l, i, help: INTERVIEW_HELP[level][i] }))
        .filter(({ l, help: hp }) => `${l.fr} ${hp.da} ${hp.en} ${hp.keywords.join(" ")}`.toLowerCase().includes(q))
        .slice(0, 8)
    : [];

  return (
    <div className="mx-auto w-full max-w-xl pb-36 md:pb-28">
      <div className="flex items-center gap-3">
        <button type="button" onClick={onExit} aria-label={L(lang, "رجع", "Back", "Retour")}
          className="pressable flex min-h-[52px] min-w-[52px] items-center justify-center rounded-full bg-control text-2xl font-semibold text-ink">
          <span aria-hidden>←</span>
        </button>
        <h1 dir={rtl ? "rtl" : undefined} lang={rtl ? "ar" : undefined} className="min-w-0 text-3xl font-semibold leading-tight break-words">
          {L(lang, "جمل المقابلة بصوتي", "Interview sentences in my voice", "Mes phrases d'entretien")}
        </h1>
      </div>
      <p dir={rtl ? "rtl" : undefined} lang={rtl ? "ar" : undefined} className="mt-2 text-lg leading-relaxed text-ink2 break-words">
        {L(lang, "قرا بصوت عالي، سجل صوتك، سمع راسك، ودوز للي جاية.", "Read aloud, record yourself, listen back, then next.", "Lis à voix haute, enregistre-toi, écoute-toi, puis suivante.")}
      </p>

      <div className="mt-5 flex gap-2" role="tablist" aria-label="Level">
        {INTERVIEW_LEVELS.map((lv) => (
          <button key={lv} type="button" role="tab" aria-selected={level === lv} onClick={() => chooseLevel(lv)}
            className={`pressable flex min-h-[56px] flex-1 items-center justify-center rounded-[var(--r-xl)] text-xl font-semibold ${level === lv ? "bg-primary text-onPrimary" : "bg-control text-ink"}`}>
            {lv}
          </button>
        ))}
      </div>

      <div className="-mx-1 mt-4 flex gap-2 overflow-x-auto px-1 pb-1" aria-label={L(lang, "الأجزاء", "Chapters", "Parties")}>
        {INTERVIEW_CHAPTERS.map((c) => {
          const first = lines.findIndex((l) => l.chapter === c.id);
          const total = lines.filter((l) => l.chapter === c.id).length;
          const done = lines.filter((l, i) => l.chapter === c.id && status[`${level}:${i}`] === "mastered").length;
          const active = c.id === line.chapter;
          return (
            <button key={c.id} type="button" onClick={() => goTo(first)}
              className={`pressable flex min-h-[52px] shrink-0 items-center gap-2 rounded-full px-4 text-base font-semibold ${active ? "bg-primary text-onPrimary" : "bg-control text-ink"}`}>
              <span dir={rtl ? "rtl" : undefined} lang={rtl ? "ar" : undefined}>{L(lang, c.titleDarija, c.titleEnglish, c.titleFrench)}</span>
              <span className="tabular-nums opacity-80">{done}/{total}</span>
            </button>
          );
        })}
      </div>

      <label className="mt-4 block">
        <span className="sr-only">{L(lang, "قلب على جملة", "Search phrases", "Chercher une phrase")}</span>
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)}
          placeholder={L(lang, "قلب على جملة…", "Search phrases…", "Chercher une phrase…")}
          className="min-h-[56px] w-full rounded-[var(--r-xl)] border border-line bg-surface px-5 text-lg text-ink placeholder:text-muted" />
      </label>
      {results.length > 0 && (
        <ul className="mt-2 divide-y divide-line rounded-[var(--r-xl)] border border-line bg-surface">
          {results.map(({ l, i }) => (
            <li key={i}>
              <button type="button" onClick={() => goTo(i)} className="pressable flex min-h-[56px] w-full items-center gap-3 px-4 py-3 text-left">
                <span className="shrink-0 font-semibold tabular-nums text-muted">{i + 1}</span>
                <span lang="fr" className="min-w-0 text-lg leading-snug break-words">{l.fr}</span>
                {status[`${level}:${i}`] === "mastered" && <span aria-hidden>✓</span>}
                {status[`${level}:${i}`] === "hard" && <span aria-hidden>★</span>}
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-6 flex flex-wrap items-baseline justify-between gap-2">
        <p dir={rtl ? "rtl" : undefined} lang={rtl ? "ar" : undefined} className="text-lg font-semibold text-muted break-words">
          {L(lang, chapter.titleDarija, chapter.titleEnglish, chapter.titleFrench)} · {inChapter}/{chapterLines.length} · {safeIndex + 1}/{lines.length}
        </p>
        <p dir={rtl ? "rtl" : undefined} lang={rtl ? "ar" : undefined} className="text-base font-semibold text-muted tabular-nums">
          {L(lang, `تقنتي ${mastered} · صعيبة ${hard}`, `Mastered ${mastered} · Hard ${hard}`, `Maîtrisées ${mastered} · Difficiles ${hard}`)}
        </p>
      </div>
      <div aria-hidden className="mt-2 h-3 overflow-hidden rounded-full bg-control">
        <div className="h-full rounded-full bg-primary" style={{ width: `${((safeIndex + 1) / lines.length) * 100}%` }} />
      </div>

      <section className="mt-5 rounded-[var(--r-xl)] border border-line bg-surface px-5 py-6">
        <p lang="fr" className="text-3xl font-semibold leading-snug break-words sm:text-4xl">{line.fr}</p>
        {guide.respelling && <p className="mt-4 text-xl leading-relaxed text-ink2 break-words">{guide.respelling}</p>}
        <div className="mt-4 flex flex-wrap gap-2" aria-label={L(lang, "كلمات مهمة", "Keywords", "Mots importants")}>
          {help.keywords.map((kw) => (
            <span key={kw} lang="fr" className="rounded-full bg-control px-3 py-2 text-base font-semibold">{kw}</span>
          ))}
        </div>
        <button type="button" aria-expanded={showTranslation} onClick={() => setShowTranslation((v) => !v)}
          className="pressable mt-5 flex min-h-[52px] w-full items-center justify-center rounded-[var(--r-xl)] bg-control px-4 text-lg font-semibold text-ink">
          {showTranslation
            ? L(lang, "خبي الترجمة", "Hide translation", "Cacher la traduction")
            : L(lang, "بين الترجمة", "Show translation", "Voir la traduction")}
        </button>
        {showTranslation && (
          <div className="mt-4 space-y-3">
            <p dir="rtl" lang="ar" className="text-2xl leading-relaxed break-words">{help.da}</p>
            {lang !== "darija" && <p className="text-lg leading-relaxed text-ink2 break-words">{help.en}</p>}
            <p dir={rtl ? "rtl" : undefined} lang={rtl ? "ar" : undefined} className="text-base leading-relaxed text-muted break-words">
              {L(lang, why.da, why.en, why.fr)}
            </p>
          </div>
        )}
      </section>

      <div className="mt-5">
        <VoiceRecorder key={lineKey} lang={lang} bare resetKey={lineKey} />
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2">
        <button type="button" onClick={() => setRepeats((prev) => ({ ...prev, [lineKey]: (prev[lineKey] ?? 0) + 1 }))}
          className="pressable flex min-h-[56px] items-center justify-center rounded-[var(--r-xl)] bg-control px-2 text-base font-semibold text-ink">
          {L(lang, `عاودتها ${repeats[lineKey] ?? 0}`, `Repeated ${repeats[lineKey] ?? 0}`, `Répétée ${repeats[lineKey] ?? 0}`)}
        </button>
        <button type="button" aria-pressed={status[lineKey] === "hard"} onClick={() => toggleStatus("hard")}
          className={`pressable flex min-h-[56px] items-center justify-center rounded-[var(--r-xl)] px-2 text-base font-semibold ${status[lineKey] === "hard" ? "bg-primary text-onPrimary" : "bg-control text-ink"}`}>
          {L(lang, "صعيبة عليا", "Hard for me", "Difficile")}
        </button>
        <button type="button" aria-pressed={status[lineKey] === "mastered"} onClick={() => toggleStatus("mastered")}
          className={`pressable flex min-h-[56px] items-center justify-center rounded-[var(--r-xl)] px-2 text-base font-semibold ${status[lineKey] === "mastered" ? "bg-primary text-onPrimary" : "bg-control text-ink"}`}>
          {L(lang, "تقنتها", "Mastered", "Maîtrisée")}
        </button>
      </div>

      <div className="fixed inset-x-0 bottom-[calc(var(--bottom-nav-h)+env(safe-area-inset-bottom))] z-20 border-t border-line bg-canvas px-3 py-3 md:bottom-4 md:border-0 md:bg-transparent md:px-0">
        <div className="mx-auto flex w-full max-w-xl gap-3">
          <button type="button" disabled={safeIndex === 0} onClick={() => goTo(safeIndex - 1)}
            className="pressable flex min-h-[64px] flex-1 items-center justify-center rounded-[var(--r-xl)] bg-control px-4 text-lg font-semibold text-ink disabled:opacity-40">
            {L(lang, "اللي قبل", "Previous", "Précédente")}
          </button>
          {safeIndex >= lines.length - 1 ? (
            <button type="button" onClick={() => goTo(0)}
              className="pressable flex min-h-[64px] flex-[2] items-center justify-center rounded-[var(--r-xl)] bg-primary px-4 text-xl font-semibold text-onPrimary">
              {L(lang, "عاود من الأول", "Start again", "Recommencer")}
            </button>
          ) : (
            <button type="button" onClick={() => goTo(safeIndex + 1)}
              className="pressable flex min-h-[64px] flex-[2] items-center justify-center rounded-[var(--r-xl)] bg-primary px-4 text-xl font-semibold text-onPrimary">
              {L(lang, "الجملة اللي جاية", "Next sentence", "Phrase suivante")}
            </button>
          )}
        </div>
      </div>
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
