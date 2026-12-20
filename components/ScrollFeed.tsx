"use client";

import { LEVEL_META, currentLevel } from "../lib/level";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { adjectiveById } from "../data/adjectives";
import { wordById } from "../data/content";
import { oralEntries } from "../data/oral";
import { loanwords } from "../data/darija-loanwords";
import { decodedById, trickyWords } from "../data/reading";
import { stories } from "../data/stories";
import { chapterById } from "../data/seasons";
import { trioSentences, verbById } from "../data/verb-master";
import {
  FEED_FILTERS,
  clampFeedIndex,
  feedKindLabel,
  generateFeed,
  goalProgress,
  isDoubleTap,
  pickActiveIndex,
  planFilterChange,
  reshuffleExcludeIds,
  shouldCountSeen,
  summaryDue,
  swipeHintVisible,
  SEEN_SETTLE_MS,
  ACTIVE_RATIO,
  type FeedCard,
  type FeedFilter,
  type TapPoint,
} from "../lib/feed";
import { pick as L } from "../lib/i18n";
import {
  SCROLL_DAILY_GOAL,
  scrollSeenToday,
  toggleScrollLiked,
  toggleScrollSaved,
  withScrollCorrect,
  withScrollSeen,
  type ProgressState,
  type Skill,
} from "../lib/storage";
import type { HelpLang, Word } from "../lib/types";
import { Confetti } from "./ui";

/**
 * 📱 Scroll — TikTok/Reels-style vertical learning feed.
 * One full-screen card per snap, generated from existing data (verbs in
 * 3 tenses, adjectives, conversations, oral, words, reading, stories,
 * micro-quizzes). Answers update the real SRS/progress; mistakes go to
 * the notebook. No audio: Amine reads aloud himself.
 *
 * Layout contract (the fixes for "scroll ma khdamch mzyan"):
 * - The snap container owns the ONLY vertical scroll. Card content never
 *   has its own overflow-y-auto unless it genuinely overflows a short
 *   screen (detected at runtime, with a visible affordance) — an inner
 *   scroller inside a snap card traps the swipe.
 * - Root is fixed with height:100dvh; container and cards are h-full
 *   percentages, so a card is always exactly one container tall even
 *   while mobile browser chrome shows/hides and dvh changes.
 * - Header and bottom action bar are scrims over reserved safe zones:
 *   card content is padded clear of both (incl. safe-area insets), and
 *   the scrims are pointer-events-none except on the controls, so a
 *   swipe can start anywhere.
 * - Seen/XP count only after a card settles ≥600ms or is interacted
 *   with — flying past a card counts for nothing.
 */

const BATCH = 20;

/** Per-card local state, lifted so windowed unmounting can't reset answers. */
interface CardLocalState {
  revealed: boolean;
  picked: string | null;
  known: boolean | null;
  person: 0 | 1 | 3;
}

