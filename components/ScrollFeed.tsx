"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { adjectiveById } from "../data/adjectives";
import { wordById } from "../data/content";
import { oralEntries } from "../data/oral";
import { decodedById, trickyWords } from "../data/reading";
import { stories } from "../data/stories";
import { trioSentences, verbById } from "../data/verb-master";
import {
  FEED_FILTERS,
  feedKindLabel,
  generateFeed,
  type FeedCard,
  type FeedFilter,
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
 */

const BATCH = 20;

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
  const seenRef = useRef<Set<number>>(new Set());
  const summaryShownFor = useRef(0);

  const seenToday = scrollSeenToday(state, today);
  const goalPct = Math.min(1, seenToday / SCROLL_DAILY_GOAL);

  const earn = useCallback(
    (xp: number) => {
      if (xp <= 0) return;
      setSessionXp((x) => x + xp);
      onEarnXp(xp);
    },
    [onEarnXp],
  );

  const markSeen = useCallback(
    (index: number) => {
      if (seenRef.current.has(index)) return;
      seenRef.current.add(index);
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

  const appendBatch = useCallback(() => {
    setCards((prev) => {
      const excludeIds = prev.slice(-30).map((c) => c.id);
      return [...prev, ...generateFeed(stateRef.current, filter, { count: BATCH, excludeIds })];
    });
  }, [filter]);

  // Infinite scroll: keep ~10 cards ahead of the active one.
  useEffect(() => {
    if (activeIndex >= cards.length - 10) appendBatch();
  }, [activeIndex, cards.length, appendBatch]);

  // Session summary every 20 cards seen.
  useEffect(() => {
    if (sessionSeen >= 20 && sessionSeen % 20 === 0 && summaryShownFor.current !== sessionSeen) {
      summaryShownFor.current = sessionSeen;
      setSummaryAt(sessionSeen);
    }
  }, [sessionSeen]);

  const scrollToIndex = useCallback((index: number) => {
    const container = containerRef.current;
    if (!container) return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    container.scrollTo({
      top: index * container.clientHeight,
      behavior: reduced ? "auto" : "smooth",
    });
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown") { e.preventDefault(); scrollToIndex(activeIndex + 1); }
      if (e.key === "ArrowUp") { e.preventDefault(); scrollToIndex(Math.max(0, activeIndex - 1)); }
      if (e.key === "Escape") onExit();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIndex, onExit, scrollToIndex]);

  // Track the active card + mark seen via IntersectionObserver.
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.intersectionRatio >= 0.6) {
            const index = Number((entry.target as HTMLElement).dataset.index);
            if (!Number.isNaN(index)) {
              setActiveIndex(index);
              markSeen(index);
            }
          }
        }
      },
      { root: container, threshold: [0.6] },
    );
    container.querySelectorAll("[data-index]").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [cards.length, markSeen]);

  const changeFilter = (next: FeedFilter) => {
    if (next === filter) return;
    setFilter(next);
    seenRef.current = new Set();
    setActiveIndex(0);
    setCards(generateFeed(stateRef.current, next, { count: BATCH }));
    requestAnimationFrame(() => containerRef.current?.scrollTo({ top: 0 }));
  };

  const shareCard = async (card: FeedCard) => {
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
        setTimeout(() => setCopied(false), 2000);
      } catch {
        /* clipboard unavailable: nothing to do */
      }
    }
  };

  return (
    <div className="fixed inset-0 z-40 bg-ink text-white" role="region" aria-label="Scroll feed">
      {/* top bar */}
      <div className="absolute top-0 left-0 right-0 z-20 pt-[max(0.5rem,env(safe-area-inset-top))] px-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onExit}
            aria-label={L(lang, "Sali mn Scroll", "Exit Scroll", "Quitter Scroll")}
            className="w-11 h-11 shrink-0 rounded-full bg-black/35 backdrop-blur font-black text-lg"
          >
            ✕
          </button>
          <div className="flex-1 min-w-0 flex gap-1.5 overflow-x-auto no-scrollbar py-1" role="group" aria-label="Filter">
            {FEED_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={filter === f.id}
                onClick={() => changeFilter(f.id)}
                className={`shrink-0 rounded-full px-3 py-2 min-h-[40px] font-extrabold text-sm backdrop-blur ${
                  filter === f.id ? "bg-white text-ink" : "bg-black/35 text-white"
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
                cx="50" cy="50" r="42" fill="none" stroke="#FFC93C" strokeWidth="11" strokeLinecap="round"
                strokeDasharray={`${goalPct * 264} 264`}
              />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center font-black text-[11px]">{seenToday}</span>
          </div>
        </div>
        <div className="flex items-center gap-2 mt-1 font-extrabold text-sm">
          <span className="bg-black/35 backdrop-blur rounded-full px-3 py-1">📱 {sessionSeen} {L(lang, "cartes", "cards", "cartes")}</span>
          <span className="bg-black/35 backdrop-blur rounded-full px-3 py-1">⭐ +{sessionXp} XP</span>
          {feedStreak >= 2 && (
            <span className="bg-black/35 backdrop-blur rounded-full px-3 py-1 anim-pop">🔥 {feedStreak}</span>
          )}
          {copied && <span className="bg-leaf rounded-full px-3 py-1 anim-pop">✓ {L(lang, "Tcopia!", "Copied!", "Copié !")}</span>}
        </div>
      </div>

      {/* snap feed */}
      <div
        ref={containerRef}
        className="h-[100dvh] overflow-y-auto snap-y snap-mandatory no-scrollbar overscroll-contain"
      >
        {cards.map((card, index) => {
          const mounted = Math.abs(index - activeIndex) <= 2;
          return (
            <section
              key={`${card.id}-${index}`}
              data-index={index}
              className="h-[100dvh] snap-start snap-always relative overflow-hidden"
              style={{ background: `linear-gradient(160deg, ${card.gradient[0]}, ${card.gradient[1]})` }}
              aria-label={feedKindLabel(card.kind, lang)}
            >
              {mounted ? (
                <FeedCardView
                  card={card}
                  lang={lang}
                  liked={(state.scrollLiked ?? []).includes(card.id)}
                  saved={(state.scrollSaved ?? []).includes(card.id)}
                  onToggleLike={() => update((s) => toggleScrollLiked(s, card.id))}
                  onToggleSave={() => update((s) => toggleScrollSaved(s, card.id))}
                  onShare={() => shareCard(card)}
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

      {/* next button */}
      <button
        type="button"
        onClick={() => scrollToIndex(activeIndex + 1)}
        aria-label={L(lang, "Carte li moraha", "Next card", "Carte suivante")}
        className="absolute bottom-[max(1.25rem,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-20 bg-black/35 backdrop-blur rounded-full px-5 py-2.5 min-h-[44px] font-black anim-bounce-soft"
      >
        ↓ {L(lang, "Scrolli", "Scroll", "Scroll")}
      </button>

      {/* session summary */}
      {summaryAt !== null && (
        <div className="fixed inset-0 z-30 bg-ink/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-3" role="dialog" aria-modal="true">
          <div className="bg-paper text-ink rounded-4xl shadow-card p-6 w-full max-w-sm text-center anim-pop mb-[env(safe-area-inset-bottom)]">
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
              onClick={() => setSummaryAt(null)}
              className="btn-chunky w-full mt-4 rounded-2xl py-3.5 font-black text-white bg-leaf min-h-[52px]"
            >
              📱 {L(lang, "Kammel scrolli", "Keep scrolling", "Continuer à scroller")}
            </button>
            <button
              type="button"
              onClick={onExit}
              className="w-full mt-2 rounded-2xl py-3 font-extrabold bg-cream min-h-[48px]"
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

function FeedCardView({
  card,
  lang,
  liked,
  saved,
  onToggleLike,
  onToggleSave,
  onShare,
  ...cb
}: {
  card: FeedCard;
  lang: HelpLang;
  liked: boolean;
  saved: boolean;
  onToggleLike: () => void;
  onToggleSave: () => void;
  onShare: () => void;
} & CardCallbacks) {
  const [heartBurst, setHeartBurst] = useState(0);
  const lastTap = useRef(0);

  const handleDoubleTap = () => {
    const now = Date.now();
    if (now - lastTap.current < 350) {
      if (!liked) onToggleLike();
      setHeartBurst(now);
    }
    lastTap.current = now;
  };

  return (
    <div className="h-full flex flex-col" onClick={handleDoubleTap}>
      {heartBurst > 0 && (
        <div key={heartBurst} className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none" aria-hidden>
          <span className="text-8xl anim-heart-burst">❤️</span>
        </div>
      )}
      <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-4 pt-32 pb-24">
        <div className="mx-auto w-full max-w-md min-h-full flex flex-col justify-center anim-slide-up">
          <div className="font-black text-white/90 text-sm uppercase tracking-wide">{feedKindLabel(card.kind, lang)}</div>
          <CardBody card={card} lang={lang} {...cb} />
        </div>
      </div>

      {/* right rail actions */}
      <div className="absolute right-3 bottom-28 z-20 flex flex-col items-center gap-3">
        <button
          type="button"
          aria-label={liked ? "Unlike" : "Like"}
          aria-pressed={liked}
          onClick={(e) => { e.stopPropagation(); onToggleLike(); }}
          className="w-12 h-12 rounded-full bg-black/35 backdrop-blur text-2xl flex items-center justify-center"
        >
          <span className={liked ? "" : "grayscale opacity-70"}>❤️</span>
        </button>
        <button
          type="button"
          aria-label={saved ? "Unsave" : "Save"}
          aria-pressed={saved}
          onClick={(e) => { e.stopPropagation(); onToggleSave(); }}
          className="w-12 h-12 rounded-full bg-black/35 backdrop-blur text-2xl flex items-center justify-center"
        >
          <span className={saved ? "" : "grayscale opacity-70"}>⭐</span>
        </button>
        <button
          type="button"
          aria-label={L(lang, "Partager / copier", "Share / copy", "Partager / copier")}
          onClick={(e) => { e.stopPropagation(); onShare(); }}
          className="w-12 h-12 rounded-full bg-black/35 backdrop-blur text-2xl flex items-center justify-center"
        >
          ↗️
        </button>
      </div>
    </div>
  );
}

function Panel({ children }: { children: React.ReactNode }) {
  return <div className="bg-black/25 backdrop-blur rounded-4xl p-5 mt-3 shadow-card">{children}</div>;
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
    return <p className="font-black text-center mt-4 anim-pop">✓ {L(lang, "Tsajlat! Scrolli l carte li moraha ↓", "Saved! Scroll to the next card ↓", "C'est noté ! Scroll à la carte suivante ↓")}</p>;
  }
  return (
    <div className="grid grid-cols-2 gap-2 mt-4">
      <button type="button" onClick={(e) => { e.stopPropagation(); onKnow(false); }} className="btn-chunky rounded-2xl py-3.5 min-h-[52px] font-black bg-white/20 backdrop-blur">
        ↺ {L(lang, "Mazal", "Not yet", "Pas encore")}
      </button>
      <button type="button" onClick={(e) => { e.stopPropagation(); onKnow(true); }} className="btn-chunky rounded-2xl py-3.5 min-h-[52px] font-black bg-leaf text-white">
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
    <div className="grid gap-2 mt-4">
      {options.map((option) => {
        const isAnswer = option === answer;
        const isPicked = option === picked;
        const cls =
          picked === null
            ? "bg-white text-ink"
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
            className={`btn-chunky rounded-2xl px-4 py-3.5 min-h-[52px] font-extrabold text-left break-words ${cls}`}
          >
            {picked !== null && isAnswer ? "✓ " : picked !== null && isPicked ? "✕ " : ""}
            {option}
          </button>
        );
      })}
    </div>
  );
}

function CardBody({ card, lang, ...cb }: { card: FeedCard; lang: HelpLang } & CardCallbacks) {
  const [revealed, setRevealed] = useState(false);
  const [person, setPerson] = useState<0 | 1 | 3>(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [known, setKnown] = useState<boolean | null>(null);

  const answerChoice = (option: string, answer: string, onResult: (correct: boolean) => void) => {
    if (picked !== null) return;
    setPicked(option);
    const correct = option === answer;
    onResult(correct);
    cb.onAnswer(correct);
  };

  switch (card.kind) {
    case "verb": {
      const verb = verbById[card.itemId];
      if (!verb) return null;
      const trio = trioSentences(verb, person);
      const personLabel = person === 0 ? "je" : person === 1 ? "tu" : "on / nous";
      return (
        <div>
          <h2 className="font-black text-5xl sm:text-6xl break-words mt-1">{verb.infinitive}</h2>
          <p className="font-bold text-white/90 text-lg mt-1">
            {L(lang, verb.darija, verb.english, verb.francais)}
          </p>
          <Panel>
            <div className="grid gap-2.5">
              {trio.map((row, i) => (
                <div key={row.tense} className="flex items-start gap-2.5">
                  <span className="text-2xl shrink-0" aria-hidden>{["🟠", "🟢", "🔵"][i]}</span>
                  <span className="font-extrabold text-lg sm:text-xl break-words">{row.sentence}</span>
                </div>
              ))}
            </div>
            <div className="flex gap-2 mt-4" role="group" aria-label="Person">
              {([0, 1, 3] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  aria-pressed={person === p}
                  onClick={(e) => { e.stopPropagation(); setPerson(p); }}
                  className={`rounded-full px-4 py-2 min-h-[44px] font-black ${person === p ? "bg-white text-ink" : "bg-white/20"}`}
                >
                  {p === 0 ? "je" : p === 1 ? "tu" : "on"}
                </button>
              ))}
              <span className="ml-auto font-bold text-white/85 self-center">🗣️ {L(lang, "9raha b soutek!", "Read it aloud!", "Lis à voix haute !")}</span>
            </div>
            <span className="sr-only">{personLabel}</span>
          </Panel>
          <KnowButtons
            lang={lang}
            done={known !== null}
            onKnow={(k) => {
              setKnown(k);
              cb.onVerbResult(verb.id, k);
              cb.onSkill("grammaire", k);
              cb.onAnswer(k);
            }}
          />
        </div>
      );
    }
    case "adjective": {
      const adj = adjectiveById[card.itemId];
      if (!adj) return null;
      const opposite = adj.oppositeId ? adjectiveById[adj.oppositeId] : undefined;
      return (
        <div>
          <div className="text-6xl" aria-hidden>{adj.emoji}</div>
          <h2 className="font-black text-4xl sm:text-5xl break-words mt-1">
            {adj.masc} <span className="text-white/70">/</span> {adj.fem}
          </h2>
          <p className="font-bold text-white/90 text-lg mt-1">
            {L(lang, adj.darija, adj.english, adj.francais)}
            {opposite && <> · ↔️ {L(lang, "l3aks", "opposite", "contraire")} : <b>{opposite.masc} / {opposite.fem}</b></>}
          </p>
          <Panel>
            <p className="font-extrabold text-xl break-words">« {adj.example} »</p>
            <p className="font-black text-2xl mt-4 break-words">{card.prompt}</p>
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
              <p className="font-bold mt-3 anim-pop">
                {picked === card.answer ? "🎉 " : "🦊 "}
                {adj.example} — {L(lang, adj.darija, adj.english, adj.francais)}
              </p>
            )}
          </Panel>
        </div>
      );
    }
    case "conversation": {
      return (
        <div>
          <h2 className="font-black text-3xl sm:text-4xl break-words mt-1">
            {L(lang, "Jawb b tari9a s7i7a", "Reply the right way", "Réponds correctement")}
          </h2>
          <Panel>
            {card.npcLine && (
              <div className="flex items-start gap-2.5">
                <span className="text-3xl shrink-0" aria-hidden>🧑</span>
                <div className="bg-white text-ink rounded-3xl rounded-bl-md px-4 py-3 font-bold break-words">
                  <span className="block text-xs font-black text-ink/60">{card.npcSpeaker}</span>
                  {card.npcLine}
                </div>
              </div>
            )}
            <p className="font-extrabold text-lg mt-4 break-words">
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
      );
    }
    case "oral": {
      const entry = oralEntries.find((e) => e.id === card.itemId);
      if (!entry) return null;
      const registerLabel =
        entry.register === "amis"
          ? L(lang, "👯 Ghir m3a shab", "👯 Friends only", "👯 Avec les amis")
          : entry.register === "attention"
            ? L(lang, "⚠️ Attention — 3refha, ma tsta3melhach bzaf", "⚠️ Careful — recognize it", "⚠️ Attention — à reconnaître")
            : L(lang, "✅ Neutre — koul nhar", "✅ Neutral — everyday", "✅ Neutre — tous les jours");
      return (
        <div>
          <h2 className="font-black text-4xl sm:text-5xl break-words mt-1">{entry.written}</h2>
          <span className="inline-block bg-black/30 backdrop-blur rounded-full px-3 py-1.5 font-extrabold text-sm mt-3">{registerLabel}</span>
          <Panel>
            {revealed ? (
              <div className="anim-pop">
                <p className="font-black text-3xl break-words">« {entry.oral} »</p>
                <p className="font-bold text-white/90 mt-2 break-words">
                  {L(lang, entry.darija, entry.english, entry.francais)}
                </p>
                <p className="font-semibold text-white/85 mt-2 break-words">💬 {entry.example}</p>
                <p className="font-semibold text-white/75 text-sm mt-2 break-words">
                  {L(lang, entry.noteDarija, entry.noteEn, entry.francais)}
                </p>
              </div>
            ) : (
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); setRevealed(true); }}
                className="btn-chunky w-full rounded-2xl py-4 min-h-[56px] font-black bg-white text-ink text-lg"
              >
                🗣️ {L(lang, "Kifach kaytgol f l'oral? 9iss bach tchouf", "How is it said out loud? Tap to reveal", "Comment on le dit à l'oral ? Touche pour voir")}
              </button>
            )}
          </Panel>
          {revealed && (
            <KnowButtons
              lang={lang}
              done={known !== null}
              onKnow={(k) => {
                setKnown(k);
                cb.onSkill("oral", k);
                cb.onAnswer(k);
              }}
            />
          )}
        </div>
      );
    }
    case "word": {
      const word = wordById.get(card.itemId);
      if (!word) return null;
      return (
        <div>
          <h2 className="font-black text-5xl sm:text-6xl break-words mt-1">{word.fr}</h2>
          <Panel>
            {revealed ? (
              <div className="anim-pop">
                <p className="font-black text-2xl break-words">{L(lang, word.darija, word.english, word.definitionFr)}</p>
                {lang !== "francais" && <p className="font-semibold text-white/85 mt-1 break-words">🇫🇷 {word.definitionFr}</p>}
                <p className="font-semibold text-white/90 mt-3 break-words">💬 {word.exampleFr}</p>
                <p className="font-semibold text-white/75 break-words">{word.exampleEn}</p>
              </div>
            ) : (
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); setRevealed(true); }}
                className="btn-chunky w-full rounded-2xl py-4 min-h-[56px] font-black bg-white text-ink text-lg"
              >
                👀 {L(lang, "Chnou kat3ni? 9iss bach t9leb", "What does it mean? Tap to flip", "Qu'est-ce que ça veut dire ? Touche pour retourner")}
              </button>
            )}
          </Panel>
          {revealed && (
            <KnowButtons
              lang={lang}
              done={known !== null}
              onKnow={(k) => {
                setKnown(k);
                cb.onWordResult(word, k);
                cb.onSkill("vocabulaire", k);
                cb.onAnswer(k);
              }}
            />
          )}
        </div>
      );
    }
    case "reading": {
      const tricky = card.source === "tricky" ? trickyWords.find((w) => w.id === card.itemId) : undefined;
      const decoded = card.source === "decoded" ? decodedById[card.itemId] : undefined;
      const word = tricky?.word ?? decoded?.word;
      if (!word) return null;
      const chunks = tricky?.chunks ?? decoded!.chunks;
      const silent = tricky?.silentChunks ?? decoded!.silentChunks;
      const syllables = tricky?.syllables ?? decoded!.syllables;
      const meaning = tricky
        ? L(lang, tricky.meaning.darija, tricky.meaning.english, tricky.meaning.francais)
        : L(lang, decoded!.meaning.darija, decoded!.meaning.english, decoded!.meaning.francais);
      return (
        <div>
          <h2 className="font-black text-5xl sm:text-6xl break-words mt-1">{word}</h2>
          <p className="font-bold text-white/90 text-lg mt-1">{meaning}{tricky ? ` · ${tricky.ipa}` : ""}</p>
          <Panel>
            {revealed ? (
              <div className="anim-pop">
                <p className="font-black text-3xl sm:text-4xl break-words" aria-label={chunks.join(" ")}>
                  {chunks.map((chunk, i) => (
                    <span key={i}>
                      {i > 0 && <span className="text-white/50">·</span>}
                      <span className={silent.includes(i) ? "opacity-40 line-through" : ""}>{chunk}</span>
                    </span>
                  ))}
                </p>
                <p className="font-extrabold text-xl mt-3 break-words">
                  {syllables.join("-")} <span className="text-white/75 text-base">({L(lang, "l'accent f syllabe lakhera", "stress on the last syllable", "l'accent sur la dernière syllabe")})</span>
                </p>
                {silent.length > 0 && (
                  <p className="font-semibold text-white/85 mt-2">
                    🤫 {L(lang, "Les lettres b gris = muettes, ma kaytsma3ouch", "Grey letters are silent", "Les lettres grises sont muettes")}
                  </p>
                )}
                {tricky && (
                  <p className="font-semibold text-white/90 mt-2 break-words">
                    {L(lang, tricky.why.darija, tricky.why.english, tricky.why.francais)}
                  </p>
                )}
                <p className="font-bold mt-3">🗣️ {L(lang, "9raha b soutek daba!", "Read it aloud now!", "Lis-le à voix haute maintenant !")}</p>
              </div>
            ) : (
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); setRevealed(true); }}
                className="btn-chunky w-full rounded-2xl py-4 min-h-[56px] font-black bg-white text-ink text-lg"
              >
                🔍 {L(lang, "Fakek lkelma: les groupes w les lettres muettes", "Decode it: groups and silent letters", "Décode le mot : groupes et lettres muettes")}
              </button>
            )}
          </Panel>
          {revealed && (
            <KnowButtons
              lang={lang}
              done={known !== null}
              onKnow={(k) => {
                setKnown(k);
                cb.onReadingResult(card.itemId, k);
                cb.onSkill("lecture", k);
                cb.onAnswer(k);
              }}
            />
          )}
        </div>
      );
    }
    case "story": {
      const story = stories.find((s) => s.id === card.storyId);
      const question = story?.questions[card.questionIndex];
      if (!story || !question) return null;
      const excerpt = story.paragraphs[0].split(". ").slice(0, 2).join(". ") + ".";
      return (
        <div>
          <div className="text-6xl" aria-hidden>{story.emoji}</div>
          <h2 className="font-black text-3xl sm:text-4xl break-words mt-1">{story.titleFr}</h2>
          <Panel>
            <p className="font-semibold text-lg leading-relaxed break-words">{excerpt}</p>
            <p className="font-black text-xl mt-4 break-words">{question.q}</p>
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
      );
    }
    case "quiz": {
      return (
        <div>
          <h2 className="font-black text-3xl sm:text-4xl break-words mt-1">
            {L(lang, "Micro-quiz!", "Micro-quiz!", "Micro-quiz !")}
          </h2>
          <Panel>
            <p className="font-black text-2xl sm:text-3xl break-words">{card.prompt}</p>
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
      );
    }
  }
}

