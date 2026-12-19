"use client";

import { useEffect, useState } from "react";
import { t } from "../lib/i18n";
import { listenOnce, recognitionAvailable, speak, speakChunks, ttsAvailable } from "../lib/speech";
import type { HelpLang } from "../lib/types";

/** Help-language text with correct direction (Darija Arabic = RTL). */
export function Help({ lang, children, className = "" }: { lang: HelpLang; children: React.ReactNode; className?: string }) {
  const rtl = lang === "darija";
  return (
    <span dir={rtl ? "rtl" : "ltr"} lang={rtl ? "ar-MA" : lang === "en" ? "en" : "ar-MA-Latn"} className={className}>
      {children}
    </span>
  );
}

/** French text, always LTR. */
export function Fr({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span dir="ltr" lang="fr" className={className}>
      {children}
    </span>
  );
}

const btn =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-pine focus-visible:ring-offset-2 disabled:opacity-50";
export const btnPrimary = `${btn} bg-terra text-white shadow-card hover:bg-[#b04c28] active:scale-[.98]`;
export const btnPine = `${btn} bg-pine text-white shadow-card hover:bg-[#17493c] active:scale-[.98]`;
export const btnGhost = `${btn} border border-sand bg-paper text-ink hover:border-pine`;
export const btnChip = `${btn} border border-sand bg-paper text-ink hover:border-terra`;

export function ListenButtons({ text, lang, compact = false }: { text: string; lang: HelpLang; compact?: boolean }) {
  const [available, setAvailable] = useState(true);
  useEffect(() => setAvailable(ttsAvailable()), []);
  if (!available) return null;
  return (
    <span className="inline-flex flex-wrap gap-2">
      <button type="button" className={btnPine} aria-label={`${t("listen", lang)}: ${text}`} onClick={() => speak(text)}>
        <span aria-hidden>▶</span> Écouter
      </button>
      {!compact && (
        <button type="button" className={btnGhost} aria-label={`${t("slower", lang)}: ${text}`} onClick={() => speak(text, 0.7)}>
          Plus lent
        </button>
      )}
      {!compact && (
        <button type="button" className={btnGhost} aria-label={`${t("chunk", lang)}: ${text}`} onClick={() => speakChunks(text)}>
          Découper
        </button>
      )}
    </span>
  );
}

interface AnswerBoxProps {
  lang: HelpLang;
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  submitLabel?: string;
  /** Show "I said it out loud" self-check path (mic unavailable / self-assessment). */
  onSelfCheck?: () => void;
  autoFocus?: boolean;
}

/** Big mic + typed fallback. The mic is the primary control, typing always works. */
export function AnswerBox({ lang, value, onChange, onSubmit, submitLabel, onSelfCheck, autoFocus }: AnswerBoxProps) {
  const [listening, setListening] = useState(false);
  const [micNote, setMicNote] = useState<"unavailable" | "denied" | "no-speech" | null>(null);
  const [hasMic, setHasMic] = useState(false);

  useEffect(() => setHasMic(recognitionAvailable()), []);

  async function useMic() {
    setMicNote(null);
    try {
      const transcript = await listenOnce(setListening);
      onChange(transcript);
    } catch (e) {
      const reason = e instanceof Error ? e.message : "unavailable";
      setMicNote(reason === "denied" ? "denied" : reason === "no-speech" ? "no-speech" : "unavailable");
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex items-stretch gap-3">
        <button
          type="button"
          onClick={useMic}
          disabled={listening}
          aria-label={t("speakBtn", lang)}
          aria-pressed={listening}
          className={`flex min-h-16 flex-1 items-center justify-center gap-3 rounded-2xl text-lg font-bold text-white shadow-card transition focus:outline-none focus-visible:ring-2 focus-visible:ring-pine focus-visible:ring-offset-2 active:scale-[.98] ${
            listening ? "animate-pulse bg-terra" : "bg-pine hover:bg-[#17493c]"
          }`}
        >
          <span aria-hidden className="text-2xl">🎙</span>
          {listening ? <Help lang={lang}>{t("listening", lang)}</Help> : <Help lang={lang}>{t("speakBtn", lang)}</Help>}
        </button>
        <button type="button" onClick={onSubmit} disabled={!value.trim()} className={`${btnPrimary} min-h-16 flex-1 text-lg`}>
          <Help lang={lang}>{submitLabel ?? t("check", lang)}</Help>
        </button>
      </div>

      <label className="block">
        <span className="mb-1 block text-sm text-ink/70">
          <Help lang={lang}>{t("orType", lang)}</Help>
        </span>
        <input
          dir="ltr"
          lang="fr"
          type="text"
          value={value}
          autoFocus={autoFocus}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && value.trim()) onSubmit();
          }}
          placeholder="Je te l’envoie…"
          className="min-h-14 w-full rounded-2xl border-2 border-sand bg-paper px-4 text-lg text-ink placeholder:text-ink/35 focus:border-pine focus:outline-none"
        />
      </label>

      {!hasMic && (
        <p className="rounded-xl bg-sand/50 px-3 py-2 text-sm text-ink/80">
          <Help lang={lang}>{t("micUnavailable", lang)}</Help>
        </p>
      )}
      {micNote === "denied" && (
        <p className="rounded-xl bg-sand/50 px-3 py-2 text-sm text-ink/80">
          <Help lang={lang}>{t("micDenied", lang)}</Help>
        </p>
      )}
      {micNote === "no-speech" && (
        <p className="rounded-xl bg-sand/50 px-3 py-2 text-sm text-ink/80">
          <Help lang={lang}>{t("retry", lang)} 🎙</Help>
        </p>
      )}

      {onSelfCheck && (
        <button type="button" onClick={onSelfCheck} className={`${btnGhost} w-full`}>
          <Help lang={lang}>{t("selfCheck", lang)}</Help>
        </button>
      )}
    </div>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`rounded-3xl border border-sand bg-paper p-5 shadow-card ${className}`}>{children}</section>;
}

export function Badge({ children, tone = "sand" }: { children: React.ReactNode; tone?: "sand" | "pine" | "terra" }) {
  const tones = {
    sand: "bg-sand/70 text-ink",
    pine: "bg-pine text-white",
    terra: "bg-terra text-white",
  };
  return <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ${tones[tone]}`}>{children}</span>;
}
