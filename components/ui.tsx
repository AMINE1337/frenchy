"use client";

/**
 * Frenchy blocks — the only pieces screens are built from
 * (Orbit-adapted design system, see DESIGN-SYSTEM.md).
 *
 * Quiet neutral chrome, rich moments: blocks are neutral (surface steps,
 * ink/muted text, pill buttons, no shadows). Color enters only as the
 * accent, as a state tone (ok/warning/error), or inside a moment
 * (Scroll, Games, mascot, confetti, tense highlights) via an explicit
 * `color` prop. Legacy exports at the bottom keep old screens working
 * while they migrate onto these blocks.
 */
import { useEffect, useMemo, useState } from "react";
import type { HelpLang } from "../lib/types";
import { darijaAr } from "../lib/darija-ar";
import { mascotLines } from "../lib/i18n";
import { SoulFox } from "./SoulFox";
import { haptic } from "../lib/soul";

type Tone = "ok" | "warning" | "error" | "neutral" | "sky" | "accent";
type BtnVariant = "primary" | "secondary" | "outline" | "small" | "link" | "danger" | "icon";

const cx = (...parts: Array<string | false | undefined>) => parts.filter(Boolean).join(" ");

/* ---------------- Sheet / Panel / Card ---------------- */

/** The page's content on a phone: one surface, 28px top corners. */
export function Sheet({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cx("bg-surface text-ink rounded-t-sheet sm:rounded-sheet", className)}>
      {children}
    </div>
  );
}

/** A section of a page. `title`/`action` render the panel head. */
export function Panel({
  children,
  title,
  action,
  icon,
  count,
  className = "",
  bodyClassName = "",
}: {
  children?: React.ReactNode;
  title?: React.ReactNode;
  action?: React.ReactNode;
  icon?: React.ReactNode;
  count?: React.ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section className={cx("bg-surface text-ink border border-line rounded-xl p-4 sm:p-5", className)}>
      {(title != null || action != null) && (
        <div className="flex items-center gap-3 mb-3">
          {title != null && (
            <PanelTitle icon={icon} count={count} className="flex-1 min-w-0">
              {title}
            </PanelTitle>
          )}
          {action}
        </div>
      )}
      <div className={bodyClassName}>{children}</div>
    </section>
  );
}

export function PanelTitle({
  children,
  icon,
  count,
  action,
  className = "",
}: {
  children: React.ReactNode;
  icon?: React.ReactNode;
  count?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <h2 className={cx("t-panel flex items-center gap-2 min-w-0", className)}>
      {icon != null && <span aria-hidden className="shrink-0">{icon}</span>}
      <span className="min-w-0 break-words">{children}</span>
      {count != null && <CountPill>{count}</CountPill>}
      {action}
    </h2>
  );
}

/**
 * One thing that stands on its own. On the bare page it is surface with a
 * hairline; `flat` (inside a Panel/Sheet) is surface-2 with no line.
 * With onClick/href it opens, and a › after the title says so.
 */
export function Card({
  children,
  title,
  meta,
  subtitle,
  trailing,
  pill,
  icon,
  onClick,
  href,
  flat = false,
  className = "",
}: {
  children?: React.ReactNode;
  title?: React.ReactNode;
  meta?: React.ReactNode;
  subtitle?: React.ReactNode;
  trailing?: React.ReactNode;
  pill?: React.ReactNode;
  icon?: React.ReactNode;
  onClick?: () => void;
  href?: string;
  flat?: boolean;
  className?: string;
}) {
  const cls = cx(
    "block w-full text-left text-ink rounded-lg p-4",
    flat ? "bg-surface2" : "bg-surface border border-line",
    (onClick || href) && "pressable",
    className,
  );
  const inner = (
    <>
      {(title != null || trailing != null || pill != null) && (
        <div className="flex items-start gap-3">
          {icon != null && <span aria-hidden className="shrink-0 text-xl leading-none">{icon}</span>}
          <div className="flex-1 min-w-0">
            {title != null && (
              <div className="t-row break-words">
                {title}
                {(onClick || href) && <span aria-hidden className="text-muted"> ›</span>}
              </div>
            )}
            {(meta ?? subtitle) != null && <Meta className="mt-0.5">{meta ?? subtitle}</Meta>}
          </div>
          {pill ?? trailing}
        </div>
      )}
      {children}
    </>
  );
  if (href) return <a href={href} className={cls}>{inner}</a>;
  if (onClick) return <button type="button" onClick={onClick} className={cls}>{inner}</button>;
  return <div className={cls}>{inner}</div>;
}

