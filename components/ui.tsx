"use client";

import { useEffect, useMemo, useState } from "react";
import type { HelpLang } from "../lib/types";
import { mascotLines } from "../lib/i18n";

export function ChunkyButton({
  children,
  onClick,
  color = "#2FBF71",
  className = "",
  disabled,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  color?: string;
  className?: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      style={{ backgroundColor: color }}
      className={`btn-chunky rounded-2xl px-5 py-3 font-extrabold text-white text-base sm:text-lg ${className}`}
    >
      {children}
    </button>
  );
}

export function GhostButton({
  children,
  onClick,
  className = "",
}: {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`btn-chunky rounded-2xl px-5 py-3 font-extrabold bg-white text-ink border-2 border-ink/10 ${className}`}
    >
      {children}
    </button>
  );
}

export function ProgressBar({ value, color = "#2FBF71", height = 14 }: { value: number; color?: string; height?: number }) {
  const pct = Math.min(100, Math.max(0, Math.round(value * 100)));
  return (
    <div className="w-full rounded-full bg-ink/10 overflow-hidden" style={{ height }}>
      <div
        className="h-full rounded-full transition-all duration-500"
        style={{ width: `${pct}%`, backgroundColor: color }}
      />
    </div>
  );
}

export function Stars({ n, size = "text-lg" }: { n: number; size?: string }) {
  return (
    <span className={size} aria-label={`${n} stars`}>
      {[0, 1, 2].map((i) => (
        <span key={i} className={i < n ? "" : "opacity-25 grayscale"}>
          ⭐
        </span>
      ))}
    </span>
  );
}

export function Mascot({ lang, line, size = "text-6xl" }: { lang: HelpLang; line?: string; size?: string }) {
  const [idx] = useState(() => Math.floor(Math.random() * mascotLines[lang].length));
  const text = line ?? mascotLines[lang][idx];
  return (
    <div className="flex items-end gap-3 anim-slide-up">
      <div className={`${size} anim-float leading-none`} aria-hidden>
        🦊
      </div>
      <div className="relative bg-white rounded-3xl rounded-bl-md px-4 py-3 shadow-card font-bold text-ink max-w-[75%]">
        {text}
      </div>
    </div>
  );
}

const CONFETTI_COLORS = ["#2FBF71", "#FFC93C", "#FF6B6B", "#3EC1D3", "#7C5CBF", "#F15BB5"];

export function Confetti({ pieces = 60 }: { pieces?: number }) {
  const items = useMemo(
    () =>
      Array.from({ length: pieces }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 0.6,
        duration: 2.2 + Math.random() * 1.6,
        size: 7 + Math.random() * 8,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        round: Math.random() > 0.5,
      })),
    [pieces],
  );
  const [show, setShow] = useState(true);
  useEffect(() => {
    const id = setTimeout(() => setShow(false), 4500);
    return () => clearTimeout(id);
  }, []);
  if (!show) return null;
  return (
    <div aria-hidden>
      {items.map((p) => (
        <span
          key={p.id}
          className="confetti-piece"
          style={{
            left: `${p.left}vw`,
            width: p.size,
            height: p.round ? p.size : p.size * 0.45,
            backgroundColor: p.color,
            borderRadius: p.round ? "50%" : 2,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
          }}
        />
      ))}
    </div>
  );
}

export function FeedbackBanner({
  ok,
  title,
  detail,
  onContinue,
  continueLabel,
}: {
  ok: boolean;
  title: string;
  detail?: string;
  onContinue: () => void;
  continueLabel: string;
}) {
  return (
    <div
      className={`fixed bottom-0 left-0 right-0 z-40 anim-slide-up ${ok ? "bg-[#D9F7E3]" : "bg-[#FFE0E0]"}`}
      role="status"
    >
      <div className="mx-auto max-w-2xl px-4 py-4 pb-6 flex items-center gap-3">
        <div className="text-4xl">{ok ? "🎉" : "🦊"}</div>
        <div className="flex-1 min-w-0">
          <div className={`font-extrabold text-lg ${ok ? "text-leafdark" : "text-[#C92C52]"}`}>{title}</div>
          {detail && <div className="text-ink/80 font-semibold">{detail}</div>}
        </div>
        <ChunkyButton color={ok ? "#2FBF71" : "#FF6B6B"} onClick={onContinue}>
          {continueLabel}
        </ChunkyButton>
      </div>
    </div>
  );
}
