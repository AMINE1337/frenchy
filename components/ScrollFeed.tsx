"use client";

import { currentLevel } from "../lib/level";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { adjectiveById } from "../data/adjectives";
import { wordById } from "../data/content";
import { oralEntries } from "../data/oral";
import { loanwords } from "../data/darija-loanwords";
import { decodedById, trickyWords } from "../data/reading";
import { stories } from "../data/stories";
import { personalize } from "../lib/identity";
import { chapterById } from "../data/seasons";
import { TENSE_META } from "../data/seasons-types";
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
  type AnaFeedCard,
  type FeedCard,
  type FeedFilter,
  type TapPoint,
} from "../lib/feed";
import { darijaAr, pick as L } from "../lib/i18n";
import { lookupWord } from "../lib/lookup";
import { checkRecall, scriptById } from "../lib/speaking";
import {
  applyAnaResult,
  buildStoryStream,
  completeEpisode,
  defaultEpisodeId,
  enrollStoryPhrase,
  nextInStoryStream,
  storyPhraseSaved,
  storyReadingScore,
  type EpisodeFeedCard,
  type StoryPhrase,
} from "../lib/scroll-story";
import {
  SCROLL_DAILY_GOAL,
  currentStreak,
  scrollSeenToday,
  storyReadingToday,
  toggleScrollLiked,
  toggleScrollSaved,
  withScrollAnaTyped,
  withScrollEpisode,
  withScrollCorrect,
  withScrollSeen,
  withStorySceneRead,
  type ProgressState,
  type Skill,
} from "../lib/storage";
import type { HelpLang, Word } from "../lib/types";
import { Btn, Confetti, Figure } from "./ui";
import { Modal } from "./Modal";
import { AddToDictionaryButton } from "./Dictionary";
import { inputFromLookup } from "../lib/dictionary";

/**
 * 📱 Scroll — vertical learning feed, one full-screen card per snap.
 * Kolchi mixes verbs/adjectives/conversations/oral/words/reading/Ana
 * kandwi/micro-quizzes. 📖 Histoires is fun story READING: an infinite
 * swipe stream of bite-size story scenes (2–3 big sentences, rotating
 * formats), swipe never gated, next story auto-starts. Answers update
 * the real SRS/progress. No audio: Adam reads aloud himself.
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
  oral?: boolean;
  typed?: string;
  checkedScore?: number | null;
  glossWord?: string | null;
}

/** Old gated-episode saves keyed decisions "decision-0"; scope them. */
function migrateDecisionKeys(
  decisions: Record<string, number>,
  episodeId: string,
): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [key, value] of Object.entries(decisions)) {
    out[key.includes(":decision-") ? key : `${episodeId}:${key}`] = value;
  }
  return out;
}