/* ---------------- Row / Figure / Progress / Meta ---------------- */

/**
 * An item in a list: a leading mark, title + at most one meta line,
 * at most one trailing pill or button. No box around it.
 */
export function Row({
  children,
  title,
  meta,
  subtitle,
  leading,
  icon,
  trailing,
  pill,
  onClick,
  href,
  divider = false,
  className = "",
}: {
  children?: React.ReactNode;
  title?: React.ReactNode;
  meta?: React.ReactNode;
  subtitle?: React.ReactNode;
  leading?: React.ReactNode;
  icon?: React.ReactNode;
  trailing?: React.ReactNode;
  pill?: React.ReactNode;
  onClick?: () => void;
  href?: string;
  divider?: boolean;
  className?: string;
}) {
  const cls = cx(
    "soul-stagger flex min-h-[56px] items-center gap-3 w-full text-left text-ink py-3 min-w-0",
    divider && "border-b border-line last:border-b-0",
    (onClick || href) && "pressable",
    className,
  );
  const inner = (
    <>
      {(leading ?? icon) != null && <span aria-hidden className="shrink-0">{leading ?? icon}</span>}
      <span className="flex-1 min-w-0">
        {title != null && <span dir="auto" className="t-row block break-words">{title}</span>}
        {(meta ?? subtitle) != null && <Meta className="mt-0.5">{meta ?? subtitle}</Meta>}
        {children}
      </span>
      {(pill ?? trailing) != null && <span className="shrink-0">{pill ?? trailing}</span>}
    </>
  );
  if (href) return <a href={href} className={cls}>{inner}</a>;
  if (onClick) return <button type="button" onClick={onClick} className={cls}>{inner}</button>;
  return <div className={cls}>{inner}</div>;
}

/** The one number that matters on a card. Never repeat it elsewhere. */
export function Figure({
  value,
  label,
  children,
  className = "",
}: {
  value?: React.ReactNode;
  label?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cx("flex items-baseline gap-2 min-w-0", className)}>
      <b className="t-figure">{value ?? children}</b>
      {label != null && <span className="t-meta break-words">{label}</span>}
    </div>
  );
}

/**
 * One goal or share. `value` is a fraction 0–1. Accent when it has no
 * state; `tone` for a state, `color` only inside a moment.
 */
export function Progress({
  value,
  tone,
  color,
  height = 8,
  label,
  className = "",
}: {
  value: number;
  tone?: Tone;
  color?: string;
  height?: number;
  label?: string;
  className?: string;
}) {
  const pct = Math.min(100, Math.max(0, Math.round(value * 100)));
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      aria-label={label}
      className={cx("w-full rounded-pill bg-[rgb(var(--line))] overflow-hidden", tone && `tone-${tone}`, className)}
      style={{ height }}
    >
      <div
        className="h-full rounded-pill transition-all duration-500"
        style={{
          width: `${pct}%`,
          backgroundColor: color ?? (tone ? "var(--tone-dot)" : "rgb(var(--accent))"),
        }}
      />
    </div>
  );
}

/** The last quiet line of a card or row: one span per fact. */
export function Meta({
  children,
  items,
  className = "",
}: {
  children?: React.ReactNode;
  items?: React.ReactNode[];
  className?: string;
}) {
  return (
    <p className={cx("t-meta flex flex-wrap gap-x-3 gap-y-0.5 break-words", className)}>
      {items ? items.map((item, i) => <span key={i}>{item}</span>) : children}
    </p>
  );
}

/* ---------------- Pills ---------------- */

/** A state in words. Green/amber/red always mean a state, never decoration. */
export function Pill({
  children,
  tone = "neutral",
  dot = false,
  className = "",
}: {
  children: React.ReactNode;
  tone?: Tone;
  dot?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cx(
        `tone-${tone}`,
        "inline-flex max-w-full items-center gap-1.5 rounded-pill px-2.5 py-1 text-xs font-semibold break-words",
        className,
      )}
      style={{ backgroundColor: "var(--tone-tint)", color: "var(--tone)" }}
    >
      {dot && (
        <span aria-hidden className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: "var(--tone-dot)" }} />
      )}
      {children}
    </span>
  );
}

