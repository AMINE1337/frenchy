"use client";

/**
 * Modal — the ONLY way to render a dialog/sheet in Frenchy.
 *
 * Why a portal is mandatory (Adam screenshot bug, 2026-12-20):
 * the level badge lives inside the sticky header, and the header uses
 * `backdrop-blur`. A `backdrop-filter` (like `filter`, `transform`,
 * `perspective`, `will-change: transform`, …) makes that ancestor the
 * containing block for `position: fixed` descendants — so a
 * `fixed inset-0` sheet rendered inside the header was trapped in the
 * header box: narrow column, top levels cut off, backdrop not covering
 * the page, home cards peeking through, close button unreachable.
 * Portaling to `document.body` escapes every filtered/transformed
 * ancestor, wherever the trigger button lives.
 *
 * Z-index scale (keep in sync everywhere):
 *   z-30        sticky header + mobile bottom nav
 *   z-40        Scroll feed root, feedback banner
 *   z-[60]      toasts (achievement / update) + confetti
 *   z-[70]      Modal (this component) — always above toasts
 * i.e. modal > toast > feed > header/nav.
 * Floating, so it is one of the few things that cast shadow-float;
 * surface/radius come from the design tokens (DESIGN-SYSTEM.md).
 *
 * Behaviour: Esc + backdrop click close, body scroll lock (restores the
 * previous value, ref-counted for nested modals), focus moves to the
 * first focusable element, Tab is trapped inside the panel, and focus
 * returns to the element that opened the modal on close.
 */
import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";

export type ModalPlacement = "sheet" | "center" | "top";

// Ref-counted body scroll lock: nested modals must not unlock early, and
// the last close restores whatever overflow <body> had before.
let scrollLocks = 0;
let previousOverflow = "";

function lockBodyScroll(): () => void {
  if (scrollLocks === 0) {
    previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }
  scrollLocks += 1;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    scrollLocks -= 1;
    if (scrollLocks === 0) document.body.style.overflow = previousOverflow;
  };
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function Modal({
  label,
  onClose,
  title,
  header,
  footer,
  children,
  placement = "sheet",
  maxWidthClass = "max-w-xl",
  surfaceClassName = "bg-surface text-ink",
  panelClassName = "",
  bodyClassName = "",
  backdropClassName = "bg-black/60 backdrop-blur-sm",
  closeLabel = "Close",
}: {
  /** Accessible name for the dialog (aria-label). */
  label: string;
  onClose: () => void;
  /** Sticky header title (rendered left of the ✕). Ignored if `header` set. */
  title?: ReactNode;
  /** Custom sticky header content (e.g. the search input), left of the ✕. */
  header?: ReactNode;
  /** Sticky footer slot (always visible, e.g. a primary action). */
  footer?: ReactNode;
  children: ReactNode;
  /** sheet = bottom sheet on mobile, centered on sm+; top = search-style. */
  placement?: ModalPlacement;
  maxWidthClass?: string;
  /** Explicit bg + explicit text together (dark-mode contrast rule). */
  surfaceClassName?: string;
  panelClassName?: string;
  bodyClassName?: string;
  /** Override for a transparent click-catcher (tap-word sheet). */
  backdropClassName?: string;
  closeLabel?: string;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  // Keep the latest onClose without re-running the mount effect (which
  // would steal focus back / re-lock scroll on every parent re-render).
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const unlock = lockBodyScroll();

    // Focus the first focusable element (search input, else the ✕).
    const panel = panelRef.current;
    const first = panel?.querySelector<HTMLElement>(FOCUSABLE);
    (first ?? panel)?.focus({ preventScroll: true });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        onCloseRef.current();
        return;
      }
      if (e.key !== "Tab" || !panelRef.current) return;
      const focusables = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE),
      ).filter((el) => el.offsetParent !== null || el === document.activeElement);
      if (focusables.length === 0) {
        e.preventDefault();
        return;
      }
      const firstEl = focusables[0];
      const lastEl = focusables[focusables.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === firstEl || !panelRef.current.contains(active))) {
        e.preventDefault();
        lastEl.focus({ preventScroll: true });
      } else if (!e.shiftKey && (active === lastEl || !panelRef.current.contains(active))) {
        e.preventDefault();
        firstEl.focus({ preventScroll: true });
      }
    };
    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.removeEventListener("keydown", onKeyDown, true);
      unlock();
      // Restore focus to the trigger (level badge, search button, …).
      if (previouslyFocused && document.contains(previouslyFocused)) {
        previouslyFocused.focus({ preventScroll: true });
      }
    };
  }, []);

  // Modals only ever open from a client interaction; never render one
  // during SSR (there is no document.body to portal into).
  if (typeof document === "undefined") return null;

  const placementClass =
    placement === "top"
      ? "items-start p-3 sm:p-6"
      : placement === "center"
        ? "items-center p-3 sm:p-6"
        : "items-end sm:items-center p-0 sm:p-6";
  const radiusClass =
    placement === "sheet" ? "rounded-t-sheet sm:rounded-sheet" : "rounded-sheet";

  return createPortal(
    <div
      className={`fixed inset-0 z-[70] flex justify-center ${placementClass} ${backdropClassName}`}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      onClick={(e) => {
        // Backdrop click closes; clicks inside the panel don't.
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        className={`w-full min-w-0 ${maxWidthClass} max-h-[92dvh] flex flex-col shadow-float anim-pop outline-none ${radiusClass} ${surfaceClassName} ${panelClassName}`}
      >
        {/* Sticky header: title/custom slot + always-visible ✕. It sits
            outside the scrollable body, so it can never scroll away. */}
        <div className="shrink-0 flex items-center gap-3 px-4 sm:px-5 pt-4 sm:pt-5 pb-3">
          <div className="flex-1 min-w-0 t-panel">{header ?? title}</div>
          <button
            type="button"
            aria-label={closeLabel}
            onClick={onClose}
            className="w-11 h-11 rounded-pill bg-control hover:bg-controlHover text-ink font-semibold shrink-0 pressable"
          >
            ✕
          </button>
        </div>
        {/* Internal scroll: every level/row stays reachable on short
            screens instead of being cut off above the viewport. */}
        <div
          className={`flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 sm:px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] ${bodyClassName}`}
        >
          {children}
        </div>
        {footer && (
          <div className="shrink-0 border-t border-line px-4 sm:px-5 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