export function ScrollFeed({
  lang,
  state,
  today,
  update,
  onExit,
  initialFilter = "all",
  initialEpisodeId,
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
  initialFilter?: FeedFilter;
  initialEpisodeId?: string;
}) {
  // 📖 Histoires entry (hub card / deep link) resumes the saved story at
  // its exact scene inside the infinite stream; plain Scroll = Kolchi.
  const [initial] = useState(() => {
    if (initialFilter !== "story") {
      return {
        filter: initialFilter,
        cards: generateFeed(state, initialFilter, { count: BATCH }),
        activeIndex: 0,
        episodeId: null as string | null,
        decisions: {} as Record<string, number>,
        answers: {} as Record<string, boolean>,
      };
    }
    const episodeId = initialEpisodeId ?? defaultEpisodeId(state);
    const saved = state.scrollEpisode?.episodeId === episodeId && !state.scrollEpisode.completedAt
      ? state.scrollEpisode
      : null;
    const cards = buildStoryStream(state, {
      startEpisodeId: episodeId,
      cycle: saved?.cycle ?? state.scrollEpisode?.cycle ?? 0,
      storyCount: 3,
    });
    const firstStoryScenes = cards.filter((c) => c.kind === "episode" && c.episodeId === episodeId).length;
    return {
      filter: "story" as FeedFilter,
      cards,
      activeIndex: saved ? clampFeedIndex(saved.cardIndex, Math.max(1, firstStoryScenes)) : 0,
      episodeId,
      decisions: migrateDecisionKeys(saved?.decisions ?? {}, episodeId),
      answers: saved?.answers ?? {},
    };
  });
  const [filter, setFilter] = useState<FeedFilter>(initial.filter);
  // Epoch increments on every filter change: it remounts cards (fresh
  // local state), re-arms the IntersectionObserver on the new DOM nodes,
  // and namespaces seen/answer bookkeeping per generated feed.
  const [epoch, setEpoch] = useState(0);
  const [cards, setCards] = useState<FeedCard[]>(initial.cards);
  const [activeIndex, setActiveIndex] = useState(initial.activeIndex);
  const [, setEpisodeId] = useState<string | null>(initial.episodeId);
  const [episodeDecisions, setEpisodeDecisions] = useState<Record<string, number>>(initial.decisions);
  const [episodeAnswers, setEpisodeAnswers] = useState<Record<string, boolean>>(initial.answers);
  const [storyToast, setStoryToast] = useState<{
    stars: number; title: string; reviewCount: number; xp: number;
  } | null>(null);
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
  const seenRef = useRef<Set<string>>(
    new Set(Array.from({ length: initial.activeIndex }, (_, i) => `0:${i}`)),
  );
  const pendingScrollRef = useRef<number | null>(initial.activeIndex > 0 ? initial.activeIndex : null);
  const completedEpisodesRef = useRef<Set<string>>(new Set());
  const storyToastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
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
      const seenCard = cardsRef.current[index];
      update((s) => {
        const next = withScrollSeen(s, today);
        return seenCard?.kind === "episode" ? withStorySceneRead(next, today) : next;
      });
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


  /* ---------------- 📖 Story reading wiring (never gated) ---------------- */

  const activeEpisodeCard: EpisodeFeedCard | null =
    filter === "story" && activeCard?.kind === "episode" ? activeCard : null;
  const readingToday = storyReadingToday(state, today);

  const loadEpisode = useCallback(
    (nextEpisodeId: string, resume: boolean) => {
      const saved = resume &&
        stateRef.current.scrollEpisode?.episodeId === nextEpisodeId &&
        !stateRef.current.scrollEpisode.completedAt
        ? stateRef.current.scrollEpisode
        : null;
      const cycle = saved?.cycle ?? stateRef.current.scrollEpisode?.cycle ?? 0;
      const nextCards = buildStoryStream(stateRef.current, {
        startEpisodeId: nextEpisodeId,
        cycle,
        storyCount: 3,
      });
      const firstStoryScenes = nextCards.filter(
        (c) => c.kind === "episode" && c.episodeId === nextEpisodeId,
      ).length;
      const resumeIndex = saved
        ? clampFeedIndex(saved.cardIndex, Math.max(1, firstStoryScenes))
        : 0;
      setFilter("story");
      setEpisodeId(nextEpisodeId);
      setEpisodeDecisions(migrateDecisionKeys(saved?.decisions ?? {}, nextEpisodeId));
      setEpisodeAnswers(saved?.answers ?? {});
      setStoryToast(null);
      setSummaryAt(null);
      cardStateRef.current = new Map();
      seenRef.current = new Set(Array.from({ length: resumeIndex }, (_, i) => `${epochRef.current + 1}:${i}`));
      pendingScrollRef.current = resumeIndex;
      setEpoch((e) => e + 1);
      setCards(nextCards);
      setActiveIndex(resumeIndex);
      if (!saved) {
        update((st) => withScrollEpisode(st, {
          episodeId: nextEpisodeId,
          cardIndex: 0,
          cycle,
          decisions: {},
          answers: {},
          answered: 0,
          correct: 0,
          updatedAt: Date.now(),
        }));
      }
    },
    [update],
  );

  // Persist the exact scene (story + scene index + cycle + choices) so
  // exit/resume lands precisely, wherever he stopped reading.
  useEffect(() => {
    if (filter !== "story" || !activeEpisodeCard) return;
    const prev = stateRef.current.scrollEpisode;
    const completedAt = prev?.episodeId === activeEpisodeCard.episodeId
      ? prev.completedAt
      : undefined;
    const progress = {
      episodeId: activeEpisodeCard.episodeId,
      cardIndex: activeEpisodeCard.index,
      cycle: activeEpisodeCard.cycle,
      decisions: episodeDecisions,
      answers: episodeAnswers,
      answered: Object.keys(episodeDecisions).length,
      correct: 0,
      updatedAt: Date.now(),
      ...(completedAt ? { completedAt } : {}),
    };
    const same = prev &&
      prev.episodeId === progress.episodeId &&
      prev.cardIndex === progress.cardIndex &&
      (prev.cycle ?? 0) === progress.cycle &&
      JSON.stringify(prev.decisions) === JSON.stringify(progress.decisions);
    if (!same) {
      setEpisodeId(activeEpisodeCard.episodeId);
      update((st) => withScrollEpisode(st, progress));
    }
  }, [filter, activeEpisodeCard, episodeDecisions, episodeAnswers, update]);

  // Story finished: cliffhanger scene settled -> sync Seasons/story
  // progress, enrol review phrases, bonus XP, and a SMALL toast. No
  // summary wall: the next story is already queued right after.
  useEffect(() => {
    if (!activeEpisodeCard || activeEpisodeCard.step.type !== "cliffhanger") return;
    const key = `${activeEpisodeCard.episodeId}:c${activeEpisodeCard.cycle}`;
    if (completedEpisodesRef.current.has(key)) return;
    completedEpisodesRef.current.add(key);
    const storyCards = cardsRef.current.filter(
      (c): c is EpisodeFeedCard =>
        c.kind === "episode" &&
        c.episodeId === activeEpisodeCard.episodeId &&
        c.cycle === activeEpisodeCard.cycle,
    );
    const score = storyReadingScore(episodeDecisions, storyCards);
    const result = completeEpisode(stateRef.current, activeEpisodeCard.episodeId, score.pct);
    update(() => result.state);
    const xp = result.firstCompletion ? 20 : 5;
    earn(xp);
    setStoryToast({
      stars: score.stars,
      title: activeEpisodeCard.titleFr,
      reviewCount: result.reviewCount,
      xp,
    });
    if (storyToastTimer.current) clearTimeout(storyToastTimer.current);
    storyToastTimer.current = setTimeout(() => setStoryToast(null), 3200);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeEpisodeCard?.id]);

  // Infinite scroll: keep ~10 cards ahead. The batch is computed outside
  // the state updater (updaters may run twice) and excludes everything
  // recently seen or still queued, so appends never repeat a card.
  useEffect(() => {
    if (appendingRef.current || activeIndex < cards.length - 10) return;
    appendingRef.current = true;
    const prev = cardsRef.current;
    if (filter === "story") {
      // Infinite story stream: append the next stories after the last
      // queued one (pool loops with cycle+1 variations, never repeats
      // until all 53 stories have flowed past).
      const last = [...prev].reverse().find(
        (c): c is EpisodeFeedCard => c.kind === "episode",
      );
      if (!last) { appendingRef.current = false; return; }
      const next = nextInStoryStream(stateRef.current, last.episodeId);
      const batch = buildStoryStream(stateRef.current, {
        startEpisodeId: next.episodeId,
        cycle: last.cycle + (next.wrapped ? 1 : 0),
        storyCount: 2,
      });
      setCards([...prev, ...batch]);
      return;
    }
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
    if (filter === "story") {
      // Reading flow is never interrupted by the 20-card summary.
      const milestone = summaryDue(sessionSeen, summaryShownFor.current);
      if (milestone !== null) summaryShownFor.current = milestone;
      return;
    }
    const milestone = summaryDue(sessionSeen, summaryShownFor.current);
    if (milestone === null) return;
    const timer = setTimeout(() => setSummaryAt(milestone), 900);
    return () => clearTimeout(timer);
  }, [sessionSeen, activeIndex, summaryAt, filter]);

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
    const container = containerRef.current;
    if (!container) return;
    const pending = pendingScrollRef.current;
    pendingScrollRef.current = null;
    if (pending && pending > 0) {
      const section = container.children[pending] as HTMLElement | undefined;
      container.scrollTo({ top: section ? section.offsetTop : pending * container.clientHeight });
    } else {
      container.scrollTo({ top: 0 });
    }
  }, [epoch]);

  const changeFilter = (next: FeedFilter) => {
    if (next === "story") {
      if (filter === "story") return;
      loadEpisode(defaultEpisodeId(stateRef.current), true);
      return;
    }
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
        className="h-full snap-y snap-mandatory soul-snap no-scrollbar overscroll-contain overflow-y-auto"
      >
        {cards.map((card, index) => {
          const mounted = Math.abs(index - activeIndex) <= 2;
          const stateKey = `${epoch}:${index}`;
          return (
            <section
              key={`${epoch}-${card.id}-${index}`}
              data-index={index}
              className="h-full snap-start snap-always relative overflow-hidden"
              style={{ background: `linear-gradient(160deg, ${card.gradient[0]}, ${card.gradient[1]})` }} /* moment: feed card gradient */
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
                  dictionaryState={state}
                  onDictionaryUpdate={update}
                  anaTyped={state.scrollAnaTyped ?? false}
                  onAnaTypedChange={(typed) => update((st) => withScrollAnaTyped(st, typed))}
                  onAnaResult={(anaCard, correct, yourAnswer) => {
                    handleAnswer(correct);
                    update((st) => applyAnaResult(st, {
                      scriptId: anaCard.scriptId,
                      lineId: anaCard.lineId,
                      correct,
                      prompt: anaCard.npc,
                      yourAnswer,
                      model: anaCard.modelFormal,
                      english: anaCard.english,
                      source: anaCard.scriptTitleFr,
                    }));
                  }}
                  episodeDecisions={episodeDecisions}
                  onEpisodeDecision={(key, pick) => {
                    // Light, optional choice: it only branches the next
                    // scene. Swipe was never blocked waiting for it.
                    setEpisodeDecisions((prev) => ({ ...prev, [key]: pick }));
                    onSkill("lecture", true);
                  }}
                  onSelectEpisode={(id) => loadEpisode(id, false)}
                  onSaveStoryPhrase={(phrase, source) =>
                    update((st) => enrollStoryPhrase(st, phrase, source))}
                  storyPhraseSaved={(phrase) => storyPhraseSaved(stateRef.current, phrase)}
                  onExitFeed={onExit}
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
            className="pointer-events-auto touch-manipulation w-11 h-11 shrink-0 rounded-full bg-black/35 backdrop-blur font-semibold text-lg"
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
                className={`touch-manipulation shrink-0 rounded-full px-3 py-2 min-h-[40px] font-semibold text-sm backdrop-blur ${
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
            <span className="absolute inset-0 flex items-center justify-center font-semibold text-[11px]">{seenToday}</span>
          </div>
        </div>
        <div className="flex items-center gap-2 mt-1 font-semibold text-sm">
          <span className="bg-black/35 backdrop-blur rounded-full px-3 py-1">🎚️ {currentLevel(state)}</span>
          {activeEpisodeCard ? (
            <>
              <span className="bg-black/35 backdrop-blur rounded-full px-3 py-1 truncate">
                📖 {activeEpisodeCard.index + 1}/{activeEpisodeCard.total} · {activeEpisodeCard.characterEmoji} {personalize(activeEpisodeCard.character)}
              </span>
              <span className="bg-black/35 backdrop-blur rounded-full px-3 py-1 shrink-0">
                {readingToday.scenes} {L(lang, "scènes", "scenes", "scènes")} · {readingToday.stories} {L(lang, "histoires", "stories", "histoires")} {L(lang, "lyoum", "today", "aujourd'hui")}
              </span>
              {currentStreak(state, today) > 0 && (
                <span className="bg-black/35 backdrop-blur rounded-full px-3 py-1 shrink-0">🔥 {currentStreak(state, today)}</span>
              )}
            </>
          ) : (
            <span className="bg-black/35 backdrop-blur rounded-full px-3 py-1">📱 {sessionSeen} {L(lang, "cartes", "cards", "cartes")}</span>
          )}
          <span className="bg-black/35 backdrop-blur rounded-full px-3 py-1">⭐ +{sessionXp} XP</span>
          {feedStreak >= 2 && (
            <span className="bg-black/35 backdrop-blur rounded-full px-3 py-1 anim-pop">🔥 {feedStreak}</span>
          )}
          {copied && <span className="bg-leaf text-white rounded-full px-3 py-1 anim-pop">✓ {L(lang, "Tcopia!", "Copied!", "Copié !")}</span>}
        </div>
        <div
          className="mt-2 h-1.5 rounded-full bg-white/25 overflow-hidden"
          role="progressbar"
          aria-valuemin={0}
          aria-valuenow={activeEpisodeCard ? activeEpisodeCard.index + 1 : Math.min(seenToday, SCROLL_DAILY_GOAL)}
          aria-valuemax={activeEpisodeCard ? activeEpisodeCard.total : SCROLL_DAILY_GOAL}
          aria-label={activeEpisodeCard
            ? L(lang, "Taqaddom l'histoire", "Story progress", "Progression de l'histoire")
            : L(lang, "Hadaf lyoum", "Today's goal", "Objectif du jour")}
        >
          <div
            className="h-full w-full origin-left rounded-full bg-sun transition-transform duration-500"
            style={{ transform: `scaleX(${activeEpisodeCard ? (activeEpisodeCard.index + 1) / activeEpisodeCard.total : goalPct})` }}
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
        <span className="anim-bounce-soft inline-block bg-black/40 backdrop-blur rounded-full px-4 py-2 font-semibold">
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
            aria-label={L(lang, "Scène li moraha", "Next scene", "Scène suivante")}
            className="pointer-events-auto touch-manipulation ml-auto shrink-0 bg-white text-[#1E2A32] rounded-full px-5 py-3 min-h-[48px] font-semibold"
          >
            {`↓ ${L(lang, "Li moraha", "Next", "Suivante")}`}
          </button>
        </div>
      </div>


      {storyToast !== null && (
        <div
          role="status"
          className="absolute left-1/2 -translate-x-1/2 z-30 pointer-events-none anim-pop"
          style={{ bottom: "calc(env(safe-area-inset-bottom) + 6.5rem)" }}
        >
          <span className="inline-block bg-black/70 backdrop-blur rounded-full px-4 py-2.5 font-semibold text-center shadow-float">
            {"⭐".repeat(storyToast.stars)}{"☆".repeat(3 - storyToast.stars)}{" "}
            {L(lang, "Histoire salat!", "Story finished!", "Histoire terminée !")} +{storyToast.xp} XP · 🔁 {storyToast.reviewCount} SRS
            <span className="block text-sm text-white/85">
              {L(lang, "Swipe — l'histoire jaya deja hna 👇", "Swipe — the next story is already here 👇", "Swipe — la prochaine histoire est déjà là 👇")}
            </span>
          </span>
        </div>
      )}
      {/* Session summary: portaled Modal (z-[70], above the z-40 feed
          root and its stacking context), Esc/backdrop/✕ dismiss and
          resume at the same card. */}
      {summaryAt !== null && (
        <Modal
          label={`${summaryAt} cartes`}
          onClose={dismissSummary}
          closeLabel={L(lang, "Sedd", "Close", "Fermer")}
          maxWidthClass="max-w-sm"
          panelClassName="text-center"
          title={
            <h2 className="font-semibold text-2xl">
              {summaryAt} {L(lang, "cartes! Bravo!", "cards! Bravo!", "cartes ! Bravo !")}
            </h2>
          }
        >
            <div className="text-6xl" aria-hidden>🦊🎉</div>
            <div className="grid grid-cols-3 gap-2 mt-4">
              <div className="bg-surface2 rounded-2xl py-3">
                <Figure>{sessionSeen}</Figure>
                <div className="font-bold text-muted text-xs">📱 {L(lang, "cartes", "cards", "cartes")}</div>
              </div>
              <div className="bg-surface2 rounded-2xl py-3">
                <Figure>{sessionCorrect}/{sessionAnswered}</Figure>
                <div className="font-bold text-muted text-xs">🎯 {L(lang, "s7a7", "correct", "correct")}</div>
              </div>
              <div className="bg-surface2 rounded-2xl py-3">
                <Figure>+{sessionXp}</Figure>
                <div className="font-bold text-muted text-xs">⭐ XP</div>
              </div>
            </div>
            <p className="font-semibold text-muted mt-3">
              {L(lang,
                `Hadaf lyoum: ${seenToday}/${SCROLL_DAILY_GOAL} cartes`,
                `Today's goal: ${seenToday}/${SCROLL_DAILY_GOAL} cards`,
                `Objectif du jour : ${seenToday}/${SCROLL_DAILY_GOAL} cartes`)}
            </p>
            <Btn variant="primary" onClick={dismissSummary} className="touch-manipulation w-full mt-4 min-h-[52px]">
              📱 {L(lang, "Kammel scrolli", "Keep scrolling", "Continuer à scroller")}
            </Btn>
            <Btn variant="secondary" onClick={onExit} className="touch-manipulation w-full mt-2 min-h-[48px]">
              {L(lang, "Safi daba", "Done for now", "C'est fini pour le moment")}
            </Btn>
        </Modal>
      )}
    </div>
  );
}