export function ScrollFeed({
  lang,
  state,
  today,
  update,
  onExit,
  onVerbResult,
  onAdjectiveResult,
  onWordResult,
  onReadingResult,
  onMistake,
  onSkill,
  onEarnXp,
}: {
  lang: HelpLang;
  state: ProgressState;
  today: string;
  update: (fn: (s: ProgressState) => ProgressState) => void;
  onExit: () => void;
  onVerbResult: (verbId: string, correct: boolean) => void;
  onAdjectiveResult: (adjectiveId: string, correct: boolean) => void;
  onWordResult: (word: Word, correct: boolean) => void;
  onReadingResult: (wordId: string, correct: boolean) => void;
  onMistake: (prompt: string, yourAnswer: string, correct: string, skill: Skill, wordId?: string, categoryId?: string) => void;
  onSkill: (skill: Skill, correct: boolean) => void;
  onEarnXp: (xp: number) => void;
}) {
  const [filter, setFilter] = useState<FeedFilter>("all");
  // Epoch increments on every filter change: it remounts cards (fresh
  // local state), re-arms the IntersectionObserver on the new DOM nodes,
  // and namespaces seen/answer bookkeeping per generated feed.
  const [epoch, setEpoch] = useState(0);
  const [cards, setCards] = useState<FeedCard[]>(() => generateFeed(state, "all", { count: BATCH }));
  const [activeIndex, setActiveIndex] = useState(0);
  const [sessionSeen, setSessionSeen] = useState(0);
  const [sessionCorrect, setSessionCorrect] = useState(0);
  const [sessionAnswered, setSessionAnswered] = useState(0);
  const [sessionXp, setSessionXp] = useState(0);
  const [feedStreak, setFeedStreak] = useState(0);
  const [summaryAt, setSummaryAt] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const stateRef = useRef(state);
  stateRef.current = state;
  const cardsRef = useRef(cards);
  cardsRef.current = cards;
  const activeRef = useRef(activeIndex);
  activeRef.current = activeIndex;
  const epochRef = useRef(epoch);
  epochRef.current = epoch;
  const summaryAtRef = useRef(summaryAt);
  summaryAtRef.current = summaryAt;
  const seenRef = useRef<Set<string>>(new Set());
  const cardStateRef = useRef<Map<string, CardLocalState>>(new Map());
  const summaryShownFor = useRef(0);
  const appendingRef = useRef(false);
  const copiedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const seenToday = scrollSeenToday(state, today);
  const goalPct = goalProgress(seenToday, SCROLL_DAILY_GOAL);
  const activeCard = cards[clampFeedIndex(activeIndex, cards.length)];

  const earn = useCallback(
    (xp: number) => {
      if (xp <= 0) return;
      setSessionXp((x) => x + xp);
      onEarnXp(xp);
    },
    [onEarnXp],
  );

  const markSeen = useCallback(
    (index: number, interacted: boolean) => {
      const key = `${epochRef.current}:${index}`;
      const count = shouldCountSeen({
        alreadySeen: seenRef.current.has(key),
        settledMs: interacted ? 0 : SEEN_SETTLE_MS,
        interacted,
      });
      if (!count) return;
      seenRef.current.add(key);
      setSessionSeen((n) => n + 1);
      update((s) => withScrollSeen(s, today));
      earn(1);
    },
    [earn, today, update],
  );

  const handleAnswer = useCallback(
    (correct: boolean) => {
      setSessionAnswered((n) => n + 1);
      if (correct) {
        setSessionCorrect((n) => n + 1);
        setFeedStreak((n) => n + 1);
        update((s) => withScrollCorrect(s, today));
        earn(5);
      } else {
        setFeedStreak(0);
      }
    },
    [earn, today, update],
  );

  // Infinite scroll: keep ~10 cards ahead. The batch is computed outside
  // the state updater (updaters may run twice) and excludes everything
  // recently seen or still queued, so appends never repeat a card.
  useEffect(() => {
    if (appendingRef.current || activeIndex < cards.length - 10) return;
    appendingRef.current = true;
    const prev = cardsRef.current;
    const batch = generateFeed(stateRef.current, filter, {
      count: BATCH,
      excludeIds: reshuffleExcludeIds(prev, activeRef.current),
      avoidFirstKind: prev[prev.length - 1]?.kind,
    });
    setCards([...prev, ...batch]);
  }, [activeIndex, cards.length, filter]);

  useEffect(() => {
    appendingRef.current = false;
  }, [cards.length]);

  // A card counts as seen only once it has settled on screen.
  useEffect(() => {
    const index = activeIndex;
    const timer = setTimeout(() => {
      if (activeRef.current === index) markSeen(index, false);
    }, SEEN_SETTLE_MS);
    return () => clearTimeout(timer);
  }, [activeIndex, epoch, markSeen]);

  // Session summary every 20 seen — but only once the learner has
  // settled on a card, as a dismissible sheet that resumes in place.
  useEffect(() => {
    if (summaryAt !== null) return;
    const milestone = summaryDue(sessionSeen, summaryShownFor.current);
    if (milestone === null) return;
    const timer = setTimeout(() => setSummaryAt(milestone), 900);
    return () => clearTimeout(timer);
  }, [sessionSeen, activeIndex, summaryAt]);

  const dismissSummary = useCallback(() => {
    if (summaryAtRef.current !== null) summaryShownFor.current = summaryAtRef.current;
    setSummaryAt(null);
  }, []);

  const scrollToIndex = useCallback((index: number) => {
    const container = containerRef.current;
    if (!container) return;
    const target = clampFeedIndex(index, cardsRef.current.length);
    const section = container.children[target] as HTMLElement | undefined;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    container.scrollTo({
      top: section ? section.offsetTop : target * container.clientHeight,
      behavior: reduced ? "auto" : "smooth",
    });
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (summaryAtRef.current !== null) dismissSummary();
        else onExit();
      } else if (e.key === "ArrowDown" || e.key === "PageDown") {
        e.preventDefault();
        scrollToIndex(activeRef.current + 1);
      } else if (e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault();
        scrollToIndex(activeRef.current - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [dismissSummary, onExit, scrollToIndex]);

  // Track the active card via IntersectionObserver. Depends on `epoch`
  // as well as length: a filter change swaps every DOM node (new keys)
  // at the same length, and an observer left watching detached nodes
  // would never report the active card again.
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const next = pickActiveIndex(
          entries.map((entry) => ({
            index: Number((entry.target as HTMLElement).dataset.index),
            ratio: entry.intersectionRatio,
          })),
          activeRef.current,
        );
        if (next !== activeRef.current) setActiveIndex(next);
      },
      { root: container, threshold: [ACTIVE_RATIO, 0.9] },
    );
    container.querySelectorAll("[data-index]").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [cards.length, epoch]);

  // Filter change: back to the top before paint (no flash of the old
  // scroll position, no intermediate cards flashing past the observer).
  useLayoutEffect(() => {
    containerRef.current?.scrollTo({ top: 0 });
  }, [epoch]);

  const changeFilter = (next: FeedFilter) => {
    const plan = planFilterChange(filter, next);
    if (!plan) return;
    const prev = cardsRef.current;
    setFilter(plan.filter);
    setEpoch((e) => e + 1);
    cardStateRef.current = new Map();
    setActiveIndex(plan.activeIndex);
    setSummaryAt(null);
    // Session XP / streak / seen counts are kept (plan.keepSession);
    // the new feed avoids the cards he was just looking at.
    setCards(
      generateFeed(stateRef.current, plan.filter, {
        count: BATCH,
        excludeIds: reshuffleExcludeIds(prev, activeRef.current),
        avoidFirstKind: prev[activeRef.current]?.kind,
      }),
    );
  };

  const shareCard = async (card: FeedCard) => {
    markSeen(activeRef.current, true);
    const text = `${card.shareText}\n🦊 Frenchy — français A1`;
    try {
      if (navigator.share) {
        await navigator.share({ text });
        return;
      }
      throw new Error("no share");
    } catch {
      try {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        if (copiedTimer.current) clearTimeout(copiedTimer.current);
        copiedTimer.current = setTimeout(() => setCopied(false), 2000);
      } catch {
        /* clipboard unavailable: nothing to do */
      }
    }
  };

  const liked = activeCard ? (state.scrollLiked ?? []).includes(activeCard.id) : false;
  const saved = activeCard ? (state.scrollSaved ?? []).includes(activeCard.id) : false;

  return (
    <div
      className="fixed inset-0 z-40 bg-[#10181F] text-white"
      style={{ height: "100dvh" }}
      role="region"
      aria-label="Scroll feed"
    >
      {/* snap feed — the only vertical scroller */}
      <div
        ref={containerRef}
        className="h-full overflow-y-auto snap-y snap-mandatory no-scrollbar overscroll-contain"
      >
        {cards.map((card, index) => {
          const mounted = Math.abs(index - activeIndex) <= 2;
          const stateKey = `${epoch}:${index}`;
          return (
            <section
              key={`${epoch}-${card.id}-${index}`}
              data-index={index}
              className="h-full snap-start snap-always relative overflow-hidden"
              style={{ background: `linear-gradient(160deg, ${card.gradient[0]}, ${card.gradient[1]})` }}
              aria-label={feedKindLabel(card.kind, lang)}
              aria-current={index === activeIndex ? "true" : undefined}
            >
              {mounted ? (
                <FeedCardView
                  card={card}
                  lang={lang}
                  isActive={index === activeIndex}
                  savedState={cardStateRef.current.get(stateKey)}
                  onSaveState={(s) => cardStateRef.current.set(stateKey, s)}
                  onInteract={() => markSeen(index, true)}
                  onDoubleTapLike={() => {
                    markSeen(index, true);
                    if (!(stateRef.current.scrollLiked ?? []).includes(card.id)) {
                      update((s) => toggleScrollLiked(s, card.id));
                    }
                  }}
                  onAnswer={handleAnswer}
                  onVerbResult={onVerbResult}
                  onAdjectiveResult={onAdjectiveResult}
                  onWordResult={onWordResult}
                  onReadingResult={onReadingResult}
                  onMistake={onMistake}
                  onSkill={onSkill}
                />
              ) : (
                <div className="h-full flex items-center justify-center text-7xl opacity-60" aria-hidden>
                  {card.emoji}
                </div>
              )}
            </section>
          );
        })}
      </div>

      {/* top overlay: exit + filter chips + goal. Scrim is click-through
          except on controls, so swipes can start on it. */}
      <div className="absolute top-0 left-0 right-0 z-20 pointer-events-none bg-gradient-to-b from-black/45 via-black/20 to-transparent px-3 pb-5 pt-[max(0.5rem,env(safe-area-inset-top))]">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onExit}
            aria-label={L(lang, "Sali mn Scroll", "Exit Scroll", "Quitter Scroll")}
            className="pointer-events-auto touch-manipulation w-11 h-11 shrink-0 rounded-full bg-black/35 backdrop-blur font-black text-lg"
          >
            ✕
          </button>
          <div
            className="pointer-events-auto flex-1 min-w-0 flex gap-1.5 overflow-x-auto no-scrollbar overscroll-x-contain touch-pan-x py-1"
            role="group"
            aria-label="Filter"
          >
            {FEED_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={filter === f.id}
                onClick={() => changeFilter(f.id)}
                className={`touch-manipulation shrink-0 rounded-full px-3 py-2 min-h-[40px] font-extrabold text-sm backdrop-blur ${
                  filter === f.id ? "bg-white text-[#1E2A32]" : "bg-black/35 text-white"
                }`}
              >
                {f.emoji} {L(lang, f.darija, f.english, f.francais)}
              </button>
            ))}
          </div>
          <div className="relative w-11 h-11 shrink-0" aria-label={`${seenToday}/${SCROLL_DAILY_GOAL}`}>
            <svg viewBox="0 0 100 100" className="w-11 h-11 -rotate-90">
              <circle cx="50" cy="50" r="42" fill="rgba(0,0,0,.35)" stroke="rgba(255,255,255,.35)" strokeWidth="11" />
              <circle
                cx="50" cy="50" r="42" fill="none" stroke="#9A7200" strokeWidth="11" strokeLinecap="round"
                strokeDasharray={`${goalPct * 264} 264`}
              />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center font-black text-[11px]">{seenToday}</span>
          </div>
        </div>
        <div className="flex items-center gap-2 mt-1 font-extrabold text-sm">
          <span className="rounded-full px-3 py-1 text-white font-black" style={{ backgroundColor: LEVEL_META[currentLevel(state)].color }}>🎚️ {currentLevel(state)}</span>
          <span className="bg-black/35 backdrop-blur rounded-full px-3 py-1">📱 {sessionSeen} {L(lang, "cartes", "cards", "cartes")}</span>
          <span className="bg-black/35 backdrop-blur rounded-full px-3 py-1">⭐ +{sessionXp} XP</span>
          {feedStreak >= 2 && (
            <span className="bg-black/35 backdrop-blur rounded-full px-3 py-1 anim-pop">🔥 {feedStreak}</span>
          )}
          {copied && <span className="bg-leaf rounded-full px-3 py-1 anim-pop">✓ {L(lang, "Tcopia!", "Copied!", "Copié !")}</span>}
        </div>
        <div
          className="mt-2 h-1.5 rounded-full bg-white/25 overflow-hidden"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={SCROLL_DAILY_GOAL}
          aria-valuenow={Math.min(seenToday, SCROLL_DAILY_GOAL)}
          aria-label={L(lang, "Hadaf lyoum", "Today's goal", "Objectif du jour")}
        >
          <div
            className="h-full w-full origin-left rounded-full bg-sun transition-transform duration-500"
            style={{ transform: `scaleX(${goalPct})` }}
          />
        </div>
      </div>

      {/* swipe hint, first cards only */}
      <div
        aria-hidden
        className={`absolute left-1/2 -translate-x-1/2 z-20 pointer-events-none transition-opacity duration-500 ${
          swipeHintVisible(activeIndex, sessionSeen) ? "opacity-100" : "opacity-0"
        }`}
        style={{ bottom: "calc(env(safe-area-inset-bottom) + 10.5rem)" }}
      >
        <span className="anim-bounce-soft inline-block bg-black/40 backdrop-blur rounded-full px-4 py-2 font-black">
          ↑ {L(lang, "Swipe lfo9", "Swipe up", "Swipe vers le haut")}
        </span>
      </div>

      {/* bottom action bar — always above the safe area, same place on
          every card; acts on the active card. */}
      <div
        className="absolute bottom-0 left-0 right-0 z-20 pointer-events-none bg-gradient-to-t from-black/45 via-black/20 to-transparent px-4 pt-6"
        style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
      >
        <div className="mx-auto w-full max-w-md flex items-center gap-3">
          <button
            type="button"
            aria-label={liked ? "Unlike" : "Like"}
            aria-pressed={liked}
            onClick={() => {
              if (!activeCard) return;
              markSeen(activeRef.current, true);
              update((s) => toggleScrollLiked(s, activeCard.id));
            }}
            className="pointer-events-auto touch-manipulation w-12 h-12 shrink-0 rounded-full bg-black/35 backdrop-blur text-2xl flex items-center justify-center"
          >
            <span className={liked ? "" : "grayscale opacity-70"}>❤️</span>
          </button>
          <button
            type="button"
            aria-label={saved ? "Unsave" : "Save"}
            aria-pressed={saved}
            onClick={() => {
              if (!activeCard) return;
              markSeen(activeRef.current, true);
              update((s) => toggleScrollSaved(s, activeCard.id));
            }}
            className="pointer-events-auto touch-manipulation w-12 h-12 shrink-0 rounded-full bg-black/35 backdrop-blur text-2xl flex items-center justify-center"
          >
            <span className={saved ? "" : "grayscale opacity-70"}>⭐</span>
          </button>
          <button
            type="button"
            aria-label={L(lang, "Partager / copier", "Share / copy", "Partager / copier")}
            onClick={() => activeCard && shareCard(activeCard)}
            className="pointer-events-auto touch-manipulation w-12 h-12 shrink-0 rounded-full bg-black/35 backdrop-blur text-2xl flex items-center justify-center"
          >
            ↗️
          </button>
          <button
            type="button"
            onClick={() => scrollToIndex(activeRef.current + 1)}
            aria-label={L(lang, "Carte li moraha", "Next card", "Carte suivante")}
            className="pointer-events-auto touch-manipulation ml-auto shrink-0 bg-white text-[#1E2A32] rounded-full px-5 py-3 min-h-[48px] font-black"
          >
            ↓ {L(lang, "Li moraha", "Next", "Suivante")}
          </button>
        </div>
      </div>

      {/* session summary: dismissible sheet, resumes at the same card */}
      {summaryAt !== null && (
        <div className="fixed inset-0 z-30 flex items-end sm:items-center justify-center" role="dialog" aria-label={`${summaryAt} cartes`}>
          <button
            type="button"
            aria-label={L(lang, "Sedd", "Close", "Fermer")}
            onClick={dismissSummary}
            className="absolute inset-0 bg-ink/60 backdrop-blur-sm touch-manipulation"
          />
          <div className="relative bg-paper text-ink rounded-t-4xl sm:rounded-4xl shadow-card p-6 w-full max-w-sm text-center anim-pop mx-3 mb-[max(0.75rem,env(safe-area-inset-bottom))]">
            <button
              type="button"
              onClick={dismissSummary}
              aria-label={L(lang, "Sedd", "Close", "Fermer")}
              className="absolute top-3 right-3 w-10 h-10 rounded-full bg-cream font-black touch-manipulation"
            >
              ✕
            </button>
            <div className="text-6xl">🦊🎉</div>
            <h2 className="font-black text-2xl mt-2">
              {summaryAt} {L(lang, "cartes! Bravo!", "cards! Bravo!", "cartes ! Bravo !")}
            </h2>
            <div className="grid grid-cols-3 gap-2 mt-4">
              <div className="bg-cream rounded-2xl py-3">
                <div className="font-black text-xl">{sessionSeen}</div>
                <div className="font-bold text-ink/70 text-xs">📱 {L(lang, "cartes", "cards", "cartes")}</div>
              </div>
              <div className="bg-cream rounded-2xl py-3">
                <div className="font-black text-xl">{sessionCorrect}/{sessionAnswered}</div>
                <div className="font-bold text-ink/70 text-xs">🎯 {L(lang, "s7a7", "correct", "correct")}</div>
              </div>
              <div className="bg-cream rounded-2xl py-3">
                <div className="font-black text-xl">+{sessionXp}</div>
                <div className="font-bold text-ink/70 text-xs">⭐ XP</div>
              </div>
            </div>
            <p className="font-semibold text-ink/70 mt-3">
              {L(lang,
                `Hadaf lyoum: ${seenToday}/${SCROLL_DAILY_GOAL} cartes`,
                `Today's goal: ${seenToday}/${SCROLL_DAILY_GOAL} cards`,
                `Objectif du jour : ${seenToday}/${SCROLL_DAILY_GOAL} cartes`)}
            </p>
            <button
              type="button"
              onClick={dismissSummary}
              className="btn-chunky touch-manipulation w-full mt-4 rounded-2xl py-3.5 font-black text-white bg-leaf min-h-[52px]"
            >
              📱 {L(lang, "Kammel scrolli", "Keep scrolling", "Continuer à scroller")}
            </button>
            <button
              type="button"
              onClick={onExit}
              className="touch-manipulation w-full mt-2 rounded-2xl py-3 font-extrabold bg-cream min-h-[48px]"
            >
              {L(lang, "Safi daba", "Done for now", "C'est fini pour le moment")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- one card ---------------- */

interface CardCallbacks {
  onAnswer: (correct: boolean) => void;
  onVerbResult: (verbId: string, correct: boolean) => void;
  onAdjectiveResult: (adjectiveId: string, correct: boolean) => void;
  onWordResult: (word: Word, correct: boolean) => void;
  onReadingResult: (wordId: string, correct: boolean) => void;
  onMistake: (prompt: string, yourAnswer: string, correct: string, skill: Skill, wordId?: string, categoryId?: string) => void;
  onSkill: (skill: Skill, correct: boolean) => void;
}

/** Secondary lines disappear on short / landscape screens instead of
 *  pushing the card into an inner scroll. */
const SECONDARY = "[@media(max-height:640px)]:hidden";
const H_BIG =
  "font-black break-words mt-1 leading-[1.05] text-[clamp(2rem,10vw,3.75rem)] [@media(max-height:640px)]:text-3xl";
const H_MED =
  "font-black break-words mt-1 leading-[1.1] text-[clamp(1.6rem,8vw,3rem)] [@media(max-height:640px)]:text-2xl";
const EMOJI_BIG = "text-6xl [@media(max-height:640px)]:text-4xl";

function FeedCardView({
  card,
  lang,
  isActive,
  savedState,
  onSaveState,
  onInteract,
  onDoubleTapLike,
  ...cb
}: {
  card: FeedCard;
  lang: HelpLang;
  isActive: boolean;
  savedState?: CardLocalState;
  onSaveState: (s: CardLocalState) => void;
  onInteract: () => void;
  onDoubleTapLike: () => void;
} & CardCallbacks) {
  const [heartBurst, setHeartBurst] = useState(0);
  const [flipSignal, setFlipSignal] = useState(0);
  const [canScrollInner, setCanScrollInner] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const pressRef = useRef<{ x: number; y: number; t: number; ignore: boolean } | null>(null);
  const lastTapRef = useRef<TapPoint | null>(null);
  const singleTapTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const burstTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (singleTapTimer.current) clearTimeout(singleTapTimer.current);
      if (burstTimer.current) clearTimeout(burstTimer.current);
    },
    [],
  );

  // Inner scroll is a last resort for genuinely overflowing content on
  // short screens — detected, never assumed. When it is on, a visible
  // affordance says so and overscroll stays contained in the card.
  useEffect(() => {
    const wrap = wrapRef.current;
    const inner = innerRef.current;
    if (!wrap || !inner || typeof ResizeObserver === "undefined") return;
    const check = () => setCanScrollInner(inner.offsetHeight > wrap.clientHeight + 4);
    check();
    const ro = new ResizeObserver(check);
    ro.observe(wrap);
    ro.observe(inner);
    return () => ro.disconnect();
  }, []);

  // Taps are tracked on the card background only: presses that start on
  // a button/link never flip or like, and a press that moves (a swipe)
  // or lingers (a long-press) is not a tap at all.
  const onPointerDown = (e: React.PointerEvent) => {
    const target = e.target as HTMLElement;
    pressRef.current = {
      x: e.clientX,
      y: e.clientY,
      t: Date.now(),
      ignore: Boolean(target.closest("button, a, input, textarea, select, [data-no-tap]")),
    };
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const press = pressRef.current;
    pressRef.current = null;
    if (!press || press.ignore) return;
    const now = Date.now();
    if (now - press.t > 400) return;
    if (Math.hypot(e.clientX - press.x, e.clientY - press.y) > 12) return;
    const tap: TapPoint = { t: now, x: e.clientX, y: e.clientY };
    if (isDoubleTap(lastTapRef.current, tap)) {
      if (singleTapTimer.current) clearTimeout(singleTapTimer.current);
      lastTapRef.current = null;
      onDoubleTapLike();
      setHeartBurst(now);
      if (burstTimer.current) clearTimeout(burstTimer.current);
      burstTimer.current = setTimeout(() => setHeartBurst(0), 900);
    } else {
      lastTapRef.current = tap;
      if (singleTapTimer.current) clearTimeout(singleTapTimer.current);
      // Single background tap flips reveal cards (word/oral/reading);
      // it waits out the double-tap window so the two never fight.
      singleTapTimer.current = setTimeout(() => {
        lastTapRef.current = null;
        setFlipSignal((n) => n + 1);
      }, 360);
    }
  };

  const { main, know } = CardBody({
    card,
    lang,
    savedState,
    onSaveState,
    flipSignal,
    onInteract,
    ...cb,
  });

  return (
    <div
      className="h-full flex flex-col px-4 touch-pan-y"
      style={{
        paddingTop: "calc(env(safe-area-inset-top) + 7.75rem)",
        paddingBottom: "calc(env(safe-area-inset-bottom) + 5.5rem)",
      }}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => {
        pressRef.current = null;
      }}
    >
      {heartBurst > 0 && (
        <div key={heartBurst} className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none" aria-hidden>
          <span className="text-8xl anim-heart-burst">❤️</span>
        </div>
      )}
      <div ref={wrapRef} className="relative flex-1 min-h-0 w-full max-w-md mx-auto flex flex-col">
        <div
          className={`flex-1 min-h-0 flex flex-col no-scrollbar ${
            canScrollInner ? "overflow-y-auto overscroll-contain" : "overflow-hidden"
          }`}
        >
          {/* m-auto centers short content and scrolls long content
              correctly (justify-center would clip the top). */}
          <div ref={innerRef} className="m-auto w-full py-2">
            <span className="inline-block bg-black/30 backdrop-blur rounded-full px-3 py-1 font-black text-white/95 text-xs uppercase tracking-wide">
              {feedKindLabel(card.kind, lang)}
            </span>
            {main}
          </div>
        </div>
        {canScrollInner && isActive && (
          <span className="absolute bottom-1 right-1 pointer-events-none bg-black/45 backdrop-blur rounded-full px-3 py-1 font-extrabold text-xs anim-pop">
            ↓ {L(lang, "Scrolli lte7t", "Scroll inside", "Scroll dans la carte")}
          </span>
        )}
      </div>
      {/* Kan3refha / Mazal slot: same place on every card, clear of the
          bottom action bar; empty (but reserved) on choice cards. */}
      <div className="shrink-0 w-full max-w-md mx-auto min-h-[68px] flex flex-col justify-center pt-2">
        {know}
      </div>
    </div>
  );
}