/** How many, beside a title. */
export function CountPill({
  children,
  count,
  className = "",
}: {
  children?: React.ReactNode;
  count?: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cx(
        "inline-flex items-center justify-center min-w-6 h-6 px-2 rounded-pill bg-control text-ink2 text-xs font-semibold tabular-nums shrink-0",
        className,
      )}
    >
      {count ?? children}
    </span>
  );
}

/* ---------------- Buttons ---------------- */

const BTN_VARIANTS: Record<BtnVariant, string> = {
  primary: "bg-primary text-onPrimary min-h-[48px] px-5 py-3 text-base",
  secondary: "bg-control text-ink hover:bg-controlHover min-h-[48px] px-5 py-3 text-base",
  outline: "bg-transparent text-ink border border-line hover:bg-surface2 min-h-[48px] px-5 py-3 text-base",
  small: "bg-control text-ink hover:bg-controlHover min-h-[44px] px-3.5 py-2 text-sm",
  link: "bg-transparent text-accentInk min-h-[44px] px-1 py-2 text-base underline-offset-4 hover:underline text-start",
  danger: "bg-badTint text-bad min-h-[48px] px-5 py-3 text-base",
  icon: "bg-control text-ink hover:bg-controlHover w-11 h-11 p-0 text-base",
};

/**
 * Pills. `primary` is the one main action of a view (ink/off-white);
 * `secondary` is a tonal fill; `outline` is a secondary action inside a
 * card; `small` sits in rows; `link` leaves the flow; an icon alone is
 * round. `color` is only for a moment/state fill (white text assumed).
 */
export function Btn({
  children,
  variant = "primary",
  onClick,
  href,
  disabled,
  type = "button",
  color,
  style,
  icon,
  className = "",
  ...rest
}: {
  children?: React.ReactNode;
  variant?: BtnVariant;
  onClick?: () => void;
  href?: string;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
  color?: string;
  style?: React.CSSProperties;
  icon?: React.ReactNode;
  className?: string;
  "aria-label"?: string;
  "aria-pressed"?: boolean;
  "aria-haspopup"?: boolean | "dialog" | "menu" | "listbox";
  "aria-expanded"?: boolean;
  title?: string;
}) {
  const cls = cx(
    "btn-chunky inline-flex items-center justify-center gap-2 rounded-pill font-semibold break-words",
    BTN_VARIANTS[variant],
    color && "text-white",
    className,
  );
  const mergedStyle = color ? { backgroundColor: color, ...style } : style;
  const inner = (
    <>
      {icon != null && <span aria-hidden className="shrink-0">{icon}</span>}
      {children}
    </>
  );
  const press = () => { if (variant === "primary") haptic(10); onClick?.(); };
  if (href && !disabled) {
    return (
      <a href={href} onClick={press} className={cls} style={mergedStyle} {...rest}>
        {inner}
      </a>
    );
  }
  return (
    <button type={type} disabled={disabled} onClick={press} className={cls} style={mergedStyle} {...rest}>
      {inner}
    </button>
  );
}

/* ---------------- Tabs / Segmented / Field / Empty / Heading ---------------- */

type TabItem = { id?: string; value?: string; label: React.ReactNode; count?: React.ReactNode };

/** The views of one page: plain words on a hairline, ink bar on the open one. */
export function Tabs({
  items,
  value,
  active,
  onChange,
  onSelect,
  children,
  className = "",
  ariaLabel,
}: {
  items?: Array<TabItem | string>;
  value?: string;
  active?: string;
  onChange?: (id: string) => void;
  onSelect?: (id: string) => void;
  children?: React.ReactNode;
  className?: string;
  ariaLabel?: string;
}) {
  const current = value ?? active;
  const pick = onChange ?? onSelect;
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cx("flex gap-4 overflow-x-auto no-scrollbar border-b border-line", className)}
    >
      {items
        ? items.map((item) => {
            const tab: TabItem = typeof item === "string" ? { id: item, label: item } : item;
            const id = tab.id ?? tab.value ?? String(tab.label);
            const selected = id === current;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => pick?.(id)}
                className={cx(
                  "shrink-0 inline-flex min-h-[44px] items-center gap-1.5 pb-2 -mb-px text-[15px] border-b-2 whitespace-nowrap",
                  selected
                    ? "text-ink font-semibold border-ink"
                    : "text-muted font-normal border-transparent",
                )}
              >
                {tab.label}
                {tab.count != null && <CountPill>{tab.count}</CountPill>}
              </button>
            );
          })
        : children}
    </div>
  );
}