/* ---------------- one card ---------------- */

interface CardCallbacks {
  onAnswer: (correct: boolean) => void;
  anaTyped: boolean;
  onAnaTypedChange: (typed: boolean) => void;
  onAnaResult: (card: AnaFeedCard, correct: boolean, yourAnswer: string) => void;
  episodeDecisions: Record<string, number>;
  onEpisodeDecision: (key: string, pick: number) => void;
  onSelectEpisode: (episodeId: string) => void;
  onSaveStoryPhrase: (phrase: StoryPhrase, source: string) => void;
  storyPhraseSaved: (phrase: StoryPhrase) => boolean;
  onExitFeed: () => void;
  onVerbResult: (verbId: string, correct: boolean) => void;
  onAdjectiveResult: (adjectiveId: string, correct: boolean) => void;
  onWordResult: (word: Word, correct: boolean) => void;
  onReadingResult: (wordId: string, correct: boolean) => void;
  onMistake: (prompt: string, yourAnswer: string, correct: string, skill: Skill, wordId?: string, categoryId?: string) => void;
  onSkill: (skill: Skill, correct: boolean) => void;
  dictionaryState: ProgressState;
  onDictionaryUpdate: (fn: (s: ProgressState) => ProgressState) => void;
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
            <span className="inline-block bg-black/30 backdrop-blur rounded-full px-3 py-1 font-semibold text-white/95 text-xs">
              {feedKindLabel(card.kind, lang)}
            </span>
            {main}
          </div>
        </div>
        {canScrollInner && isActive && (
          <span className="absolute bottom-1 right-1 pointer-events-none bg-black/45 backdrop-blur rounded-full px-3 py-1 font-semibold text-xs anim-pop">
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

/** Moment panel on the gradient card; shadow kept (floating over the card). */
function FeedPanel({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-black/25 backdrop-blur rounded-3xl p-4 sm:p-5 mt-3 shadow-float [@media(max-height:640px)]:p-3 [@media(max-height:640px)]:mt-2">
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
    return <p className="font-semibold text-center anim-pop">✓ {L(lang, "Tsajlat! Swipe l carte li moraha ↑", "Saved! Swipe to the next card ↑", "C'est noté ! Swipe à la carte suivante ↑")}</p>;
  }
  return (
    <div className="grid grid-cols-2 gap-2">
      <button type="button" onClick={(e) => { e.stopPropagation(); onKnow(false); }} className="btn-chunky touch-manipulation rounded-2xl py-3.5 min-h-[52px] font-semibold bg-white/20 text-white backdrop-blur">
        ↺ {L(lang, "Mazal", "Not yet", "Pas encore")}
      </button>
      <button type="button" onClick={(e) => { e.stopPropagation(); onKnow(true); }} className="btn-chunky touch-manipulation rounded-2xl py-3.5 min-h-[52px] font-semibold bg-leaf text-white">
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
            className={`btn-chunky touch-manipulation rounded-2xl px-4 py-3 min-h-[48px] font-semibold text-left break-words [@media(max-height:640px)]:py-2 [@media(max-height:640px)]:min-h-[42px] ${cls}`}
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
      className="btn-chunky touch-manipulation w-full rounded-2xl py-4 min-h-[56px] font-semibold bg-white text-[#1E2A32] text-lg [@media(max-height:640px)]:py-3 [@media(max-height:640px)]:min-h-[48px]"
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
  const [picked, setPicked] = useState<string | null>(() => {
    if (savedState?.picked) return savedState.picked;
    // Resume: a story choice made earlier stays chosen.
    if (card.kind === "episode" && card.step.type === "decision") {
      const pick = cb.episodeDecisions[card.step.key];
      if (pick !== undefined) return card.step.options[pick]?.text ?? null;
    }
    return null;
  });
  const [known, setKnown] = useState<boolean | null>(savedState?.known ?? null);
  const [oral, setOral] = useState(savedState?.oral ?? false);
  const [typed, setTyped] = useState(savedState?.typed ?? "");
  const [checkedScore, setCheckedScore] = useState<number | null>(savedState?.checkedScore ?? null);
  const [glossWord, setGlossWord] = useState<string | null>(savedState?.glossWord ?? null);
  const [groupId, setGroupId] = useState<string | null>(null);

  // Persist local state so scrolling >2 cards away (window unmount) and
  // back cannot reset an answer and double-count XP/SRS.
  useEffect(() => {
    onSaveState({ revealed, picked, known, person, oral, typed, checkedScore, glossWord });
  }, [revealed, picked, known, person, oral, typed, checkedScore, glossWord, onSaveState]);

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


  /* ---- shared Ana / story-scene helpers (plain render functions) ---- */

  const registerToggle = () => (
    <div className="flex gap-2 mt-3" role="group" aria-label="Register">
      {([false, true] as const).map((value) => (
        <button
          key={String(value)}
          type="button"
          aria-pressed={oral === value}
          onClick={(e) => { e.stopPropagation(); setOral(value); onInteract(); }}
          className={`touch-manipulation rounded-full px-4 py-2 min-h-[44px] font-semibold ${oral === value ? "bg-white text-[#1E2A32]" : "bg-white/20 text-white"}`}
        >
          {value
            ? `🗣️ ${L(lang, "Oral naturel", "Natural spoken", "Oral naturel")}`
            : `🎩 ${L(lang, "Formel", "Formal", "Formel")}`}
        </button>
      ))}
    </div>
  );

  const tapText = (
    rawText: string,
    tenseNotes: { form: string; tense: keyof typeof TENSE_META }[] = [],
    className = "font-semibold text-xl leading-relaxed break-words [@media(max-height:640px)]:text-lg",
  ) => (
    <p className={className}>
      {personalize(rawText).split(/(\s+)/).map((token, i) => {
        if (!token.trim()) return <span key={i}>{token}</span>;
        const core = token.toLowerCase().replace(/[^a-zà-ÿ'-]/gi, "");
        const note = tenseNotes.find((n) => {
          const form = n.form.toLowerCase();
          return form === core || (core.length > 3 && form.split(/\s+/).includes(core));
        });
        return (
          <button
            key={i}
            type="button"
            onClick={(e) => { e.stopPropagation(); setGlossWord(token); onInteract(); }}
            className={note ? "font-semibold rounded-md px-0.5 underline decoration-2 underline-offset-4" : ""}
            style={note ? { backgroundColor: `${TENSE_META[note.tense].color}55`, textDecorationColor: TENSE_META[note.tense].color } : undefined}
            aria-label={note ? `${token} — ${TENSE_META[note.tense].fr}` : token}
          >
            {token}
          </button>
        );
      })}
    </p>
  );

  const glossPanel = (
    chapterId?: string,
    glossary: { word: string; darija: string; english: string }[] = [],
  ) => {
    if (!glossWord) return null;
    const clean = glossWord.replace(/[«»"“”.,!?;:()…]/g, "").trim();
    const fromGlossary = glossary.find((g) =>
      g.word.toLowerCase().split(/\s+/).pop() === clean.toLowerCase());
    const result = lookupWord(clean, chapterId ? chapterById(chapterId)?.chapter : undefined);
    return (
      <div className="mt-3 bg-white text-[#1E2A32] rounded-2xl px-4 py-3 anim-pop" role="status">
        <div className="font-semibold text-lg break-words">
          {fromGlossary?.word ?? result.title}
          <span className="ml-2 text-xs font-semibold bg-black/10 rounded-full px-2 py-0.5">{result.pos}</span>
        </div>
        {result.detail && <div className="font-semibold text-sm opacity-80 break-words">{result.detail}</div>}
        <div className="font-semibold mt-1" dir="rtl" lang="ar">{darijaAr(fromGlossary?.darija ?? result.darija)}</div>
        <div className="font-semibold">🇬🇧 {fromGlossary?.english ?? result.english}</div>
        <div className="font-semibold">🇫🇷 {result.defFr}</div>
        <div className="flex flex-wrap items-center gap-2 mt-2">
          <AddToDictionaryButton
            lang={lang}
            state={cb.dictionaryState}
            update={cb.onDictionaryUpdate}
            input={inputFromLookup(
              fromGlossary
                ? { ...result, canonical: fromGlossary.word, darija: fromGlossary.darija, english: fromGlossary.english, found: true }
                : result,
              "Scroll",
            )}
            variant="outline"
          />
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); setGlossWord(null); }}
            className="touch-manipulation rounded-full bg-black/10 px-3 py-1.5 min-h-[44px] font-semibold text-sm"
          >
            ✕ {L(lang, "سد", "Close", "Fermer")}
          </button>
        </div>
      </div>
    );
  };

  /**
   * Ana answer UI for Kolchi Ana cards:
   * choices (model + wrong register/tense) or typed recall, then the
   * model formal + oral reveal. Grading is the caller's job, once.
   */
  const anaAnswerUI = (config: {
    options: string[];
    answer: string;
    modelFormal: string;
    modelOral: string;
    revealExtra: React.ReactNode;
    checkTyped: (text: string) => { correct: boolean; score: number };
    onGrade: (correct: boolean, yourAnswer: string) => void;
  }) => {
    const done = picked !== null;
    const gradeChoice = (option: string) => {
      if (done) return;
      onInteract();
      setPicked(option);
      config.onGrade(option === config.answer, option);
    };
    const gradeTyped = () => {
      if (done || typed.trim().length < 2) return;
      onInteract();
      const result = config.checkTyped(typed);
      setCheckedScore(result.score);
      setPicked(typed);
      config.onGrade(result.correct, typed);
    };
    return (
      <div>
        <div className="flex gap-2 mt-3" role="group" aria-label={L(lang, "Tari9a dyal jawab", "Answer mode", "Mode de réponse")}>
          {([false, true] as const).map((value) => (
            <button
              key={String(value)}
              type="button"
              aria-pressed={cb.anaTyped === value}
              disabled={done}
              onClick={(e) => { e.stopPropagation(); cb.onAnaTypedChange(value); }}
              className={`touch-manipulation rounded-full px-4 py-2 min-h-[44px] font-semibold ${cb.anaTyped === value ? "bg-white text-[#1E2A32]" : "bg-white/20 text-white"} disabled:opacity-60`}
            >
              {value
                ? `⌨️ ${L(lang, "Kteb mn rassek", "Type it yourself", "Écris-le toi-même")}`
                : `👆 ${L(lang, "Khtar jawab", "Choose the answer", "Choisis la réponse")}`}
            </button>
          ))}
        </div>
        {!done && !cb.anaTyped && (
          <ChoiceOptions options={config.options} answer={config.answer} picked={picked} onPick={gradeChoice} />
        )}
        {!done && cb.anaTyped && (
          <div className="mt-3">
            <label className="sr-only" htmlFor={`ana-typed-${card.id}`}>
              {L(lang, "Kteb jawabek b français", "Type your answer in French", "Écris ta réponse en français")}
            </label>
            <textarea
              id={`ana-typed-${card.id}`}
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              rows={3}
              placeholder={L(lang, "Kteb hna b français… (bla sout, ghir kteb w 9ra b soutek)", "Type here in French… (no audio — write it, then read it aloud)", "Écris ici en français… (pas d'audio — écris, puis lis à voix haute)")}
              className="w-full rounded-2xl border border-white/40 bg-black/30 px-4 py-3 font-semibold text-base text-white outline-none focus:border-white"
            />
            <button
              type="button"
              disabled={typed.trim().length < 2}
              onClick={(e) => { e.stopPropagation(); gradeTyped(); }}
              className="btn-chunky touch-manipulation w-full rounded-2xl py-3.5 min-h-[52px] font-semibold bg-white text-[#1E2A32] mt-2 disabled:opacity-50"
            >
              ✓ {L(lang, "Checki jawabi", "Check my answer", "Vérifier ma réponse")}
            </button>
          </div>
        )}
        {done && (
          <div className="mt-3 grid gap-2 anim-pop">
            <div className={`rounded-2xl px-4 py-3 font-semibold ${picked === config.answer || (checkedScore !== null && checkedScore >= 60) ? "bg-leaf text-white" : "bg-white text-[#1E2A32]"}`}>
              {picked === "__resolved__"
                ? `⏭️ ${L(lang, "Douzti hadi — ha lmodèle bach t7afdou:", "You skipped this one — here is the model to memorise:", "Tu l'as passée — voici le modèle à mémoriser :")}`
                : picked === config.answer || (checkedScore !== null && checkedScore >= 60)
                  ? `🎉 ${L(lang, "S7i7! Hada howa jawabek.", "Correct! That's your line.", "Correct ! C'est ta phrase.")}${checkedScore !== null ? ` (${checkedScore}%)` : ""}`
                  : `🦊 ${L(lang, "9rib! Chouf lmodèle w 3awed golha b soutek.", "Close! Read the model and say it aloud.", "Presque ! Lis le modèle et dis-le à voix haute.")}${checkedScore !== null ? ` (${checkedScore}%)` : ""}`}
            </div>
            <div className="bg-black/30 rounded-2xl px-4 py-3 font-semibold">
              <div>🎩 {config.modelFormal}</div>
              <div className="mt-1">🗣️ {config.modelOral}</div>
              {config.revealExtra}
            </div>
          </div>
        )}
      </div>
    );
  };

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
            <FeedPanel>
              <div className="grid gap-2.5 [@media(max-height:640px)]:gap-1.5">
                {trio.map((row, i) => (
                  <div key={row.tense} className="flex items-start gap-2.5">
                    <span className="text-2xl shrink-0 [@media(max-height:640px)]:text-lg" aria-hidden>{["🟣", "🟠", "🟢", "🔵"][i]}</span>
                    <span className="font-semibold text-lg sm:text-xl break-words [@media(max-height:640px)]:text-base">{row.sentence}</span>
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
                    className={`touch-manipulation rounded-full px-4 py-2 min-h-[44px] font-semibold ${person === p ? "bg-white text-[#1E2A32]" : "bg-white/20"}`}
                  >
                    {p === 0 ? "je" : p === 1 ? "tu" : "on"}
                  </button>
                ))}
                <span className={`ml-auto font-bold text-white/85 self-center ${SECONDARY}`}>🗣️ {L(lang, "9raha b soutek!", "Read it aloud!", "Lis à voix haute !")}</span>
              </div>
              <span className="sr-only">{personLabel}</span>
            </FeedPanel>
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
            <FeedPanel>
              <p className={`font-semibold text-xl break-words [@media(max-height:640px)]:text-lg ${SECONDARY}`}>« {adj.example} »</p>
              <p className="font-semibold text-2xl mt-3 break-words [@media(max-height:640px)]:text-xl [@media(max-height:640px)]:mt-0">{card.prompt}</p>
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
            </FeedPanel>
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
            <FeedPanel>
              {card.npcLine && (
                <div className="flex items-start gap-2.5">
                  <span className="text-3xl shrink-0 [@media(max-height:640px)]:text-2xl" aria-hidden>🧑</span>
                  <div className="bg-white text-[#1E2A32] rounded-3xl rounded-bl-md px-4 py-3 font-bold break-words min-w-0">
                    <span className="block text-xs font-semibold text-muted">{card.npcSpeaker}</span>
                    <span className="line-clamp-3">{card.npcLine}</span>
                  </div>
                </div>
              )}
              <p className="font-semibold text-lg mt-3 break-words [@media(max-height:640px)]:text-base [@media(max-height:640px)]:mt-2">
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
            </FeedPanel>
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
            <span className="inline-block bg-black/30 backdrop-blur rounded-full px-3 py-1.5 font-semibold text-sm mt-3">{registerLabel}</span>
            <FeedPanel>
              {revealed ? (
                <div className="anim-pop">
                  <p className="font-semibold text-3xl break-words [@media(max-height:640px)]:text-2xl">« {entry.oral} »</p>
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
            </FeedPanel>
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
            <FeedPanel>
              {revealed ? (
                <div className="anim-pop">
                  <p className="font-semibold text-2xl break-words [@media(max-height:640px)]:text-xl">{L(lang, word.darija, word.english, word.definitionFr)}</p>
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
            </FeedPanel>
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
            <h2 className={H_BIG}><span dir="rtl" lang="ar">{w.arabic}</span> <span className="text-2xl opacity-80">{w.darija}</span></h2>
            <p className="font-bold text-white/90 text-lg mt-1">{L(lang, "Katgolha kol nhar… chno hiya b français?", "You say it every day… what's it in French?", "Tu le dis chaque jour… en français ?")}</p>
            <FeedPanel>
              {revealed ? (
                <div className="anim-pop">
                  <p className="font-semibold text-3xl break-words">🇫🇷 {w.french}</p>
                  <p className="font-bold text-white/90 mt-2 break-words">🗣️ {w.pronDarija} → {w.pronFr}{w.shift !== "same" ? " · ⚠️ faux ami" : ""}</p>
                  <p className="font-semibold text-white/90 mt-2 break-words" dir="rtl" lang="ar">{darijaAr(w.exampleDarija)}</p>
                  <p className="font-semibold text-white/90 break-words">🇫🇷 {w.exampleFr}</p>
                </div>
              ) : (
                <RevealButton
                  label={`🇲🇦 ${L(lang, "9iss bach tchouf l'asel français", "Tap to see the French origin", "Touche pour voir l'origine française")}`}
                  onReveal={reveal}
                />
              )}
            </FeedPanel>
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
            <FeedPanel>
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
                  <p className="font-semibold text-xl mt-3 break-words [@media(max-height:640px)]:text-lg [@media(max-height:640px)]:mt-2">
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
            </FeedPanel>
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
            <h2 className={H_MED}>{personalize(story.titleFr)}</h2>
            <FeedPanel>
              <p className="font-semibold text-lg leading-relaxed break-words line-clamp-4 [@media(max-height:640px)]:text-base">{excerpt}</p>
              <p className="font-semibold text-xl mt-3 break-words [@media(max-height:640px)]:text-lg [@media(max-height:640px)]:mt-2">{question.q}</p>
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
            </FeedPanel>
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
            <FeedPanel>
              <p className="font-semibold text-2xl sm:text-3xl break-words [@media(max-height:640px)]:text-xl">{card.prompt}</p>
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
            </FeedPanel>
            {picked === card.answer && <Confetti pieces={28} />}
          </div>
        ),
        know: null,
      };
    }
    case "ana": {
      const script = scriptById(card.scriptId);
      const line = script?.lines.find((l) => l.id === card.lineId);
      return {
        main: (
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-4xl" aria-hidden>{card.scriptEmoji}</span>
              <h2 className={H_MED}>
                {L(lang, "Ana kandwi — jawb nta!", "I speak — you answer!", "C'est moi qui parle — à toi !")}
              </h2>
            </div>
            <p className="font-bold text-white/90 mt-1 break-words">
              {card.scriptTitleFr} · 🎚️ {card.level}
            </p>
            <FeedPanel>
              <div className="flex items-start gap-2.5">
                <span className="text-3xl shrink-0" aria-hidden>{card.characterEmoji}</span>
                <div className="bg-white text-[#1E2A32] rounded-3xl rounded-bl-md px-4 py-3 font-bold break-words min-w-0">
                  <span className="block text-xs font-semibold text-muted">{card.character}</span>
                  « {card.npc} »
                  <span className="block font-semibold text-sm opacity-75 mt-1">
                    {L(lang, card.npcDarija, card.npcEn, card.npc)}
                  </span>
                </div>
              </div>
              <p className="font-semibold text-lg mt-3 break-words">
                🗣️ {L(lang,
                  "Chnou ghadi tgol nta? Khtar wla kteb jawabek, men be3d 9raha b soutek.",
                  "What do YOU say? Choose or type your answer, then read it aloud.",
                  "Qu'est-ce que TU réponds ? Choisis ou écris ta réponse, puis lis-la à voix haute.")}
              </p>
              {anaAnswerUI({
                options: card.options,
                answer: card.answer,
                modelFormal: card.modelFormal,
                modelOral: card.modelOral,
                revealExtra: (
                  <div className="mt-2 font-semibold text-white/90">
                    <div dir="rtl" lang="ar">{darijaAr(card.darija)}</div>
                    <div>🇬🇧 {card.english}</div>
                    <div>🇫🇷 {card.frFacile}</div>
                    <div className="mt-1">🧩 {card.chunks.join(" · ")}</div>
                  </div>
                ),
                checkTyped: (text) => {
                  const result = line ? checkRecall(line, text) : { score: 0, ok: false };
                  return { correct: result.ok, score: Math.round(result.score * 100) };
                },
                onGrade: (correct, yourAnswer) => cb.onAnaResult(card, correct, yourAnswer),
              })}
            </FeedPanel>
          </div>
        ),
        know: picked !== null
          ? (
            <p className="font-semibold text-center anim-pop">
              ✓ {L(lang, "Tsajlat f script w SRS! Swipe ↑", "Saved to script mastery + SRS! Swipe ↑", "Noté dans le script + SRS ! Swipe ↑")}
            </p>
          )
          : null,
      };
    }
    case "episode": {
      const step = card.step;
      const formatLabel: Record<string, [string, string, string]> = {
        title: ["📖 Histoire jdida", "📖 New story", "📖 Nouvelle histoire"],
        narration: ["📖 Scène", "📖 Scene", "📖 Scène"],
        chat: ["💬 Chat", "💬 Chat", "💬 Chat"],
        call: ["📞 Appel", "📞 Phone call", "📞 Appel"],
        email: ["✉️ Message", "✉️ Message", "✉️ Message"],
        sign: ["📍 Panneau", "📍 Sign", "📍 Panneau"],
        decision: ["🤔 Khtar (wla swipe)", "🤔 Choose (or swipe)", "🤔 Choisis (ou swipe)"],
        consequence: ["🦊 Chnou w9e3", "🦊 What happens", "🦊 La conséquence"],
        phrase: ["🔑 Phrase mohimma", "🔑 Key phrase", "🔑 Phrase clé"],
        cliffhanger: ["😱 La suite…", "😱 To be continued…", "😱 La suite…"],
      };
      const [flDarija, flEn, flFr] = formatLabel[card.format] ?? formatLabel.narration;
      const header = (
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-4xl" aria-hidden>{card.characterEmoji}</span>
          <div className="min-w-0">
            <div className="font-semibold text-white/90 text-sm break-words">
              📖 {personalize(card.titleFr)} · {card.index + 1}/{card.total}
            </div>
            <div className="font-bold break-words">
              {personalize(card.character)}
              <span className="ml-2 bg-black/30 backdrop-blur rounded-full px-2.5 py-0.5 text-xs font-semibold">
                {L(lang, flDarija, flEn, flFr)}
              </span>
            </div>
          </div>
        </div>
      );
      const bigText = "font-semibold leading-snug break-words text-[clamp(1.55rem,6.8vw,2.4rem)] [@media(max-height:640px)]:text-2xl";
      switch (step.type) {
        case "title": {
          const activeGroup = step.optionGroups.find((g) => g.id === groupId)
            ?? step.optionGroups.find((g) => g.episodes.some((e) => e.current))
            ?? step.optionGroups[0];
          return {
            main: (
              <div>
                <div className="text-7xl [@media(max-height:640px)]:text-5xl" aria-hidden>{card.emoji}</div>
                <h2 className={H_BIG}>{personalize(card.titleFr)}</h2>
                <p className="font-bold text-white/90 mt-1 break-words">{personalize(step.chapterLabel)}</p>
                <FeedPanel>
                  <p className="font-semibold text-2xl leading-relaxed break-words">
                    {L(lang, step.hook.darija, step.hook.english, step.hook.francais)}
                  </p>
                  <p className="font-semibold text-white/85 mt-2 break-words">
                    👥 {step.characters.map((c) => personalize(c)).join(" · ")}
                  </p>
                  <p className="font-semibold text-xl mt-4 anim-bounce-soft">
                    👆 {L(lang,
                      "Swipe lfo9 w 9ra l'histoire, scène b scène…",
                      "Swipe up and read the story, scene by scene…",
                      "Swipe vers le haut et lis l'histoire, scène par scène…")}
                  </p>
                  {step.extension && (
                    <div className="mt-3 bg-black/30 rounded-2xl px-4 py-3 font-semibold">
                      🚀 {card.level} — « {step.extension.line} »
                      <div className="mt-1">{step.extension.question}</div>
                    </div>
                  )}
                  <button
                    type="button"
                    aria-expanded={revealed}
                    onClick={(e) => { e.stopPropagation(); setRevealed(!revealed); onInteract(); }}
                    className="touch-manipulation mt-4 rounded-full bg-white/20 text-white px-4 py-2 min-h-[44px] font-semibold text-sm"
                  >
                    🔀 {L(lang, "Bdel histoire", "Change story", "Changer d'histoire")} {revealed ? "▴" : "▾"}
                  </button>
                  {revealed && (
                    <div className="mt-2 anim-pop">
                      <div className="flex gap-1.5 overflow-x-auto no-scrollbar overscroll-x-contain touch-pan-x py-2" role="group" aria-label="Season">
                        {step.optionGroups.map((group) => (
                          <button
                            key={group.id}
                            type="button"
                            aria-pressed={activeGroup?.id === group.id}
                            onClick={(e) => { e.stopPropagation(); setGroupId(group.id); }}
                            className={`touch-manipulation shrink-0 rounded-full px-3 py-2 min-h-[40px] font-semibold text-sm ${activeGroup?.id === group.id ? "bg-white text-[#1E2A32]" : "bg-black/35 text-white"}`}
                          >
                            {group.emoji} {personalize(group.label)}
                          </button>
                        ))}
                      </div>
                      <div className="flex gap-1.5 overflow-x-auto no-scrollbar overscroll-x-contain touch-pan-x py-1" role="group" aria-label="Story">
                        {activeGroup?.episodes.map((episode) => (
                          <button
                            key={episode.id}
                            type="button"
                            aria-pressed={episode.current}
                            onClick={(e) => {
                              e.stopPropagation();
                              if (!episode.current) cb.onSelectEpisode(episode.id);
                            }}
                            className={`touch-manipulation shrink-0 rounded-full px-3 py-2 min-h-[40px] font-semibold text-sm ${episode.current ? "bg-white text-[#1E2A32]" : "bg-black/35 text-white"}`}
                          >
                            {episode.done ? "✓ " : ""}{episode.emoji} {personalize(episode.label)}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </FeedPanel>
              </div>
            ),
            know: null,
          };
        }
        case "narration": {
          const body = (
            <div className="grid gap-3">
              {step.sentences.map((sentence, i) => (
                <div key={i}>{tapText(sentence, step.tenseNotes, bigText)}</div>
              ))}
            </div>
          );
          return {
            main: (
              <div>
                {header}
                {step.format === "sign" ? (
                  <div className="mt-3 bg-white text-[#1E2A32] rounded-3xl border-8 border-black/70 px-5 py-5 shadow-float">
                    <div className="font-semibold text-sm tracking-wide opacity-70">📍 {L(lang, "PANNEAU", "SIGN", "PANNEAU")}</div>
                    <div className="mt-2">{body}</div>
                  </div>
                ) : step.format === "email" ? (
                  <div className="mt-3 bg-white text-[#1E2A32] rounded-3xl px-5 py-5 shadow-float">
                    <div className="font-semibold text-sm opacity-70 border-b border-black/10 pb-2">
                      ✉️ {L(lang, "Message jdid", "New message", "Nouveau message")} · {card.titleFr}
                    </div>
                    <div className="mt-3">{body}</div>
                  </div>
                ) : (
                  <FeedPanel>{body}</FeedPanel>
                )}
                {card.glossDensity === "full" && (
                  <p className="font-semibold text-white/85 text-sm mt-3">
                    👆 {L(lang,
                      "9iss ay kelma bach tchouf tarjama. Les couleurs = les temps.",
                      "Tap any word for its translation. Colors = the tenses.",
                      "Touche un mot pour l'explication. Les couleurs = les temps.")}
                  </p>
                )}
                {card.glossDensity === "full" && step.tenseNotes.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {[...new Map(step.tenseNotes.map((n) => [n.tense, n])).values()].map((note) => (
                      <span
                        key={note.tense}
                        className="font-semibold text-xs rounded-full px-2 py-1 text-white"
                        style={{ backgroundColor: TENSE_META[note.tense].color }}
                      >
                        {TENSE_META[note.tense].emoji} {TENSE_META[note.tense].fr}
                      </span>
                    ))}
                  </div>
                )}
                {glossPanel(card.source === "chapter" ? card.sourceId : undefined, step.glossary)}
              </div>
            ),
            know: null,
          };
        }
        case "dialogue": {
          const bubble = (
            <div className="bg-white text-[#1E2A32] rounded-3xl rounded-bl-md px-4 py-3 min-w-0 flex-1">
              <span className="block text-xs font-semibold text-muted">{step.speaker}</span>
              {tapText(oral ? step.oral : step.formal, step.tenseNotes, bigText)}
            </div>
          );
          return {
            main: (
              <div>
                {header}
                <FeedPanel>
                  {step.format === "call" ? (
                    <div className="bg-black/40 rounded-3xl px-4 py-4 text-center">
                      <div className="text-5xl" aria-hidden>{card.characterEmoji}</div>
                      <div className="font-semibold text-lg mt-1 break-words">{step.speaker}</div>
                      <div className="font-semibold text-white/75 text-sm">
                        📞 {L(lang, "Appel en cours…", "Call in progress…", "Appel en cours…")}
                      </div>
                      <div className="flex items-start gap-2.5 mt-4 text-left">
                        <span className="text-3xl shrink-0" aria-hidden>💬</span>
                        {bubble}
                      </div>
                    </div>
                  ) : step.format === "email" ? (
                    <div className="bg-white text-[#1E2A32] rounded-3xl px-4 py-4">
                      <div className="font-semibold text-sm opacity-70 border-b border-black/10 pb-2">
                        ✉️ {L(lang, "De", "From", "De")} : {step.speaker}
                      </div>
                      <div className="mt-3">
                        {tapText(oral ? step.oral : step.formal, step.tenseNotes, bigText)}
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start gap-2.5">
                      <span className="text-4xl shrink-0" aria-hidden>{card.characterEmoji}</span>
                      {bubble}
                    </div>
                  )}
                  {registerToggle()}
                  <p className="font-semibold text-white/90 mt-3 break-words">
                    {L(lang, step.darija, step.english, step.formal)}
                  </p>
                  <p className={`font-semibold text-white/80 text-sm mt-1 break-words ${SECONDARY}`}>
                    🎭 {L(lang, step.register.darija, step.register.english, step.register.francais)}
                  </p>
                  {glossPanel(card.source === "chapter" ? card.sourceId : undefined)}
                </FeedPanel>
              </div>
            ),
            know: null,
          };
        }
        case "decision":
          return {
            main: (
              <div>
                {header}
                <h2 className={H_MED}>
                  🤔 {L(lang, "Chno ghadi ydir Adam?", "What does Adam do?", "Que fait Adam ?")}
                </h2>
                <FeedPanel>
                  {tapText(step.promptFr, [], "font-semibold text-2xl leading-relaxed break-words")}
                  <p className="font-semibold text-white/85 mt-1 break-words">
                    {L(lang, step.prompt.darija, step.prompt.english, step.prompt.francais)}
                  </p>
                  <div className="grid gap-2 mt-4">
                    {step.options.map((option, i) => {
                      const isPicked = picked === option.text;
                      return (
                        <button
                          key={option.text}
                          type="button"
                          aria-pressed={isPicked}
                          onClick={(e) => {
                            e.stopPropagation();
                            onInteract();
                            setPicked(option.text);
                            cb.onEpisodeDecision(step.key, i);
                          }}
                          className={`btn-chunky touch-manipulation rounded-2xl px-4 py-3 min-h-[52px] font-semibold text-left break-words ${
                            isPicked
                              ? option.funny ? "bg-sun text-[#1E2A32]" : "bg-leaf text-white"
                              : "bg-white text-[#1E2A32]"
                          }`}
                        >
                          {isPicked ? "👉 " : ""}{option.text}
                        </button>
                      );
                    })}
                  </div>
                  <p className="font-semibold mt-3">
                    {picked !== null
                      ? `👇 ${L(lang, "Swipe bach tchouf chnou w9e3…", "Swipe to see what happens…", "Swipe pour voir la conséquence…")}`
                      : `👆 ${L(lang, "Khtar… wla swipe ghir, l'histoire katkamal.", "Choose… or just swipe, the story continues.", "Choisis… ou swipe simplement, l'histoire continue.")}`}
                  </p>
                  {glossPanel(card.source === "chapter" ? card.sourceId : undefined)}
                </FeedPanel>
              </div>
            ),
            know: null,
          };
        case "consequence": {
          const pick = cb.episodeDecisions[step.decisionKey];
          const chosen = pick !== undefined ? step.outcomes[pick] : undefined;
          const best = step.outcomes.find((o) => o.good) ?? step.outcomes[0];
          const shown = chosen ?? best;
          return {
            main: (
              <div>
                {header}
                <h2 className={H_MED}>
                  {chosen?.funny ? "😂" : chosen ? "✅" : "🦊"}{" "}
                  {L(lang, "Chnou w9e3", "What happens", "La conséquence")}
                </h2>
                <FeedPanel>
                  {chosen && (
                    <p className="font-bold text-xl break-words">« {chosen.text} »</p>
                  )}
                  <p className="font-semibold text-2xl leading-relaxed mt-3 break-words">
                    {L(lang, shown.outcome.darija, shown.outcome.english, shown.outcome.francais)}
                  </p>
                  {!chosen && (
                    <p className="font-semibold text-white/85 mt-3 break-words">
                      {L(lang,
                        `Ma khtarti walou — Adam khtar bou7do: « ${best.text} »`,
                        `You just kept reading — Adam chose himself: "${best.text}"`,
                        `Tu as juste continué à lire — Adam a choisi tout seul : « ${best.text} »`)}
                    </p>
                  )}
                  {chosen && !chosen.good && !chosen.funny && (
                    <p className="font-semibold text-white/85 mt-3 break-words">
                      💡 {L(lang,
                        `A7sen choix kan: « ${best.text} »`,
                        `The best choice was: "${best.text}"`,
                        `Le meilleur choix était : « ${best.text} »`)}
                    </p>
                  )}
                </FeedPanel>
              </div>
            ),
            know: null,
          };
        }
        case "phrase": {
          const savedPhrase = known === true || cb.storyPhraseSaved(step.phrase);
          return {
            main: (
              <div>
                {header}
                <h2 className={H_MED}>
                  {step.echo ? "🔁" : "🔑"}{" "}
                  {step.echo
                    ? L(lang, "Phrase rj3at lik!", "This phrase came back!", "Cette phrase revient !")
                    : L(lang, "Phrase mohimma", "Key phrase", "Phrase clé")}{" "}
                  {step.part}/{step.totalParts}
                </h2>
                <FeedPanel>
                  {tapText(step.phrase.fr, [], bigText)}
                  {step.phrase.oral && (
                    <p className="font-semibold text-xl mt-2 break-words">🗣️ {step.phrase.oral}</p>
                  )}
                  <p className="font-semibold text-white/90 mt-3 break-words">
                    <span dir="rtl" lang="ar">{darijaAr(step.phrase.darija)}</span>
                  </p>
                  <p className="font-semibold text-white/90 break-words">
                    🇬🇧 {step.phrase.english}
                  </p>
                  <p className={`font-semibold mt-3 ${SECONDARY}`}>
                    🗣️ {L(lang, "9raha b soutek, bhal f l'histoire.", "Read it aloud, like in the story.", "Lis-la à voix haute, comme dans l'histoire.")}
                  </p>
                  {glossPanel(card.source === "chapter" ? card.sourceId : undefined)}
                </FeedPanel>
              </div>
            ),
            know: (
              <button
                type="button"
                disabled={savedPhrase}
                onClick={(e) => {
                  e.stopPropagation();
                  onInteract();
                  setKnown(true);
                  cb.onSaveStoryPhrase(step.phrase, card.titleFr);
                }}
                className={`btn-chunky touch-manipulation w-full rounded-2xl py-3.5 min-h-[52px] font-semibold ${
                  savedPhrase ? "bg-leaf text-white" : "bg-white text-[#1E2A32]"
                }`}
              >
                {savedPhrase
                  ? `✓ ${L(lang, "Tsajlat f révision SRS", "Saved to SRS review", "Dans ta révision SRS")}`
                  : `⭐ ${L(lang, "Sauver had lphrase (SRS)", "Save this phrase (SRS)", "Sauver cette phrase (SRS)")}`}
              </button>
            ),
          };
        }
        case "cliffhanger":
          return {
            main: (
              <div>
                <div className="text-7xl [@media(max-height:640px)]:text-5xl anim-bounce-soft" aria-hidden>😱</div>
                <h2 className={H_BIG}>
                  {L(lang, "W daba…?", "And now…?", "Et maintenant… ?")}
                </h2>
                <FeedPanel>
                  <p className="font-semibold text-2xl leading-relaxed break-words">
                    {L(lang, step.cliffhanger.darija, step.cliffhanger.english, step.cliffhanger.francais)}
                  </p>
                  <p className="font-semibold text-white/85 mt-3 break-words">
                    🔁 {step.reviewCount} {L(lang,
                      "phrases w kalemat dkhlou l révision SRS.",
                      "phrases and words joined your SRS review.",
                      "phrases et mots sont dans ta révision SRS.")}
                  </p>
                  {step.extension && (
                    <div className="mt-3 bg-black/30 rounded-2xl px-4 py-3 font-semibold">
                      🚀 « {step.extension.line} »
                      <div className="mt-1">{step.extension.question}</div>
                      <div className="text-white/85 mt-1">
                        {L(lang, step.extension.answerHint.darija, step.extension.answerHint.english, step.extension.answerHint.francais)}
                      </div>
                    </div>
                  )}
                  <p className="font-semibold text-xl mt-4 anim-bounce-soft">
                    👆 {L(lang,
                      `Swipe — « ${step.nextTitle} » katbda daba!`,
                      `Swipe — "${step.nextTitle}" starts now!`,
                      `Swipe — « ${step.nextTitle} » commence maintenant !`)}
                  </p>
                </FeedPanel>
              </div>
            ),
            know: null,
          };
      }
    }
  }
}