function Panel({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-black/25 backdrop-blur rounded-4xl p-4 sm:p-5 mt-3 shadow-card [@media(max-height:640px)]:p-3 [@media(max-height:640px)]:mt-2">
      {children}
    </div>
  );
}

function KnowButtons({
  lang,
  done,
  onKnow,
}: {
  lang: HelpLang;
  done: boolean;
  onKnow: (known: boolean) => void;
}) {
  if (done) {
    return <p className="font-black text-center anim-pop">✓ {L(lang, "Tsajlat! Swipe l carte li moraha ↑", "Saved! Swipe to the next card ↑", "C'est noté ! Swipe à la carte suivante ↑")}</p>;
  }
  return (
    <div className="grid grid-cols-2 gap-2">
      <button type="button" onClick={(e) => { e.stopPropagation(); onKnow(false); }} className="btn-chunky touch-manipulation rounded-2xl py-3.5 min-h-[52px] font-black bg-white/20 backdrop-blur">
        ↺ {L(lang, "Mazal", "Not yet", "Pas encore")}
      </button>
      <button type="button" onClick={(e) => { e.stopPropagation(); onKnow(true); }} className="btn-chunky touch-manipulation rounded-2xl py-3.5 min-h-[52px] font-black bg-leaf text-white">
        ✓ {L(lang, "Kan3refha", "I know it", "Je connais")}
      </button>
    </div>
  );
}