/** Segmented choices (language, level, mode). Selected = primary pill. */
export function Segmented({
  options,
  value,
  onChange,
  ariaLabel,
  className = "",
}: {
  options: Array<{ value: string; label: React.ReactNode } | string>;
  value: string;
  onChange: (value: string) => void;
  ariaLabel?: string;
  className?: string;
}) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={cx("inline-flex max-w-full overflow-x-auto no-scrollbar bg-control rounded-pill p-1 gap-1", className)}
    >
      {options.map((option) => {
        const opt = typeof option === "string" ? { value: option, label: option } : option;
        const selected = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(opt.value)}
            className={cx(
              "shrink-0 rounded-pill px-3 py-2 min-h-[44px] text-sm whitespace-nowrap pressable",
              selected ? "bg-primary text-onPrimary font-semibold" : "text-ink2 font-medium",
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

/**
 * A form field: label, control, one hint or error line. Pass an input as
 * children for full control, or value/onChange for a plain text input.
 */
export function Field({
  label,
  hint,
  error,
  children,
  value,
  onChange,
  placeholder,
  type = "text",
  name,
  id,
  className = "",
}: {
  label?: React.ReactNode;
  hint?: React.ReactNode;
  error?: React.ReactNode;
  children?: React.ReactNode;
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  type?: string;
  name?: string;
  id?: string;
  className?: string;
}) {
  return (
    <label className={cx("block min-w-0", className)}>
      {label != null && (
        <span className="block text-[13px] font-medium text-ink2 mb-1.5">{label}</span>
      )}
      {children ?? (
        <input
          id={id}
          name={name}
          type={type}
          value={value}
          placeholder={placeholder}
          onChange={onChange ? (e) => onChange(e.target.value) : undefined}
          className="w-full min-h-[48px] bg-surface2 text-ink border border-line rounded-r px-4 py-3 outline-none"
        />
      )}
      {error != null ? (
        <span className="block text-sm text-bad mt-1.5">{error}</span>
      ) : hint != null ? (
        <Meta className="mt-1.5">{hint}</Meta>
      ) : null}
    </label>
  );
}

/** A whole page (or panel) with nothing yet: icon, title, one line, action. */
export function Empty({
  icon = "🦊",
  title,
  children,
  description,
  action,
  actionLabel,
  onAction,
  className = "",
}: {
  icon?: React.ReactNode;
  title?: React.ReactNode;
  children?: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  actionLabel?: React.ReactNode;
  onAction?: () => void;
  className?: string;
}) {
  return (
    <div className={cx("text-center py-8 px-4", className)}>
      <div
        aria-hidden
        className="mx-auto w-14 h-14 rounded-full bg-control grid place-items-center text-2xl"
      >
        {icon}
      </div>
      {title != null && <div className="t-row mt-3">{title}</div>}
      {(description ?? children) != null && (
        <p className="t-body mt-1 max-w-sm mx-auto break-words">{description ?? children}</p>
      )}
      {action != null ? (
        <div className="mt-4">{action}</div>
      ) : actionLabel != null ? (
        <Btn className="mt-4" onClick={onAction}>{actionLabel}</Btn>
      ) : null}
    </div>
  );
}

/**
 * Page heading. `quiet`: the toolbar already names the place, so the
 * title stays for screen readers and the subtitle becomes the headline.
 */
export function Heading({
  title,
  subtitle,
  children,
  action,
  eyebrow,
  quiet = false,
  className = "",
}: {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  children?: React.ReactNode;
  action?: React.ReactNode;
  eyebrow?: React.ReactNode;
  quiet?: boolean;
  className?: string;
}) {
  const sub = subtitle ?? children;
  return (
    <header className={cx("flex items-start gap-3 min-w-0", className)}>
      <div className="flex-1 min-w-0">
        {eyebrow != null && <Meta>{eyebrow}</Meta>}
        {title != null && <h1 className={quiet ? "sr-only" : "t-page break-words"}>{title}</h1>}
        {sub != null && (
          <p className={cx(quiet ? "t-page break-words" : "t-body mt-1 break-words")}>{sub}</p>
        )}
      </div>
      {action}
    </header>
  );
}

/* ---------------- Legacy exports (migrate screens off these) ---------------- */

/**
 * Legacy primary button. No `color` = the neutral primary Btn. An explicit
 * `color` is kept as an inline moment/state fill (story, game, tense) with
 * white text, until that screen migrates and drops the prop.
 */
export function ChunkyButton({
  children,
  onClick,
  color,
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
    <Btn variant="primary" color={color} onClick={onClick} disabled={disabled} className={className}>
      {children}
    </Btn>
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
    <Btn variant="secondary" onClick={onClick} className={className}>
      {children}
    </Btn>
  );
}

/** Legacy alias of Progress (value = fraction 0–1). */
export const ProgressBar = Progress;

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

/** Mascot is a moment; its bubble is neutral, no shadow. */
export function Mascot({ lang, line, size = "text-6xl" }: { lang: HelpLang; line?: string; size?: string }) {
  const [idx] = useState(() => Math.floor(Math.random() * mascotLines[lang].length));
  const raw = line ?? mascotLines[lang][idx];
  const text = lang === "darija" ? darijaAr(raw) : raw;
  return (
    <div className="flex items-end gap-3 anim-slide-up">
      <SoulFox mood="happy" size={size === "text-5xl" ? 56 : 72} />
      <div dir={lang === "darija" ? "rtl" : undefined} lang={lang === "darija" ? "ar" : undefined} className="relative bg-surface2 text-ink rounded-lg rounded-bl-sm px-4 py-3 font-medium max-w-[82%] sm:max-w-[75%] min-w-0 break-words">
        {text}
      </div>
    </div>
  );
}

const CONFETTI_COLORS = ["#178A4C", "#9A7200", "#D63A3A", "#12809A", "#7C5CBF", "#C2187A"];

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

/** State tint surface + the one primary action. Floating, so shadow-float. */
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
  useEffect(() => { haptic(ok ? 14 : [12, 40, 12]); }, [ok]);
  return (
    <div
      className={`fixed bottom-[calc(var(--bottom-nav-h)+env(safe-area-inset-bottom))] md:bottom-0 left-0 right-0 z-40 anim-slide-up shadow-float border-t border-line ${ok ? "bg-good" : "bg-bad"}`}
      role="status"
    >
      <div className="mx-auto max-w-2xl px-3 sm:px-4 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] flex flex-wrap items-center gap-2 sm:gap-3">
        <span className="hidden min-[400px]:block shrink-0"><SoulFox mood={ok ? "celebrating" : "thinking"} size={52} /></span>
        <div className="flex-1 min-w-0">
          <div className={`font-semibold text-lg ${ok ? "text-good" : "text-bad"}`}>
            {title}
            {ok && <span aria-hidden className="soul-xp-float ml-2 text-sm font-bold text-[rgb(var(--warn))]">+XP</span>}
          </div>
          {detail && <div className="text-ink2 font-medium break-words">{detail}</div>}
        </div>
        <Btn variant="primary" onClick={onContinue} className="min-h-[52px] flex-1 min-[400px]:flex-none">
          {continueLabel}
        </Btn>
      </div>
    </div>
  );
}

/** Skeleton loading for lazy sections: neutral blocks, no shadows. */
export function SkeletonCards({ label = "Chargement…" }: { label?: string }) {
  return (
    <div role="status" aria-label={label} className="py-2">
      <div className="flex items-center gap-3">
        <SoulFox mood="thinking" size={48} />
        <div className="flex-1 min-w-0">
          <div className="h-5 w-2/5 max-w-[180px] rounded-pill bg-control animate-pulse" />
          <div className="h-4 w-3/5 max-w-[240px] rounded-pill bg-control animate-pulse mt-2" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 mt-5" aria-hidden>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="bg-surface border border-line rounded-lg p-4 animate-pulse">
            <div className="w-11 h-11 rounded-r bg-control" />
            <div className="h-4 w-3/4 rounded-pill bg-control mt-3" />
            <div className="h-3.5 w-1/2 rounded-pill bg-control mt-2" />
          </div>
        ))}
      </div>
      <div className="bg-surface border border-line rounded-lg p-4 mt-3 animate-pulse" aria-hidden>
        <div className="h-4 w-1/3 rounded-pill bg-control" />
        <div className="h-3.5 w-2/3 rounded-pill bg-control mt-2.5" />
      </div>
    </div>
  );
}