function ChoiceOptions({
  options,
  answer,
  picked,
  onPick,
}: {
  options: string[];
  answer: string;
  picked: string | null;
  onPick: (option: string) => void;
}) {
  return (
    <div className="grid gap-2 mt-3 [@media(max-height:640px)]:mt-2">
      {options.map((option) => {
        const isAnswer = option === answer;
        const isPicked = option === picked;
        const cls =
          picked === null
            ? "bg-white text-[#1E2A32]"
            : isAnswer
              ? "bg-leaf text-white"
              : isPicked
                ? "bg-coral text-white anim-shake"
                : "bg-white/40 text-white";
        return (
          <button
            key={option}
            type="button"
            disabled={picked !== null}
            onClick={(e) => { e.stopPropagation(); onPick(option); }}
            className={`btn-chunky touch-manipulation rounded-2xl px-4 py-3 min-h-[48px] font-extrabold text-left break-words [@media(max-height:640px)]:py-2 [@media(max-height:640px)]:min-h-[42px] ${cls}`}
          >
            {picked !== null && isAnswer ? "✓ " : picked !== null && isPicked ? "✕ " : ""}
            {option}
          </button>
        );
      })}
    </div>
  );
}

function RevealButton({ label, onReveal }: { label: string; onReveal: () => void }) {
  return (
    <button
      type="button"
      onClick={(e) => { e.stopPropagation(); onReveal(); }}
      className="btn-chunky touch-manipulation w-full rounded-2xl py-4 min-h-[56px] font-black bg-white text-[#1E2A32] text-lg [@media(max-height:640px)]:py-3 [@media(max-height:640px)]:min-h-[48px]"
    >
      {label}
    </button>
  );
}

/**
 * Card content split into `main` (centered) and `know` (pinned slot).
 * Called as a plain function by FeedCardView so its hooks live in the
 * card component — do not call it conditionally.
 */
function CardBody({
  card,
  lang,
  savedState,
  onSaveState,
  flipSignal,
  onInteract,
  ...cb
}: {
  card: FeedCard;
  lang: HelpLang;
  savedState?: CardLocalState;
  onSaveState: (s: CardLocalState) => void;
  flipSignal: number;
  onInteract: () => void;
} & CardCallbacks): { main: React.ReactNode; know: React.ReactNode } {
  const [revealed, setRevealed] = useState(savedState?.revealed ?? false);
  const [person, setPerson] = useState<0 | 1 | 3>(savedState?.person ?? 0);
  const [picked, setPicked] = useState<string | null>(savedState?.picked ?? null);
  const [known, setKnown] = useState<boolean | null>(savedState?.known ?? null);

  // Persist local state so scrolling >2 cards away (window unmount) and
  // back cannot reset an answer and double-count XP/SRS.
  useEffect(() => {
    onSaveState({ revealed, picked, known, person });
  }, [revealed, picked, known, person, onSaveState]);

  const reveal = useCallback(() => {
    if (revealed) return;
    setRevealed(true);
    onInteract();
  }, [revealed, onInteract]);

  useEffect(() => {
    if (flipSignal > 0) reveal();
  }, [flipSignal, reveal]);

  const answerChoice = (option: string, answer: string, onResult: (correct: boolean) => void) => {
    if (picked !== null) return;
    onInteract();
    setPicked(option);
    const correct = option === answer;
    onResult(correct);
    cb.onAnswer(correct);
  };

  const knowButtons = (onKnow: (known: boolean) => void) => (
    <KnowButtons
      lang={lang}
      done={known !== null}
      onKnow={(k) => {
        if (known !== null) return;
        onInteract();
        setKnown(k);
        onKnow(k);
      }}
    />
  );

  switch (card.kind) {
    case "verb": {
      const verb = verbById[card.itemId];
      if (!verb) return { main: null, know: null };
      const trio = trioSentences(verb, person);
      const personLabel = person === 0 ? "je" : person === 1 ? "tu" : "on / nous";
      return {
        main: (
          <div>
            <h2 className={H_BIG}>{verb.infinitive}</h2>
            <p className="font-bold text-white/90 text-lg mt-1 [@media(max-height:640px)]:text-base">
              {L(lang, verb.darija, verb.english, verb.francais)}
            </p>
            <Panel>
              <div className="grid gap-2.5 [@media(max-height:640px)]:gap-1.5">
                {trio.map((row, i) => (
                  <div key={row.tense} className="flex items-start gap-2.5">
                    <span className="text-2xl shrink-0 [@media(max-height:640px)]:text-lg" aria-hidden>{["🟠", "🟢", "🔵"][i]}</span>
                    <span className="font-extrabold text-lg sm:text-xl break-words [@media(max-height:640px)]:text-base">{row.sentence}</span>
                  </div>
                ))}
              </div>
              <div className="flex gap-2 mt-4 [@media(max-height:640px)]:mt-2" role="group" aria-label="Person">
                {([0, 1, 3] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    aria-pressed={person === p}
                    onClick={(e) => { e.stopPropagation(); setPerson(p); }}
                    className={`touch-manipulation rounded-full px-4 py-2 min-h-[44px] font-black ${person === p ? "bg-white text-[#1E2A32]" : "bg-white/20"}`}
                  >
                    {p === 0 ? "je" : p === 1 ? "tu" : "on"}
                  </button>
                ))}
                <span className={`ml-auto font-bold text-white/85 self-center ${SECONDARY}`}>🗣️ {L(lang, "9raha b soutek!", "Read it aloud!", "Lis à voix haute !")}</span>
              </div>
              <span className="sr-only">{personLabel}</span>
            </Panel>
          </div>
        ),
        know: knowButtons((k) => {
          cb.onVerbResult(verb.id, k);
          cb.onSkill("grammaire", k);
          cb.onAnswer(k);
        }),
      };
    }
    case "adjective": {
      const adj = adjectiveById[card.itemId];
      if (!adj) return { main: null, know: null };
      const opposite = adj.oppositeId ? adjectiveById[adj.oppositeId] : undefined;
      return {
        main: (
          <div>
            <div className={EMOJI_BIG} aria-hidden>{adj.emoji}</div>
            <h2 className={H_MED}>
              {adj.masc} <span className="text-white/70">/</span> {adj.fem}
            </h2>
            <p className="font-bold text-white/90 text-lg mt-1 [@media(max-height:640px)]:text-base">
              {L(lang, adj.darija, adj.english, adj.francais)}
              {opposite && <span className={SECONDARY}> · ↔️ {L(lang, "l3aks", "opposite", "contraire")} : <b>{opposite.masc} / {opposite.fem}</b></span>}
            </p>
            <Panel>
              <p className={`font-extrabold text-xl break-words [@media(max-height:640px)]:text-lg ${SECONDARY}`}>« {adj.example} »</p>
              <p className="font-black text-2xl mt-3 break-words [@media(max-height:640px)]:text-xl [@media(max-height:640px)]:mt-0">{card.prompt}</p>
              <ChoiceOptions
                options={card.options}
                answer={card.answer}
                picked={picked}
                onPick={(option) =>
                  answerChoice(option, card.answer, (correct) => {
                    cb.onAdjectiveResult(adj.id, correct);
                    cb.onSkill("grammaire", correct);
                    if (!correct) cb.onMistake(card.prompt, option, card.answer, "grammaire");
                  })
                }
              />
              {picked !== null && (
                <p className="font-bold mt-3 anim-pop break-words">
                  {picked === card.answer ? "🎉 " : "🦊 "}
                  {adj.example} — {L(lang, adj.darija, adj.english, adj.francais)}
                </p>
              )}
            </Panel>
          </div>
        ),
        know: null,
      };
    }
    case "conversation": {
      return {
        main: (
          <div>
            <h2 className={H_MED}>
              {L(lang, "Jawb b tari9a s7i7a", "Reply the right way", "Réponds correctement")}
            </h2>
            <Panel>
              {card.npcLine && (
                <div className="flex items-start gap-2.5">
                  <span className="text-3xl shrink-0 [@media(max-height:640px)]:text-2xl" aria-hidden>🧑</span>
                  <div className="bg-white text-[#1E2A32] rounded-3xl rounded-bl-md px-4 py-3 font-bold break-words min-w-0">
                    <span className="block text-xs font-black text-ink/60">{card.npcSpeaker}</span>
                    <span className="line-clamp-3">{card.npcLine}</span>
                  </div>
                </div>
              )}
              <p className="font-extrabold text-lg mt-3 break-words [@media(max-height:640px)]:text-base [@media(max-height:640px)]:mt-2">
                {L(lang, card.promptDarija, card.promptEn, card.promptEn)}
              </p>
              <ChoiceOptions
                options={card.options}
                answer={card.answer}
                picked={picked}
                onPick={(option) =>
                  answerChoice(option, card.answer, (correct) => {
                    cb.onSkill("conversation", correct);
                    if (!correct) cb.onMistake(card.promptEn, option, card.answer, "conversation");
                  })
                }
              />
              {picked !== null && (
                <p className="font-bold mt-3 anim-pop break-words">
                  {picked === card.answer ? "🎉 " : "🦊 "}
                  {L(lang, card.whyDarija, card.whyEn, card.whyEn)}
                </p>
              )}
            </Panel>
          </div>
        ),
        know: null,
      };
    }
    case "oral": {
      const entry = oralEntries.find((e) => e.id === card.itemId);
      if (!entry) return { main: null, know: null };
      const registerLabel =
        entry.register === "amis"
          ? L(lang, "👯 Ghir m3a shab", "👯 Friends only", "👯 Avec les amis")
          : entry.register === "attention"
            ? L(lang, "⚠️ Attention — 3refha, ma tsta3melhach bzaf", "⚠️ Careful — recognize it", "⚠️ Attention — à reconnaître")
            : L(lang, "✅ Neutre — koul nhar", "✅ Neutral — everyday", "✅ Neutre — tous les jours");
      return {
        main: (
          <div>
            <h2 className={H_MED}>{entry.written}</h2>
            <span className="inline-block bg-black/30 backdrop-blur rounded-full px-3 py-1.5 font-extrabold text-sm mt-3">{registerLabel}</span>
            <Panel>
              {revealed ? (
                <div className="anim-pop">
                  <p className="font-black text-3xl break-words [@media(max-height:640px)]:text-2xl">« {entry.oral} »</p>
                  <p className="font-bold text-white/90 mt-2 break-words">
                    {L(lang, entry.darija, entry.english, entry.francais)}
                  </p>
                  <p className={`font-semibold text-white/85 mt-2 break-words ${SECONDARY}`}>💬 {entry.example}</p>
                  <p className={`font-semibold text-white/75 text-sm mt-2 break-words ${SECONDARY}`}>
                    {L(lang, entry.noteDarija, entry.noteEn, entry.francais)}
                  </p>
                </div>
              ) : (
                <RevealButton
                  label={`🗣️ ${L(lang, "Kifach kaytgol f l'oral? 9iss bach tchouf", "How is it said out loud? Tap to reveal", "Comment on le dit à l'oral ? Touche pour voir")}`}
                  onReveal={reveal}
                />
              )}
            </Panel>
          </div>
        ),
        know: revealed
          ? knowButtons((k) => {
              cb.onSkill("oral", k);
              cb.onAnswer(k);
            })
          : null,
      };
    }
    case "word": {
      const word = wordById.get(card.itemId);
      if (!word) return { main: null, know: null };
      return {
        main: (
          <div>
            <h2 className={H_BIG}>{word.fr}</h2>
            <Panel>
              {revealed ? (
                <div className="anim-pop">
                  <p className="font-black text-2xl break-words [@media(max-height:640px)]:text-xl">{L(lang, word.darija, word.english, word.definitionFr)}</p>
                  {lang !== "francais" && <p className="font-semibold text-white/85 mt-1 break-words">🇫🇷 {word.definitionFr}</p>}
                  <p className="font-semibold text-white/90 mt-3 break-words">💬 {word.exampleFr}</p>
                  <p className={`font-semibold text-white/75 break-words ${SECONDARY}`}>{word.exampleEn}</p>
                </div>
              ) : (
                <RevealButton
                  label={`👀 ${L(lang, "Chnou kat3ni? 9iss bach t9leb", "What does it mean? Tap to flip", "Qu'est-ce que ça veut dire ? Touche pour retourner")}`}
                  onReveal={reveal}
                />
              )}
            </Panel>
          </div>
        ),
        know: revealed
          ? knowButtons((k) => {
              cb.onWordResult(word, k);
              cb.onSkill("vocabulaire", k);
              cb.onAnswer(k);
            })
          : null,
      };
    }
    case "darija": {
      const w = loanwords.find((x) => x.id === card.itemId);
      if (!w) return { main: null, know: null };
      return {
        main: (
          <div>
            <h2 className={H_BIG}>{w.darija} <span dir="rtl" lang="ar">{w.arabic}</span></h2>
            <p className="font-bold text-white/90 text-lg mt-1">{L(lang, "Katgolha kol nhar… chno hiya b français?", "You say it every day… what's it in French?", "Tu le dis chaque jour… en français ?")}</p>
            <Panel>
              {revealed ? (
                <div className="anim-pop">
                  <p className="font-black text-3xl break-words">🇫🇷 {w.french}</p>
                  <p className="font-bold text-white/90 mt-2 break-words">🗣️ {w.pronDarija} → {w.pronFr}{w.shift !== "same" ? " · ⚠️ faux ami" : ""}</p>
                  <p className="font-semibold text-white/90 mt-2 break-words">🇲🇦 {w.exampleDarija}</p>
                  <p className="font-semibold text-white/90 break-words">🇫🇷 {w.exampleFr}</p>
                </div>
              ) : (
                <RevealButton
                  label={`🇲🇦 ${L(lang, "9iss bach tchouf l'asel français", "Tap to see the French origin", "Touche pour voir l'origine française")}`}
                  onReveal={reveal}
                />
              )}
            </Panel>
          </div>
        ),
        know: revealed
          ? knowButtons((k) => {
              cb.onSkill("vocabulaire", k);
              cb.onAnswer(k);
            })
          : null,
      };
    }
    case "reading": {
      const tricky = card.source === "tricky" ? trickyWords.find((w) => w.id === card.itemId) : undefined;
      const decoded = card.source === "decoded" ? decodedById[card.itemId] : undefined;
      const word = tricky?.word ?? decoded?.word;
      if (!word) return { main: null, know: null };
      const chunks = tricky?.chunks ?? decoded!.chunks;
      const silent = tricky?.silentChunks ?? decoded!.silentChunks;
      const syllables = tricky?.syllables ?? decoded!.syllables;
      const meaning = tricky
        ? L(lang, tricky.meaning.darija, tricky.meaning.english, tricky.meaning.francais)
        : L(lang, decoded!.meaning.darija, decoded!.meaning.english, decoded!.meaning.francais);
      return {
        main: (
          <div>
            <h2 className={H_BIG}>{word}</h2>
            <p className="font-bold text-white/90 text-lg mt-1 [@media(max-height:640px)]:text-base">{meaning}{tricky ? ` · ${tricky.ipa}` : ""}</p>
            <Panel>
              {revealed ? (
                <div className="anim-pop">
                  <p className="font-black text-3xl sm:text-4xl break-words [@media(max-height:640px)]:text-2xl" aria-label={chunks.join(" ")}>
                    {chunks.map((chunk, i) => (
                      <span key={i}>
                        {i > 0 && <span className="text-white/80">·</span>}
                        <span className={silent.includes(i) ? "opacity-40 line-through" : ""}>{chunk}</span>
                      </span>
                    ))}
                  </p>
                  <p className="font-extrabold text-xl mt-3 break-words [@media(max-height:640px)]:text-lg [@media(max-height:640px)]:mt-2">
                    {syllables.join("-")} <span className={`text-white/75 text-base ${SECONDARY}`}>({L(lang, "l'accent f syllabe lakhera", "stress on the last syllable", "l'accent sur la dernière syllabe")})</span>
                  </p>
                  {silent.length > 0 && (
                    <p className={`font-semibold text-white/85 mt-2 ${SECONDARY}`}>
                      🤫 {L(lang, "Les lettres b gris = muettes, ma kaytsma3ouch", "Grey letters are silent", "Les lettres grises sont muettes")}
                    </p>
                  )}
                  {tricky && (
                    <p className="font-semibold text-white/90 mt-2 break-words">
                      {L(lang, tricky.why.darija, tricky.why.english, tricky.why.francais)}
                    </p>
                  )}
                  <p className={`font-bold mt-3 ${SECONDARY}`}>🗣️ {L(lang, "9raha b soutek daba!", "Read it aloud now!", "Lis-le à voix haute maintenant !")}</p>
                </div>
              ) : (
                <RevealButton
                  label={`🔍 ${L(lang, "Fakek lkelma: les groupes w les lettres muettes", "Decode it: groups and silent letters", "Décode le mot : groupes et lettres muettes")}`}
                  onReveal={reveal}
                />
              )}
            </Panel>
          </div>
        ),
        know: revealed
          ? knowButtons((k) => {
              cb.onReadingResult(card.itemId, k);
              cb.onSkill("lecture", k);
              cb.onAnswer(k);
            })
          : null,
      };
    }
    case "story": {
      const foundChapter = chapterById(card.storyId);
      const story = foundChapter
        ? {
            emoji: foundChapter.season.emoji,
            titleFr: foundChapter.chapter.titleFr,
            paragraphs: foundChapter.chapter.paragraphs,
            questions: foundChapter.chapter.questions.map((q) => ({
              q: q.q, options: q.options, answer: q.answer,
              whyDarija: q.whyDarija, whyEn: q.whyEn,
            })),
          }
        : stories.find((s) => s.id === card.storyId);
      const question = story?.questions[card.questionIndex];
      if (!story || !question) return { main: null, know: null };
      const excerpt = story.paragraphs[0].split(". ").slice(0, 2).join(". ") + ".";
      return {
        main: (
          <div>
            <div className={EMOJI_BIG} aria-hidden>{story.emoji}</div>
            <h2 className={H_MED}>{story.titleFr}</h2>
            <Panel>
              <p className="font-semibold text-lg leading-relaxed break-words line-clamp-4 [@media(max-height:640px)]:text-base">{excerpt}</p>
              <p className="font-black text-xl mt-3 break-words [@media(max-height:640px)]:text-lg [@media(max-height:640px)]:mt-2">{question.q}</p>
              <ChoiceOptions
                options={question.options}
                answer={question.options[question.answer]}
                picked={picked}
                onPick={(option) =>
                  answerChoice(option, question.options[question.answer], (correct) => {
                    cb.onSkill("lecture", correct);
                    if (!correct) cb.onMistake(question.q, option, question.options[question.answer], "lecture");
                  })
                }
              />
              {picked !== null && (
                <p className="font-bold mt-3 anim-pop break-words">
                  {picked === question.options[question.answer] ? "🎉 " : "🦊 "}
                  {L(lang, question.whyDarija, question.whyEn, question.whyEn)}
                </p>
              )}
            </Panel>
          </div>
        ),
        know: null,
      };
    }
    case "quiz": {
      return {
        main: (
          <div>
            <h2 className={H_MED}>
              {L(lang, "Micro-quiz!", "Micro-quiz!", "Micro-quiz !")}
            </h2>
            <Panel>
              <p className="font-black text-2xl sm:text-3xl break-words [@media(max-height:640px)]:text-xl">{card.prompt}</p>
              <p className="font-bold text-white/85 mt-1 break-words">
                {L(lang, card.subDarija, card.subEn, card.subFr)}
              </p>
              <ChoiceOptions
                options={card.options}
                answer={card.answer}
                picked={picked}
                onPick={(option) =>
                  answerChoice(option, card.answer, (correct) => {
                    cb.onSkill(card.skill, correct);
                    if (card.target?.type === "verb") cb.onVerbResult(card.target.id, correct);
                    if (card.target?.type === "adjective") cb.onAdjectiveResult(card.target.id, correct);
                    if (card.target?.type === "word") {
                      const word = wordById.get(card.target.id);
                      if (word) cb.onWordResult(word, correct);
                    }
                    if (!correct) cb.onMistake(card.prompt, option, card.answer, card.skill);
                  })
                }
              />
              {picked !== null && (
                <p className="font-bold mt-3 anim-pop break-words">
                  {picked === card.answer ? "🎉 " : "🦊 "}
                  {L(lang, card.whyDarija, card.whyEn, card.whyFr)}
                </p>
              )}
            </Panel>
            {picked === card.answer && <Confetti pieces={28} />}
          </div>
        ),
        know: null,
      };
    }
  }
}
