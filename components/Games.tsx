"use client";

/**
 * Games hub — 8 mini-games over the existing vocab / verb / adjective /
 * oral / reading data. No audio, no mic. Every answer feeds the shared
 * SRS (word/verb/adjective results), the mistake notebook and skill
 * stats through the callbacks; finished games save best scores via
 * withGameResult and earn capped XP (+ daily-game bonus once per day).
 */
import { LEVEL_META, currentLevel, difficultyFor } from "../lib/level";
import { useEffect, useRef, useState } from "react";
import { categoryById } from "../data/content";
import { pick } from "../lib/i18n";
import {
  BINGO_LINES,
  BOSS_HEARTS,
  bossParams,
  DAILY_BONUS_XP,
  GAMES,
  HANGMAN_KEYS,
  bingoLinesComplete,
  bingoScore,
  checkWheelAnswer,
  clampXp,
  dailyGameId,
  gameMeaning,
  genAnagramSet,
  genBingo,
  genBoss,
  genHangman,
  genMemory,
  genPhraseBuilder,
  genVraiFaux,
  genWheel,
  hangmanScore,
  memoryScore,
  memoryXp,
  tenseLabel,
  vraiFauxMultiplier,
  type GameId,
  type GameMeta,
} from "../lib/games";
import { withGameResult, type ProgressState, type Skill } from "../lib/storage";
import type { HelpLang, Word } from "../lib/types";
import { ChunkyButton, Confetti, GhostButton, ProgressBar } from "./ui";

export interface GamesHubProps {
  lang: HelpLang;
  state: ProgressState;
  today: string;
  update: (fn: (s: ProgressState) => ProgressState) => void;
  onExit: () => void;
  onWordResult: (w: Word, correct: boolean) => void;
  onVerbResult: (verbId: string, correct: boolean) => void;
  onAdjectiveResult: (id: string, correct: boolean) => void;
  onMistake: (
    prompt: string,
    your: string,
    correct: string,
    skill: Skill,
    wordId?: string,
    categoryId?: string,
  ) => void;
  onSkill: (skill: Skill, correct: boolean) => void;
  onEarnXp: (xp: number) => void;
  onOpenCategories: () => void;
}

type L = (darija: string, english: string, francais: string) => string;

interface FinishInfo {
  score: number;
  xp: number;
  bonus: number;
  best: number;
}

interface Ctx extends GamesHubProps {
  L: L;
  dailyId: GameId;
  finish: (gameId: GameId, score: number, xp: number, opts?: { bossWin?: boolean }) => FinishInfo;
}

interface ScreenProps {
  ctx: Ctx;
  meta: GameMeta;
  onBack: () => void;
  onReplay: () => void;
}

function formatTime(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/** Seconds elapsed while `running`, ticking 4×/s. */
function useElapsed(running: boolean): number {
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    if (!running) return;
    const start = Date.now() - elapsed * 1000;
    const id = setInterval(() => setElapsed((Date.now() - start) / 1000), 250);
    return () => clearInterval(id);
    // elapsed intentionally read once when (re)starting
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);
  return elapsed;
}

function GameShell({
  ctx,
  meta,
  onBack,
  children,
}: ScreenProps & { children: React.ReactNode }) {
  const { L, lang } = ctx;
  const isDaily = meta.id === ctx.dailyId;
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <GhostButton onClick={onBack} className="!px-3 !py-2 text-sm shrink-0">
          ← {L("Jeux", "Games", "Jeux")}
        </GhostButton>
        <h2 className="flex-1 min-w-0 text-xl sm:text-2xl font-extrabold text-ink break-words">
          {meta.emoji} {meta.title[lang]}
          {isDaily && <span className="ml-2 text-base align-middle">⭐</span>}
        </h2>
        <GhostButton onClick={ctx.onExit} className="!px-3 !py-2 text-sm shrink-0" >
          ✕
        </GhostButton>
      </div>
      <p className="text-ink/70 font-semibold break-words">{meta.how[lang]}</p>
      {children}
    </div>
  );
}

function ResultPanel({
  ctx,
  emoji,
  title,
  detail,
  info,
  celebrate,
  onReplay,
  onBack,
}: {
  ctx: Ctx;
  emoji: string;
  title: string;
  detail?: string;
  info: FinishInfo;
  celebrate?: boolean;
  onReplay: () => void;
  onBack: () => void;
}) {
  const { L } = ctx;
  return (
    <div className="relative bg-paper rounded-3xl shadow-card p-5 text-center space-y-3 anim-pop">
      {celebrate && <Confetti pieces={50} />}
      <div className="text-6xl" aria-hidden>{emoji}</div>
      <div className="text-2xl font-extrabold text-ink break-words">{title}</div>
      {detail && <p className="text-ink/75 font-semibold break-words">{detail}</p>}
      <div className="flex flex-wrap justify-center gap-2 font-extrabold">
        <span className="bg-bubble text-ink rounded-full px-3 py-1">🏆 {info.score}</span>
        <span className="bg-bubble text-ink rounded-full px-3 py-1">
          ⭐ +{info.xp + info.bonus} XP
        </span>
        {info.bonus > 0 && (
          <span className="bg-good text-ink rounded-full px-3 py-1">
            ⭐ {L("Bonus dyal lyoum", "Daily bonus", "Bonus du jour")} +{info.bonus} XP
          </span>
        )}
        {info.score >= info.best && info.score > 0 && (
          <span className="bg-good text-ink rounded-full px-3 py-1">
            🎉 {L("Record jdid!", "New best!", "Nouveau record !")}
          </span>
        )}
      </div>
      <div className="flex flex-wrap justify-center gap-2 pt-1">
        <ChunkyButton onClick={onReplay}>↻ {L("3awed l3ab", "Play again", "Rejouer")}</ChunkyButton>
        <GhostButton onClick={onBack}>← {L("Jeux", "Games", "Jeux")}</GhostButton>
      </div>
    </div>
  );
}

function StatChip({ children }: { children: React.ReactNode }) {
  return (
    <span className="bg-bubble text-ink rounded-full px-3 py-1 font-extrabold text-sm whitespace-nowrap">
      {children}
    </span>
  );
}

/* ================= hub ================= */

export function GamesHub(props: GamesHubProps) {
  const { lang, state, today } = props;
  const L: L = (darija, english, francais) => pick(lang, darija, english, francais);
  const dailyId = dailyGameId(today);
  const [screen, setScreen] = useState<GameId | null>(null);
  const [session, setSession] = useState(0);
  const dailyClaimedRef = useRef<string | null>(null);

  const finish: Ctx["finish"] = (gameId, score, xp, opts) => {
    const isDaily = gameId === dailyId;
    const bonus =
      isDaily && state.dailyGameDay !== today && dailyClaimedRef.current !== today
        ? DAILY_BONUS_XP
        : 0;
    if (bonus > 0) dailyClaimedRef.current = today;
    const cleanScore = Math.max(0, Math.round(score));
    const best = Math.max(state.gameBest?.[gameId] ?? 0, cleanScore);
    props.update((s) =>
      withGameResult(s, gameId, cleanScore, {
        bossWin: opts?.bossWin,
        dailyDay: bonus > 0 ? today : undefined,
      }),
    );
    const earned = clampXp(xp);
    if (earned + bonus > 0) props.onEarnXp(earned + bonus);
    return { score: cleanScore, xp: earned, bonus, best };
  };

  const ctx: Ctx = { ...props, L, dailyId, finish };
  const back = () => setScreen(null);
  const replay = () => setSession((n) => n + 1);

  if (screen) {
    const meta = GAMES.find((g) => g.id === screen)!;
    const screenProps: ScreenProps = { ctx, meta, onBack: back, onReplay: replay };
    const key = `${screen}-${session}`;
    switch (screen) {
      case "memory": return <MemoryGame key={key} {...screenProps} />;
      case "pendu": return <PenduGame key={key} {...screenProps} />;
      case "anagramme": return <AnagramGame key={key} {...screenProps} />;
      case "vrai-faux": return <VraiFauxGame key={key} {...screenProps} />;
      case "phrase-builder": return <PhraseBuilderGame key={key} {...screenProps} />;
      case "roue": return <WheelGame key={key} {...screenProps} />;
      case "bingo": return <BingoGameScreen key={key} {...screenProps} />;
      case "boss": return <BossGame key={key} {...screenProps} />;
    }
  }

  const dailyMeta = GAMES.find((g) => g.id === dailyId)!;
  const dailyClaimed = state.dailyGameDay === today || dailyClaimedRef.current === today;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <GhostButton onClick={props.onExit} className="!px-3 !py-2 text-sm shrink-0">
          ← {L("Accueil", "Home", "Accueil")}
        </GhostButton>
        <h2 className="flex-1 min-w-0 text-2xl font-extrabold text-ink">
          🎮 {L("Les Jeux", "Games", "Les jeux")}
        </h2>
      </div>
      <p className="text-ink/70 font-semibold">
        {L(
          "L3ab, rba7 XP, w lkalemat li s3ab ghadi yrj3ou kter. Bla sout, ghir b 3inik w sba3ek!",
          "Play, earn XP, and your weak words come back more often. No audio — just your eyes and fingers!",
          "Joue, gagne des XP, et tes mots difficiles reviennent plus souvent. Sans audio, juste tes yeux et tes doigts !",
        )}
      </p>

      <button
        type="button"
        onClick={() => setScreen(dailyId)}
        className="w-full text-left bg-bubble rounded-3xl shadow-card p-4 btn-chunky"
      >
        <div className="font-extrabold text-ink text-lg break-words">
          ⭐ {L("Jeu dyal lyoum", "Game of the day", "Jeu du jour")} : {dailyMeta.emoji}{" "}
          {dailyMeta.title[lang]}
        </div>
        <div className="text-ink/75 font-semibold break-words">
          {dailyClaimed
            ? L("Bonus dyal lyoum tkhad ✓ Rje3 ghadda!", "Today's bonus claimed ✓ Come back tomorrow!", "Bonus du jour pris ✓ Reviens demain !")
            : L(
                `Salih lyoum w khod +${DAILY_BONUS_XP} XP bonus!`,
                `Finish it today for a +${DAILY_BONUS_XP} XP bonus!`,
                `Finis-le aujourd'hui pour +${DAILY_BONUS_XP} XP bonus !`,
              )}
        </div>
      </button>

      <div className="flex flex-wrap gap-2">
        <StatChip>🎮 {state.gamesPlayed ?? 0} {L("jeux tsalaw", "games finished", "jeux finis")}</StatChip>
        <StatChip>👑 {state.bossWins ?? 0} {L("boss trba7", "boss wins", "boss gagnés")}</StatChip>
        <span className="rounded-full text-white font-black px-3 py-1.5 text-sm" style={{ backgroundColor: LEVEL_META[currentLevel(state)].color }}>
          🎚️ {currentLevel(state)} · ⏱️{difficultyFor(currentLevel(state)).gameSeconds}s · 👑{difficultyFor(currentLevel(state)).bossQuestions}Q/{difficultyFor(currentLevel(state)).bossHp}HP
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {GAMES.map((meta) => {
          const best = state.gameBest?.[meta.id] ?? 0;
          const isDaily = meta.id === dailyId;
          return (
            <button
              key={meta.id}
              type="button"
              onClick={() => setScreen(meta.id)}
              className="relative text-left bg-paper rounded-3xl shadow-card p-4 min-h-[148px] btn-chunky flex flex-col gap-1"
            >
              {isDaily && (
                <span className="absolute top-2 right-2 text-lg" aria-label={L("Jeu dyal lyoum", "Game of the day", "Jeu du jour")}>
                  ⭐
                </span>
              )}
              <span className="text-4xl" aria-hidden>{meta.emoji}</span>
              <span className="font-extrabold text-ink break-words leading-tight">{meta.title[lang]}</span>
              <span className="text-ink/65 font-semibold text-sm break-words line-clamp-2">{meta.how[lang]}</span>
              {best > 0 && (
                <span className="mt-auto text-sm font-extrabold text-ink/80">
                  🏆 {L("A7sen score", "Best", "Record")} : {best}
                </span>
              )}
            </button>
          );
        })}

        <button
          type="button"
          onClick={props.onOpenCategories}
          className="relative text-left bg-paper rounded-3xl shadow-card p-4 min-h-[148px] btn-chunky flex flex-col gap-1"
        >
          <span className="text-4xl" aria-hidden>🔗</span>
          <span className="font-extrabold text-ink break-words leading-tight">Match</span>
          <span className="text-ink/65 font-semibold text-sm break-words line-clamp-2">
            {L(
              "Match kayn f Categories: rabt kol kelma b lma3na dyalha b zerba.",
              "Match lives in Categories: link each word to its meaning, fast.",
              "Match est dans les Catégories : relie chaque mot à son sens, vite.",
            )}
          </span>
          <span className="mt-auto text-sm font-extrabold text-ink/80">
            {L("Fta7 Categories →", "Open Categories →", "Ouvrir les Catégories →")}
          </span>
        </button>
      </div>
    </div>
  );
}

/* ================= 1. Memory Pairs ================= */

function MemoryGame(props: ScreenProps) {
  const { ctx } = props;
  const { L, lang } = ctx;
  const [game] = useState(() => genMemory({ lang, state: ctx.state }));
  const [flipped, setFlipped] = useState<string[]>([]);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [moves, setMoves] = useState(0);
  const [started, setStarted] = useState(false);
  const [result, setResult] = useState<FinishInfo | null>(null);
  const lockRef = useRef(false);
  const mismatchRef = useRef<Record<string, number>>({});
  const reportedWrongRef = useRef<Set<string>>(new Set());
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const elapsed = useElapsed(started && !result);

  useEffect(() => () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
  }, []);

  const tap = (cardId: string, wordId: string) => {
    if (result || lockRef.current || flipped.includes(cardId) || matched.has(wordId)) return;
    setStarted(true);
    const next = [...flipped, cardId];
    setFlipped(next);
    if (next.length < 2) return;
    const newMoves = moves + 1;
    setMoves(newMoves);
    const [first, second] = next.map((id) => game.cards.find((c) => c.id === id)!);
    if (first.wordId === second.wordId) {
      const word = game.words.find((w) => w.id === wordId)!;
      const newMatched = new Set(matched).add(wordId);
      setMatched(newMatched);
      setFlipped([]);
      ctx.onWordResult(word, true);
      ctx.onSkill("vocabulaire", true);
      if (newMatched.size === game.words.length) {
        const seconds = Math.round(elapsed);
        setResult(ctx.finish("memory", memoryScore(newMoves, seconds), memoryXp(newMoves, seconds)));
      }
    } else {
      ctx.onSkill("vocabulaire", false);
      for (const card of [first, second]) {
        mismatchRef.current[card.wordId] = (mismatchRef.current[card.wordId] ?? 0) + 1;
        if (mismatchRef.current[card.wordId] >= 2 && !reportedWrongRef.current.has(card.wordId)) {
          reportedWrongRef.current.add(card.wordId);
          const word = game.words.find((w) => w.id === card.wordId)!;
          ctx.onWordResult(word, false);
        }
      }
      lockRef.current = true;
      timeoutRef.current = setTimeout(() => {
        setFlipped([]);
        lockRef.current = false;
      }, 900);
    }
  };

  return (
    <GameShell {...props}>
      <div className="flex flex-wrap gap-2">
        <StatChip>👆 {moves} {L("coups", "moves", "coups")}</StatChip>
        <StatChip>⏱️ {formatTime(elapsed)}</StatChip>
        <StatChip>✅ {matched.size}/6</StatChip>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {game.cards.map((card) => {
          const isMatched = matched.has(card.wordId);
          const faceUp = isMatched || flipped.includes(card.id);
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => tap(card.id, card.wordId)}
              aria-label={faceUp ? card.text : L("Carte msdoda", "Hidden card", "Carte cachée")}
              aria-pressed={faceUp}
              className={`min-h-[96px] rounded-2xl shadow-card p-2 font-bold text-sm break-words btn-chunky ${
                isMatched
                  ? "bg-good text-ink"
                  : faceUp
                    ? card.kind === "fr"
                      ? "bg-paper text-ink border-2 border-ink/15 text-base"
                      : "bg-bubble text-ink"
                    : "text-white text-3xl"
              }`}
              style={!faceUp ? { backgroundColor: props.meta.color } : undefined}
            >
              {faceUp ? (
                <>
                  <span className="block text-[11px] uppercase tracking-wide opacity-60">
                    {card.kind === "fr" ? "🇫🇷" : L("ma3na", "meaning", "sens")}
                  </span>
                  {card.text}
                  {isMatched && <span className="block">✓</span>}
                </>
              ) : (
                "🦊"
              )}
            </button>
          );
        })}
      </div>
      {result && (
        <ResultPanel
          ctx={ctx}
          emoji="🧠🎉"
          title={L("L9iti les paires kamlin!", "All pairs found!", "Toutes les paires trouvées !")}
          detail={`${moves} ${L("coups", "moves", "coups")} · ⏱️ ${formatTime(elapsed)}`}
          info={result}
          celebrate
          onReplay={props.onReplay}
          onBack={props.onBack}
        />
      )}
    </GameShell>
  );
}

/* ================= 2. Pendu ================= */

const FOX_FACES = ["😀", "🙂", "😐", "😟", "😨", "😱", "🥵", "💀"];

function foxArt(wrong: number): string {
  const lines = [
    "  ┌──────┐",
    `  │      ${wrong >= 1 ? "🪢" : ""}`,
    `  │     ${wrong >= 2 ? "🦊" : ""}`,
    `  │    ${wrong >= 4 ? "╱│╲" : wrong >= 3 ? " │ " : ""}`,
    `  │    ${wrong >= 6 ? "╱ ╲" : wrong >= 5 ? "╱" : ""}`,
    "──┴──",
  ];
  return lines.join("\n");
}

function PenduGame(props: ScreenProps) {
  const { ctx } = props;
  const { L, lang } = ctx;
  const [game] = useState(() => genHangman({ lang, state: ctx.state }));
  const [guessed, setGuessed] = useState<Set<string>>(new Set());
  const [result, setResult] = useState<FinishInfo | null>(null);

  const wrongLetters = [...guessed].filter((ch) => !game.answer.includes(ch));
  const totalLives = difficultyFor(currentLevel(ctx.state)).hangmanLives;
  const livesLeft = totalLives - wrongLetters.length;
  const won = [...game.answer].every((ch) => guessed.has(ch));
  const lost = livesLeft <= 0;
  const over = won || lost;

  const guess = (letter: string) => {
    if (over || guessed.has(letter)) return;
    const next = new Set(guessed).add(letter);
    setGuessed(next);
    const nextWrong = [...next].filter((ch) => !game.answer.includes(ch)).length;
    const nextLives = totalLives - nextWrong;
    const nextWon = [...game.answer].every((ch) => next.has(ch));
    if (nextWon) {
      ctx.onWordResult(game.word, true);
      ctx.onSkill("lecture", true);
      setResult(ctx.finish("pendu", hangmanScore(true, nextLives, next.size - nextWrong), 10 + nextLives));
    } else if (nextLives <= 0) {
      ctx.onWordResult(game.word, false);
      ctx.onSkill("lecture", false);
      ctx.onMistake(
        `${game.categoryEmoji} ${game.clue}`,
        [...next].filter((ch) => !game.answer.includes(ch)).join(" "),
        game.word.fr,
        "lecture",
        game.word.id,
        game.word.categoryId,
      );
      setResult(ctx.finish("pendu", hangmanScore(false, 0, next.size - nextWrong), 3));
    }
  };

  return (
    <GameShell {...props}>
      <div className="bg-paper rounded-3xl shadow-card p-4 space-y-3">
        <div className="flex items-start gap-3">
          <pre aria-hidden className="font-mono text-sm leading-snug text-ink shrink-0">{foxArt(wrongLetters.length)}</pre>
          <div className="min-w-0 space-y-1">
            <div className="text-4xl" aria-hidden>🦊{FOX_FACES[Math.min(wrongLetters.length, 7)]}</div>
            <div aria-label={`${livesLeft} ${L("vies", "lives", "vies")}`} className="text-lg">
              {"❤️".repeat(Math.max(0, livesLeft))}
              {"🖤".repeat(wrongLetters.length)}
            </div>
            <div className="font-bold text-ink/75 break-words">
              {game.categoryEmoji} {game.categoryTitle}
            </div>
          </div>
        </div>
        <p className="font-semibold text-ink break-words">
          💡 {L("Indice", "Clue", "Indice")} : {game.clue}
        </p>
        <div className="flex flex-wrap gap-1.5 justify-center py-1" aria-label={L("Lkelma", "The word", "Le mot")}>
          {[...game.answer].map((ch, i) => (
            <span
              key={i}
              className={`w-8 h-11 flex items-center justify-center rounded-lg font-extrabold text-xl border-b-4 ${
                guessed.has(ch) || over
                  ? lost && !guessed.has(ch)
                    ? "bg-bad text-bad border-ink/20"
                    : "bg-good text-ink border-ink/20"
                  : "bg-bubble text-transparent border-ink/30"
              }`}
            >
              {guessed.has(ch) || over ? ch.toUpperCase() : "·"}
            </span>
          ))}
        </div>
        {over && (
          <p className="text-center font-bold text-ink break-words" role="status">
            « {game.word.fr} » = {gameMeaning(game.word, lang)}
            <span className="block text-ink/70 font-semibold">{game.word.exampleFr}</span>
          </p>
        )}
      </div>

      {!over && (
        <div className="space-y-2">
          <div className="flex flex-wrap gap-1.5 justify-center">
            {HANGMAN_KEYS.slice(0, 26).map((letter) => (
              <HangmanKey key={letter} letter={letter} guessed={guessed} answer={game.answer} onGuess={guess} />
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5 justify-center items-center">
            <span className="text-sm font-bold text-ink/60 mr-1">accents :</span>
            {HANGMAN_KEYS.slice(26).map((letter) => (
              <HangmanKey key={letter} letter={letter} guessed={guessed} answer={game.answer} onGuess={guess} />
            ))}
          </div>
        </div>
      )}

      {result && (
        <ResultPanel
          ctx={ctx}
          emoji={won ? "🦊🎉" : "🦊💪"}
          title={
            won
              ? L("Sauveti lfox! Bravo!", "You saved the fox! Bravo!", "Tu as sauvé le renard ! Bravo !")
              : L("Lfox t3alla9… 3awed jarreb!", "The fox got caught… try again!", "Le renard est pris… réessaie !")
          }
          detail={`« ${game.word.fr} » = ${gameMeaning(game.word, lang)}`}
          info={result}
          celebrate={won}
          onReplay={props.onReplay}
          onBack={props.onBack}
        />
      )}
    </GameShell>
  );
}

function HangmanKey({
  letter,
  guessed,
  answer,
  onGuess,
}: {
  letter: string;
  guessed: Set<string>;
  answer: string;
  onGuess: (letter: string) => void;
}) {
  const used = guessed.has(letter);
  const correct = used && answer.includes(letter);
  return (
    <button
      type="button"
      disabled={used}
      onClick={() => onGuess(letter)}
      aria-label={letter.toUpperCase()}
      className={`w-9 h-11 rounded-xl font-extrabold text-base btn-chunky ${
        correct
          ? "bg-good text-ink"
          : used
            ? "bg-bad text-bad opacity-60"
            : "bg-paper text-ink border-2 border-ink/10"
      }`}
    >
      {letter.toUpperCase()}
    </button>
  );
}

/* ================= 3. Anagramme ================= */

function AnagramGame(props: ScreenProps) {
  const { ctx } = props;
  const { L, lang } = ctx;
  const [rounds] = useState(() => genAnagramSet(5, { lang, state: ctx.state }));
  const [idx, setIdx] = useState(0);
  const [built, setBuilt] = useState<number[]>([]);
  const [hintShown, setHintShown] = useState(false);
  const [feedback, setFeedback] = useState<"right" | "revealed" | null>(null);
  const [shakeKey, setShakeKey] = useState(0);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [result, setResult] = useState<FinishInfo | null>(null);
  const attemptsRef = useRef(0);

  const round = rounds[idx];
  const builtText = built.map((i) => round.letters[i]).join("");
  // verb hint = "infinitive (tense) — je ___ · meaning": prompt part is free,
  // meaning part is the paid hint. Word hint = meaning only.
  const [promptPart, meaningPart] =
    round.kind === "verb" ? round.hint.split(" · ") : [null, round.hint];
  const category = round.word ? categoryById.get(round.word.categoryId) : undefined;

  const report = (correct: boolean) => {
    if (round.kind === "verb" && round.verbId) {
      ctx.onVerbResult(round.verbId, correct);
      ctx.onSkill("grammaire", correct);
    } else if (round.word) {
      ctx.onWordResult(round.word, correct);
      ctx.onSkill("ecriture", correct);
    }
  };

  const reveal = (your: string) => {
    report(false);
    ctx.onMistake(
      round.hint,
      your || "—",
      round.answer,
      round.kind === "verb" ? "grammaire" : "ecriture",
      round.word?.id,
      round.word?.categoryId,
    );
    setFeedback("revealed");
  };

  const check = () => {
    if (feedback || builtText.length !== round.answer.length) return;
    if (builtText === round.answer) {
      const points = Math.max(5, 20 - (hintShown ? 5 : 0) - attemptsRef.current * 2);
      setScore((s) => s + points);
      setCorrectCount((c) => c + 1);
      report(true);
      setFeedback("right");
    } else {
      attemptsRef.current += 1;
      setShakeKey((k) => k + 1);
      if (attemptsRef.current >= 3) reveal(builtText);
    }
  };

  const next = () => {
    if (idx + 1 >= rounds.length) {
      const xp = Math.max(correctCount > 0 ? 2 : 0, correctCount * 4 - hintsUsed * 2);
      setResult(ctx.finish("anagramme", score, xp));
      return;
    }
    setIdx(idx + 1);
    setBuilt([]);
    setHintShown(false);
    setFeedback(null);
    attemptsRef.current = 0;
  };

  if (result) {
    return (
      <GameShell {...props}>
        <ResultPanel
          ctx={ctx}
          emoji="🔀🎉"
          title={L("Saliti l'anagramme!", "Anagram finished!", "Anagramme terminé !")}
          detail={`${correctCount}/5 ${L("s7a7", "correct", "corrects")} · 💡 ${hintsUsed} ${L("indices", "hints", "indices")}`}
          info={result}
          celebrate={correctCount >= 4}
          onReplay={props.onReplay}
          onBack={props.onBack}
        />
      </GameShell>
    );
  }

  return (
    <GameShell {...props}>
      <div className="flex flex-wrap gap-2">
        <StatChip>{idx + 1}/5</StatChip>
        <StatChip>🏆 {score}</StatChip>
        <StatChip>✅ {correctCount}</StatChip>
      </div>
      <div className="bg-paper rounded-3xl shadow-card p-4 space-y-4">
        <p className="font-bold text-ink break-words text-center">
          {round.kind === "verb"
            ? `🔤 ${promptPart}`
            : `${category?.emoji ?? "📚"} ${category ? (lang === "darija" ? category.titleDarija : lang === "francais" ? category.titleFr : category.titleEn) : ""} · ${round.answer.length} ${L("lettres", "letters", "lettres")}`}
        </p>

        <div key={shakeKey} className={`flex flex-wrap gap-1.5 justify-center min-h-[52px] ${shakeKey ? "anim-shake" : ""}`}>
          {[...round.answer].map((_, i) => (
            <span
              key={i}
              className={`w-10 h-12 flex items-center justify-center rounded-xl font-extrabold text-xl border-b-4 ${
                feedback === "right"
                  ? "bg-good text-ink border-ink/20"
                  : feedback === "revealed"
                    ? "bg-bad text-bad border-ink/20"
                    : built[i] !== undefined
                      ? "bg-bubble text-ink border-ink/30"
                      : "bg-bubble/50 text-transparent border-ink/20"
              }`}
            >
              {feedback ? round.answer[i].toUpperCase() : built[i] !== undefined ? round.letters[built[i]].toUpperCase() : "·"}
            </span>
          ))}
        </div>

        {!feedback && (
          <div className="flex flex-wrap gap-1.5 justify-center">
            {round.letters.map((letter, i) => (
              <button
                key={i}
                type="button"
                disabled={built.includes(i)}
                onClick={() => setBuilt([...built, i])}
                aria-label={letter.toUpperCase()}
                className="w-11 h-12 rounded-xl font-extrabold text-xl bg-paper text-ink border-2 border-ink/15 btn-chunky disabled:opacity-25"
              >
                {letter.toUpperCase()}
              </button>
            ))}
          </div>
        )}

        {hintShown && (
          <p className="text-center font-semibold text-ink break-words" role="status">
            💡 {meaningPart} · {L("awwel lettre", "first letter", "première lettre")} :{" "}
            <strong>{round.answer[0].toUpperCase()}</strong>
          </p>
        )}
        {feedback === "right" && (
          <p className="text-center font-extrabold text-ink" role="status">
            🎉 {L("S7i7! Bravo!", "Correct! Bravo!", "Correct ! Bravo !")} « {round.answer} »
          </p>
        )}
        {feedback === "revealed" && (
          <p className="text-center font-bold text-ink break-words" role="status">
            {L("Ljawb s7i7", "Correct answer", "La bonne réponse")} : « {round.answer} » — {meaningPart}
          </p>
        )}

        <div className="flex flex-wrap justify-center gap-2">
          {!feedback ? (
            <>
              <GhostButton onClick={() => setBuilt(built.slice(0, -1))} className="!px-3 !py-2 text-sm">
                ⌫
              </GhostButton>
              <GhostButton onClick={() => setBuilt([])} className="!px-3 !py-2 text-sm">
                {L("Msa7", "Clear", "Effacer")}
              </GhostButton>
              {!hintShown && (
                <GhostButton
                  onClick={() => {
                    setHintShown(true);
                    setHintsUsed((h) => h + 1);
                  }}
                  className="!px-3 !py-2 text-sm"
                >
                  💡 {L("Indice (-XP)", "Hint (-XP)", "Indice (-XP)")}
                </GhostButton>
              )}
              <ChunkyButton
                onClick={check}
                color={props.meta.color}
                className="!px-4 !py-2 text-base"
                disabled={builtText.length !== round.answer.length}
              >
                {L("T2akked", "Check", "Vérifier")}
              </ChunkyButton>
              <GhostButton onClick={() => reveal(builtText)} className="!px-3 !py-2 text-sm">
                {L("Ma 3reftch", "Give up", "Je ne sais pas")}
              </GhostButton>
            </>
          ) : (
            <ChunkyButton onClick={next} color={props.meta.color}>
              {idx + 1 >= rounds.length
                ? L("Chouf résultat", "See result", "Voir le résultat")
                : L("Kammel →", "Next →", "Suivant →")}
            </ChunkyButton>
          )}
        </div>
      </div>
    </GameShell>
  );
}

/* ================= 4. Vrai ou Faux ================= */

function VraiFauxGame(props: ScreenProps) {
  const { ctx } = props;
  const { L, lang } = ctx;
  const [statements] = useState(() => genVraiFaux(40, { lang, state: ctx.state }));
  const [started, setStarted] = useState(false);
  const [idx, setIdx] = useState(0);
  const totalSeconds = difficultyFor(currentLevel(ctx.state)).gameSeconds;
  const [timeLeft, setTimeLeft] = useState(totalSeconds);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [lastFeedback, setLastFeedback] = useState<{ ok: boolean; correction: string } | null>(null);
  const [misses, setMisses] = useState<{ text: string; correction: string }[]>([]);
  const [result, setResult] = useState<FinishInfo | null>(null);
  const finishedRef = useRef(false);

  const finishGame = (finalScore = score, finalCorrect = correctCount) => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setResult(ctx.finish("vrai-faux", finalScore, Math.min(25, Math.round(finalCorrect * 1.5))));
  };
  const finishRef = useRef(finishGame);
  finishRef.current = finishGame;

  useEffect(() => {
    if (!started || result) return;
    const end = Date.now() + totalSeconds * 1000;
    const id = setInterval(() => {
      const left = Math.max(0, (end - Date.now()) / 1000);
      setTimeLeft(left);
      if (left <= 0) {
        clearInterval(id);
        finishRef.current();
      }
    }, 100);
    return () => clearInterval(id);
  }, [started, result, totalSeconds]);

  const statement = statements[idx];

  const answer = (saidTrue: boolean) => {
    if (!started || result || !statement) return;
    const ok = saidTrue === statement.isTrue;
    setAnswered((n) => n + 1);
    if (statement.word) ctx.onWordResult(statement.word, ok);
    if (statement.verbId) ctx.onVerbResult(statement.verbId, ok);
    if (statement.adjectiveId) ctx.onAdjectiveResult(statement.adjectiveId, ok);
    ctx.onSkill(statement.skill, ok);
    const newScore = ok ? score + 10 * vraiFauxMultiplier(streak) : score;
    const newCorrect = ok ? correctCount + 1 : correctCount;
    if (ok) {
      setScore(newScore);
      const newStreak = streak + 1;
      setStreak(newStreak);
      setBestStreak((b) => Math.max(b, newStreak));
      setCorrectCount(newCorrect);
    } else {
      setStreak(0);
      setMisses((m) => [...m, { text: statement.text, correction: statement.correction }]);
      ctx.onMistake(
        statement.text,
        saidTrue ? "Vrai" : "Faux",
        statement.correction,
        statement.skill,
        statement.word?.id,
        statement.word?.categoryId,
      );
    }
    setLastFeedback({ ok, correction: statement.correction });
    if (idx + 1 >= statements.length) {
      finishGame(newScore, newCorrect);
    } else {
      setIdx(idx + 1);
    }
  };

  if (result) {
    return (
      <GameShell {...props}>
        <ResultPanel
          ctx={ctx}
          emoji="⚡🏁"
          title={L("Sali lwa9t!", "Time's up!", "Temps fini !")}
          detail={`${correctCount}/${answered} ${L("s7a7", "correct", "corrects")} · 🔥 ${L("a7sen streak", "best streak", "meilleure série")} : ${bestStreak}`}
          info={result}
          celebrate={correctCount >= 10}
          onReplay={props.onReplay}
          onBack={props.onBack}
        />
        {misses.length > 0 && (
          <div className="bg-paper rounded-3xl shadow-card p-4 space-y-2">
            <h3 className="font-extrabold text-ink">
              📝 {L("Raje3 lghalat dyalek", "Review your mistakes", "Revois tes erreurs")}
            </h3>
            {misses.map((miss, i) => (
              <div key={i} className="bg-bad rounded-2xl px-3 py-2 font-semibold text-ink break-words">
                {miss.text}
                <span className="block text-ink/75">✓ {miss.correction}</span>
              </div>
            ))}
          </div>
        )}
      </GameShell>
    );
  }

  return (
    <GameShell {...props}>
      {!started ? (
        <div className="bg-paper rounded-3xl shadow-card p-6 text-center space-y-4">
          <div className="text-6xl" aria-hidden>⚡</div>
          <p className="font-bold text-ink">
            {L(
              `${totalSeconds} secondes. Vrai wla faux? Streak dyal 3 = points ×2, ×3, ×4!`,
              `${totalSeconds} seconds. True or false? A 3-streak multiplies points ×2, ×3, ×4!`,
              `${totalSeconds} secondes. Vrai ou faux ? Une série de 3 multiplie les points ×2, ×3, ×4 !`,
            )}
          </p>
          <ChunkyButton onClick={() => setStarted(true)} color={props.meta.color}>
            {L("Bda! ▶", "Start! ▶", "Commencer ! ▶")}
          </ChunkyButton>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap gap-2 items-center">
            <StatChip>⏱️ {Math.ceil(timeLeft)}s</StatChip>
            <StatChip>🏆 {score}</StatChip>
            <StatChip>🔥 {streak} (×{vraiFauxMultiplier(streak)})</StatChip>
            <StatChip>✅ {correctCount}/{answered}</StatChip>
          </div>
          <div role="progressbar" aria-valuenow={Math.round(timeLeft)} aria-valuemin={0} aria-valuemax={totalSeconds}>
            <ProgressBar value={timeLeft / totalSeconds} color={timeLeft < 10 ? "#D63A3A" : props.meta.color} height={12} />
          </div>
          <div
            className={`rounded-3xl shadow-card p-6 text-center space-y-2 ${
              lastFeedback ? (lastFeedback.ok ? "bg-good" : "bg-bad") : "bg-paper"
            }`}
          >
            <p className="text-xl sm:text-2xl font-extrabold text-ink break-words">{statement.text}</p>
            {lastFeedback && (
              <p className="font-semibold text-ink/80 break-words" role="status">
                {lastFeedback.ok ? "🎉" : "🦊"} {lastFeedback.correction}
              </p>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <ChunkyButton onClick={() => answer(true)} color="#178A4C" className="!py-4 text-xl">
              ✅ Vrai
            </ChunkyButton>
            <ChunkyButton onClick={() => answer(false)} color="#D63A3A" className="!py-4 text-xl">
              ❌ Faux
            </ChunkyButton>
          </div>
        </>
      )}
    </GameShell>
  );
}

/* ================= 5. Phrase Builder ================= */

function PhraseBuilderGame(props: ScreenProps) {
  const { ctx } = props;
  const { L, lang } = ctx;
  const [rounds] = useState(() => genPhraseBuilder(5, { lang, state: ctx.state }));
  const [started, setStarted] = useState(false);
  const [idx, setIdx] = useState(0);
  const [built, setBuilt] = useState<number[]>([]);
  const [shakeTile, setShakeTile] = useState<{ tile: number; key: number } | null>(null);
  const [score, setScore] = useState(0);
  const [totalMistakes, setTotalMistakes] = useState(0);
  const [result, setResult] = useState<FinishInfo | null>(null);
  const roundMistakesRef = useRef(0);
  const roundStartRef = useRef(0);
  const skillReportedRef = useRef(false);
  const elapsed = useElapsed(started && !result);

  const round = rounds[idx];
  const skill: Skill = round.source === "verb" ? "grammaire" : "conversation";

  const tapTile = (tileIndex: number) => {
    if (result || built.includes(tileIndex)) return;
    const expected = round.answerTokens[built.length];
    if (round.tiles[tileIndex] === expected) {
      const nextBuilt = [...built, tileIndex];
      setBuilt(nextBuilt);
      if (nextBuilt.length === round.answerTokens.length) {
        const roundSeconds = (Date.now() - roundStartRef.current) / 1000;
        const points = Math.max(5, 25 - roundMistakesRef.current * 5 - Math.floor(roundSeconds / 3));
        const newScore = score + points;
        setScore(newScore);
        if (round.verbId) ctx.onVerbResult(round.verbId, roundMistakesRef.current === 0);
        ctx.onSkill(skill, true);
        if (idx + 1 >= rounds.length) {
          setResult(ctx.finish("phrase-builder", newScore, Math.min(20, Math.round(newScore / 6))));
        } else {
          setIdx(idx + 1);
          setBuilt([]);
          roundMistakesRef.current = 0;
          skillReportedRef.current = false;
          roundStartRef.current = Date.now();
        }
      }
    } else {
      roundMistakesRef.current += 1;
      setTotalMistakes((n) => n + 1);
      setShakeTile({ tile: tileIndex, key: Date.now() });
      if (!skillReportedRef.current) {
        skillReportedRef.current = true;
        ctx.onSkill(skill, false);
        ctx.onMistake(round.hint, [...built.map((i) => round.tiles[i]), round.tiles[tileIndex]].join(" "), round.sentence, skill);
      }
    }
  };

  if (result) {
    return (
      <GameShell {...props}>
        <ResultPanel
          ctx={ctx}
          emoji="🏗️🎉"
          title={L("Bnit 5 jomal!", "You built 5 sentences!", "Tu as fait 5 phrases !")}
          detail={`⏱️ ${formatTime(elapsed)} · ❌ ${totalMistakes} ${L("ghalat", "mistakes", "erreurs")}`}
          info={result}
          celebrate={totalMistakes <= 3}
          onReplay={props.onReplay}
          onBack={props.onBack}
        />
      </GameShell>
    );
  }

  return (
    <GameShell {...props}>
      {!started ? (
        <div className="bg-paper rounded-3xl shadow-card p-6 text-center space-y-4">
          <div className="text-6xl" aria-hidden>🏗️</div>
          <p className="font-bold text-ink">
            {L(
              "5 jomal. 9iss les mots b tartib s7i7, b zerba! Lwa9t kayjri ⏱️",
              "5 sentences. Tap the words in the right order, fast! The clock is running ⏱️",
              "5 phrases. Touche les mots dans le bon ordre, vite ! Le temps court ⏱️",
            )}
          </p>
          <ChunkyButton
            onClick={() => {
              setStarted(true);
              roundStartRef.current = Date.now();
            }}
            color={props.meta.color}
          >
            {L("Bda! ▶", "Start! ▶", "Commencer ! ▶")}
          </ChunkyButton>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            <StatChip>{idx + 1}/5</StatChip>
            <StatChip>⏱️ {formatTime(elapsed)}</StatChip>
            <StatChip>🏆 {score}</StatChip>
            <StatChip>{round.source === "verb" ? "🔤 verbe" : "💬 chunk"}</StatChip>
          </div>
          <div className="bg-paper rounded-3xl shadow-card p-4 space-y-4">
            <p className="font-semibold text-ink break-words text-center">
              💡 {round.hint}
            </p>
            <div className="min-h-[56px] bg-bubble rounded-2xl p-3 flex flex-wrap gap-1.5 items-center justify-center">
              {built.length === 0 ? (
                <span className="text-ink/70 font-bold">
                  {L("Jomla dyalek hna…", "Your sentence here…", "Ta phrase ici…")}
                </span>
              ) : (
                built.map((tileIndex, i) => (
                  <span key={i} className="bg-good text-ink font-extrabold rounded-xl px-3 py-2 break-words">
                    {round.tiles[tileIndex]}
                  </span>
                ))
              )}
              {built.length < round.answerTokens.length && (
                <span className="text-ink/70 font-extrabold">___</span>
              )}
            </div>
            <div className="flex flex-wrap gap-2 justify-center">
              {round.tiles.map((tile, tileIndex) => (
                <button
                  key={`${tileIndex}-${shakeTile?.tile === tileIndex ? shakeTile.key : 0}`}
                  type="button"
                  disabled={built.includes(tileIndex)}
                  onClick={() => tapTile(tileIndex)}
                  className={`bg-paper text-ink border-2 border-ink/15 font-extrabold rounded-2xl px-3 py-3 min-h-[48px] break-words btn-chunky disabled:opacity-25 ${
                    shakeTile?.tile === tileIndex ? "anim-shake !bg-bad" : ""
                  }`}
                >
                  {tile}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </GameShell>
  );
}

/* ================= 6. Roue des verbes ================= */

const WHEEL_COLORS = ["#D63A3A", "#9A7200", "#178A4C", "#12809A", "#7C5CBF", "#C2187A", "#B45309", "#4361EE"];

function WheelGame(props: ScreenProps) {
  const { ctx } = props;
  const { L, lang } = ctx;
  const [rounds] = useState(() => genWheel(5, { lang, state: ctx.state }));
  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState<"idle" | "spinning" | "answering" | "feedback">("idle");
  const [rotation, setRotation] = useState(0);
  const [input, setInput] = useState("");
  const [lastOk, setLastOk] = useState<boolean | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [result, setResult] = useState<FinishInfo | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
  }, []);

  const round = rounds[idx];
  const reducedMotion =
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const spin = () => {
    if (phase !== "idle") return;
    setPhase("spinning");
    setRotation((r) => r + 720 + Math.floor(Math.random() * 360));
    timeoutRef.current = setTimeout(
      () => setPhase("answering"),
      reducedMotion ? 60 : 950,
    );
  };

  const check = () => {
    if (phase !== "answering" || !input.trim()) return;
    const ok = checkWheelAnswer(input, round);
    setLastOk(ok);
    if (ok) setCorrectCount((c) => c + 1);
    ctx.onVerbResult(round.verb.id, ok);
    ctx.onSkill("grammaire", ok);
    if (!ok) {
      ctx.onMistake(
        `${round.verb.infinitive} (${tenseLabel(round.tense, lang)}) — je ___`,
        input.trim(),
        round.subjectForm,
        "grammaire",
      );
    }
    setPhase("feedback");
  };

  const next = () => {
    if (idx + 1 >= rounds.length) {
      setResult(ctx.finish("roue", correctCount * 20, correctCount * 5));
      return;
    }
    setIdx(idx + 1);
    setInput("");
    setLastOk(null);
    setPhase("idle");
  };

  const exactAccent =
    lastOk &&
    (input.trim().toLowerCase() === round.form.toLowerCase() ||
      input.trim().toLowerCase() === round.subjectForm.toLowerCase());

  if (result) {
    return (
      <GameShell {...props}>
        <ResultPanel
          ctx={ctx}
          emoji="🎡🎉"
          title={L("La roue salat!", "The wheel is done!", "La roue a fini !")}
          detail={`${correctCount}/5 ${L("verbes s7a7", "verbs correct", "verbes corrects")}`}
          info={result}
          celebrate={correctCount >= 4}
          onReplay={props.onReplay}
          onBack={props.onBack}
        />
      </GameShell>
    );
  }

  return (
    <GameShell {...props}>
      <div className="flex flex-wrap gap-2">
        <StatChip>{idx + 1}/5</StatChip>
        <StatChip>✅ {correctCount}</StatChip>
      </div>
      <div className="bg-paper rounded-3xl shadow-card p-4 space-y-4 text-center">
        <div className="relative mx-auto w-[168px] h-[168px]" aria-hidden>
          <div className="absolute -top-1 left-1/2 -translate-x-1/2 text-2xl z-10">▼</div>
          <div
            className="w-full h-full rounded-full border-4 border-ink/15 flex items-center justify-center"
            style={{
              background: `conic-gradient(${WHEEL_COLORS.map(
                (c, i) => `${c} ${(i * 360) / WHEEL_COLORS.length}deg ${((i + 1) * 360) / WHEEL_COLORS.length}deg`,
              ).join(", ")})`,
              transform: `rotate(${rotation}deg)`,
              transition: reducedMotion ? "none" : "transform 0.95s cubic-bezier(.15,.9,.25,1)",
            }}
          >
            <span className="bg-paper rounded-full w-16 h-16 flex items-center justify-center text-4xl shadow-card">
              🦊
            </span>
          </div>
        </div>

        {phase === "idle" && (
          <ChunkyButton onClick={spin} color={props.meta.color} className="!px-6 !py-4 text-xl">
            🎡 {L("Dawwer la roue!", "Spin the wheel!", "Tourne la roue !")}
          </ChunkyButton>
        )}
        {phase === "spinning" && (
          <p className="font-extrabold text-ink text-lg" role="status">
            🎡 {L("Katdour…", "Spinning…", "Ça tourne…")}
          </p>
        )}
        {(phase === "answering" || phase === "feedback") && (
          <div className="space-y-3">
            <p className="font-extrabold text-ink text-xl break-words" role="status">
              🔤 {round.verb.infinitive}
              <span className="block text-base text-ink/70 font-bold">
                {lang === "darija" ? round.verb.darija : lang === "francais" ? round.verb.francais : round.verb.english}
              </span>
              <span className="inline-block mt-1 bg-bubble rounded-full px-3 py-1 text-base">
                ⏳ {tenseLabel(round.tense, lang)}
              </span>
            </p>
            <p className="font-bold text-ink">
              {L("Kteb m3a « je » :", "Type it with « je »:", "Écris avec « je » :")}
            </p>
            <div className="flex gap-2 justify-center flex-wrap">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") check();
                }}
                disabled={phase === "feedback"}
                placeholder="je …"
                aria-label={L("Lverbe m3a je", "Verb with je", "Le verbe avec je")}
                autoCapitalize="off"
                autoCorrect="off"
                className="min-w-0 flex-1 max-w-[240px] rounded-2xl border-2 border-ink/15 bg-bubble/40 text-ink font-bold px-4 py-3 text-center"
              />
              {phase === "answering" && (
                <ChunkyButton onClick={check} color={props.meta.color} disabled={!input.trim()}>
                  {L("T2akked", "Check", "Vérifier")}
                </ChunkyButton>
              )}
            </div>
            <p className="text-sm font-semibold text-ink/60">
              {L(
                "Les accents ma darouriyinch, walakin t3allemhom!",
                "Accents are optional here, but learn them!",
                "Les accents ne sont pas obligatoires ici, mais apprends-les !",
              )}
            </p>
            {phase === "feedback" && (
              <div className={`rounded-2xl px-4 py-3 font-bold text-ink break-words ${lastOk ? "bg-good" : "bg-bad"}`} role="status">
                {lastOk
                  ? exactAccent
                    ? `🎉 ${L("S7i7, b les accents!", "Correct, accents and all!", "Correct, avec les accents !")}`
                    : `🎉 ${L("S7i7! Chouf les accents", "Correct! Watch the accents", "Correct ! Regarde les accents")} : « ${round.subjectForm} »`
                  : `🦊 ${L("Ljawb s7i7", "Correct answer", "La bonne réponse")} : « ${round.subjectForm} »`}
              </div>
            )}
            {phase === "feedback" && (
              <ChunkyButton onClick={next} color={props.meta.color}>
                {idx + 1 >= rounds.length
                  ? L("Chouf résultat", "See result", "Voir le résultat")
                  : `🎡 ${L("Dawwer tani →", "Spin again →", "Tourner encore →")}`}
              </ChunkyButton>
            )}
          </div>
        )}
      </div>
    </GameShell>
  );
}

/* ================= 7. Bingo des mots ================= */

function BingoGameScreen(props: ScreenProps) {
  const { ctx } = props;
  const { L, lang } = ctx;
  const [game] = useState(() => genBingo({ lang, state: ctx.state }));
  const [promptIdx, setPromptIdx] = useState(0);
  const [marked, setMarked] = useState<Set<number>>(new Set());
  const [mistakes, setMistakes] = useState(0);
  const [phase, setPhase] = useState<"playing" | "line-choice" | "done">("playing");
  const [shakeCell, setShakeCell] = useState<{ cell: number; key: number } | null>(null);
  const [result, setResult] = useState<FinishInfo | null>(null);
  const missedPromptsRef = useRef<Set<string>>(new Set());
  const lineOfferedRef = useRef(false);

  const prompt = game.prompts[promptIdx];
  const lines = bingoLinesComplete(marked);
  const winningCells = new Set<number>();
  for (const lineIndex of lines) {
    BINGO_LINES[lineIndex].forEach((cell) => winningCells.add(cell));
  }

  const finishBingo = (finalMarked: Set<number>, finalMistakes: number) => {
    const hasLine = bingoLinesComplete(finalMarked).length > 0;
    const fullCard = finalMarked.size === 9;
    const score = bingoScore(finalMarked.size, finalMistakes, hasLine, fullCard);
    const xp = fullCard ? 25 : hasLine ? 18 : Math.min(12, finalMarked.size * 2);
    setPhase("done");
    setResult(ctx.finish("bingo", score, xp));
  };

  const tap = (cell: number) => {
    if (phase !== "playing" || marked.has(cell) || !prompt) return;
    const word = game.words[cell];
    if (word.id === prompt.id) {
      const nextMarked = new Set(marked).add(cell);
      setMarked(nextMarked);
      ctx.onWordResult(prompt, true);
      ctx.onSkill("vocabulaire", true);
      if (nextMarked.size === 9) {
        finishBingo(nextMarked, mistakes);
      } else if (bingoLinesComplete(nextMarked).length > 0 && !lineOfferedRef.current) {
        lineOfferedRef.current = true;
        setPhase("line-choice");
      } else {
        setPromptIdx(promptIdx + 1);
      }
    } else {
      const nextMistakes = mistakes + 1;
      setMistakes(nextMistakes);
      setShakeCell({ cell, key: Date.now() });
      if (!missedPromptsRef.current.has(prompt.id)) {
        missedPromptsRef.current.add(prompt.id);
        ctx.onWordResult(prompt, false);
        ctx.onSkill("vocabulaire", false);
        ctx.onMistake(
          gameMeaning(prompt, lang),
          word.fr,
          prompt.fr,
          "vocabulaire",
          prompt.id,
          prompt.categoryId,
        );
      }
      if (nextMistakes >= 3) finishBingo(marked, nextMistakes);
    }
  };

  const promptCategory = prompt ? categoryById.get(prompt.categoryId) : undefined;
  const fullCard = marked.size === 9;
  const hasLine = lines.length > 0;

  return (
    <GameShell {...props}>
      <div className="flex flex-wrap gap-2">
        <StatChip>✅ {marked.size}/9</StatChip>
        <StatChip>❌ {mistakes}/3</StatChip>
        {hasLine && <StatChip>🎉 {L("Ligne!", "Line!", "Ligne !")}</StatChip>}
      </div>

      {phase !== "done" && prompt && (
        <div className="bg-bubble rounded-3xl shadow-card p-4 text-center space-y-1">
          <div className="text-sm font-bold text-ink/60">
            {promptCategory?.emoji} {L("L9a lkelma li kat3ni", "Find the word that means", "Trouve le mot qui veut dire")} :
          </div>
          <div className="text-xl font-extrabold text-ink break-words" role="status">
            « {gameMeaning(prompt, lang)} »
          </div>
        </div>
      )}

      <div className="grid grid-cols-3 gap-2">
        {game.words.map((word, cell) => {
          const isMarked = marked.has(cell);
          const inLine = winningCells.has(cell);
          return (
            <button
              key={`${word.id}-${shakeCell?.cell === cell ? shakeCell.key : 0}`}
              type="button"
              disabled={isMarked || phase !== "playing"}
              onClick={() => tap(cell)}
              aria-pressed={isMarked}
              className={`min-h-[84px] rounded-2xl shadow-card p-2 font-extrabold break-words btn-chunky ${
                isMarked
                  ? inLine
                    ? "bg-good text-ink ring-4 ring-leaf"
                    : "bg-good text-ink"
                  : "bg-paper text-ink border-2 border-ink/10"
              } ${shakeCell?.cell === cell ? "anim-shake !bg-bad" : ""}`}
            >
              {word.fr}
              {isMarked && <span className="block text-lg">✓</span>}
            </button>
          );
        })}
      </div>

      {phase === "line-choice" && (
        <div className="bg-paper rounded-3xl shadow-card p-4 text-center space-y-3 anim-pop" role="status">
          <div className="text-4xl" aria-hidden>🎉🃏</div>
          <p className="font-extrabold text-ink">
            {L(
              "Bingo! Kamelti ligne! Trba7 daba, wla kammel bach t3ammer lcarte kamla (bonus kbir)?",
              "Bingo! You completed a line! Win now, or keep going for the full card (big bonus)?",
              "Bingo ! Tu as fait une ligne ! Gagner maintenant, ou continuer pour la carte complète (gros bonus) ?",
            )}
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <ChunkyButton onClick={() => finishBingo(marked, mistakes)} color="#178A4C">
              🏆 {L("Rba7 daba", "Win now", "Gagner maintenant")}
            </ChunkyButton>
            <GhostButton
              onClick={() => {
                setPhase("playing");
                setPromptIdx(promptIdx + 1);
              }}
            >
              {L("Kammel l full card →", "Go for full card →", "Continuer →")}
            </GhostButton>
          </div>
        </div>
      )}

      {result && (
        <ResultPanel
          ctx={ctx}
          emoji={fullCard ? "🃏👑" : hasLine ? "🃏🎉" : "🃏💪"}
          title={
            fullCard
              ? L("Carte kamla! Bingo royal!", "Full card! Royal bingo!", "Carte complète ! Bingo royal !")
              : hasLine
                ? L("Bingo! Rba7ti!", "Bingo! You win!", "Bingo ! Tu gagnes !")
                : L("3 ghalat… salat lpartie", "3 mistakes… game over", "3 erreurs… partie finie")
          }
          detail={`${marked.size}/9 ${L("kalemat", "words", "mots")} · ❌ ${mistakes}`}
          info={result}
          celebrate={hasLine}
          onReplay={props.onReplay}
          onBack={props.onBack}
        />
      )}
    </GameShell>
  );
}

/* ================= 8. Boss Battle ================= */

function BossGame(props: ScreenProps) {
  const { ctx } = props;
  const { L, lang } = ctx;
  const [questions] = useState(() => genBoss({ lang, state: ctx.state }));
  const [idx, setIdx] = useState(0);
  const [hearts, setHearts] = useState(BOSS_HEARTS);
  const bossMaxHp = bossParams(currentLevel(ctx.state)).hp;
  const [bossHp, setBossHp] = useState(bossMaxHp);
  const [streak, setStreak] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [crit, setCrit] = useState(false);
  const [misses, setMisses] = useState<{ prompt: string; your: string; correct: string; explanation: string }[]>([]);
  const [result, setResult] = useState<FinishInfo | null>(null);
  const finishedRef = useRef(false);

  const question = questions[idx];
  const answered = selected !== null;
  const lastOk = answered && selected === question.answer;

  const taunt =
    bossHp <= 3
      ? L("Khaoula: « Ayy! 9rib tsalini… » 🦊💦", "Khaoula: “Ouch! Almost there…” 🦊💦", "Khaoula : « Aïe ! Tu es presque là… » 🦊💦")
      : hearts === 1
        ? L("Khaoula: « Ba9i lik 9elb wa7ed! » 🦊😏", "Khaoula: “One heart left!” 🦊😏", "Khaoula : « Plus qu'un cœur ! » 🦊😏")
        : L("Khaoula: « Yallah, werrini chno t3allemti! » 🦊👑", "Khaoula: “Show me what you learned!” 🦊👑", "Khaoula : « Montre-moi ce que tu as appris ! » 🦊👑");

  const choose = (option: string) => {
    if (answered || result) return;
    const ok = option === question.answer;
    setSelected(option);
    if (question.word) ctx.onWordResult(question.word, ok);
    if (question.verbId) ctx.onVerbResult(question.verbId, ok);
    if (question.adjectiveId) ctx.onAdjectiveResult(question.adjectiveId, ok);
    ctx.onSkill(question.skill, ok);
    if (ok) {
      const newStreak = streak + 1;
      setStreak(newStreak);
      setCorrectCount((c) => c + 1);
      const isCrit = newStreak % 3 === 0;
      setCrit(isCrit);
      setBossHp((hp) => Math.max(0, hp - (isCrit ? 2 : 1)));
    } else {
      setStreak(0);
      setCrit(false);
      setHearts((h) => Math.max(0, h - 1));
      setMisses((m) => [
        ...m,
        { prompt: question.prompt, your: option, correct: question.answer, explanation: question.explanation },
      ]);
      ctx.onMistake(
        question.prompt,
        option,
        question.answer,
        question.skill,
        question.word?.id,
        question.word?.categoryId,
      );
    }
  };

  const next = () => {
    const won = bossHp <= 0;
    const lost = hearts <= 0 || idx + 1 >= questions.length;
    if ((won || lost) && !finishedRef.current) {
      finishedRef.current = true;
      const score = correctCount * 10 + hearts * 15 + (won ? 50 : 0);
      const xp = won ? 25 : Math.min(15, correctCount * 2);
      setResult(ctx.finish("boss", score, xp, { bossWin: won }));
      return;
    }
    setIdx(idx + 1);
    setSelected(null);
    setCrit(false);
  };

  const won = bossHp <= 0;

  return (
    <GameShell {...props}>
      <div className="bg-paper rounded-3xl shadow-card p-4 space-y-3">
        <div className="flex items-center gap-3">
          <div className={`text-6xl ${won ? "opacity-50 grayscale" : "anim-float"}`} aria-hidden>
            🦊👑
          </div>
          <div className="flex-1 min-w-0 space-y-2">
            <div className="font-extrabold text-ink">
              Khaoula · HP {bossHp}/{bossMaxHp} · {currentLevel(ctx.state)}
            </div>
            <div role="progressbar" aria-valuenow={bossHp} aria-valuemin={0} aria-valuemax={bossMaxHp} aria-label="Boss HP">
              <ProgressBar value={bossHp / bossMaxHp} color="#D90429" height={14} />
            </div>
            <div className="font-bold text-ink" aria-label={`${hearts} ${L("9loub", "hearts", "cœurs")}`}>
              {"❤️".repeat(hearts)}
              {"🖤".repeat(BOSS_HEARTS - hearts)}
              <span className="ml-2 text-ink/70">
                {Math.min(idx + 1, questions.length)}/{questions.length} · 🔥 {streak}
              </span>
            </div>
          </div>
        </div>
        <p className="bg-bubble rounded-2xl rounded-bl-md px-4 py-2 font-bold text-ink break-words">
          {taunt}
        </p>
        <p className="text-sm font-semibold text-ink/60">
          {L(
            "Jawb s7i7 = -1 HP. Streak dyal 3 = coup critique -2 HP! 💥",
            "Correct answer = -1 HP. A 3-streak = critical hit -2 HP! 💥",
            "Bonne réponse = -1 HP. Une série de 3 = coup critique -2 HP ! 💥",
          )}
        </p>
      </div>

      {!result && (
        <div className="bg-paper rounded-3xl shadow-card p-4 space-y-3">
          <p className="text-lg sm:text-xl font-extrabold text-ink break-words">{question.prompt}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {question.options.map((option) => {
              const isAnswer = option === question.answer;
              const isSelected = option === selected;
              return (
                <button
                  key={option}
                  type="button"
                  disabled={answered}
                  onClick={() => choose(option)}
                  aria-pressed={isSelected}
                  className={`min-h-[52px] rounded-2xl px-4 py-3 font-extrabold text-left break-words btn-chunky ${
                    answered && isAnswer
                      ? "bg-good text-ink ring-2 ring-leaf"
                      : answered && isSelected
                        ? "bg-bad text-bad"
                        : "bg-bubble/60 text-ink border-2 border-ink/10"
                  }`}
                >
                  {option}
                  {answered && isAnswer && " ✓"}
                  {answered && isSelected && !isAnswer && " ✗"}
                </button>
              );
            })}
          </div>
          {answered && (
            <div className={`rounded-2xl px-4 py-3 font-bold text-ink break-words ${lastOk ? "bg-good" : "bg-bad"}`} role="status">
              {lastOk
                ? crit
                  ? `💥 ${L("Coup critique! -2 HP!", "Critical hit! -2 HP!", "Coup critique ! -2 HP !")}`
                  : `🎉 ${L("S7i7! -1 HP l Khaoula", "Correct! -1 HP to Khaoula", "Correct ! -1 HP pour Khaoula")}`
                : `🦊 ${L("Ghalat! -1 ❤️", "Wrong! -1 ❤️", "Faux ! -1 ❤️")}`}
              <span className="block font-semibold text-ink/80">{question.explanation}</span>
            </div>
          )}
          {answered && (
            <ChunkyButton onClick={next} color={props.meta.color} className="w-full">
              {bossHp <= 0 || hearts <= 0 || idx + 1 >= questions.length
                ? L("Chouf résultat", "See result", "Voir le résultat")
                : L("Kammel →", "Next →", "Suivant →")}
            </ChunkyButton>
          )}
        </div>
      )}

      {result && (
        <>
          <ResultPanel
            ctx={ctx}
            emoji={won ? "👑🦊🏆" : "🦊💪"}
            title={
              won
                ? L("Rba7ti Khaoula! Nta l Boss daba! 👑", "You beat Khaoula! You're the Boss now! 👑", "Tu as battu Khaoula ! Tu es le Boss ! 👑")
                : hearts <= 0
                  ? L("Khaoula rba7at had lmera…", "Khaoula wins this time…", "Khaoula gagne cette fois…")
                  : L("Khaoula ba9a wa9fa b HP 9lil…", "Khaoula survives with a little HP…", "Khaoula survit avec peu de HP…")
            }
            detail={`${correctCount}/${questions.length} ${L("s7a7", "correct", "corrects")} · ❤️ ${hearts} · Khaoula HP ${bossHp}`}
            info={result}
            celebrate={won}
            onReplay={props.onReplay}
            onBack={props.onBack}
          />
          {misses.length > 0 && (
            <div className="bg-paper rounded-3xl shadow-card p-4 space-y-2">
              <h3 className="font-extrabold text-ink">
                📝 {L("Raje3 lghalat 9bel ma t3awed", "Review your mistakes before retrying", "Revois tes erreurs avant de réessayer")}
              </h3>
              {misses.map((miss, i) => (
                <div key={i} className="bg-bad rounded-2xl px-3 py-2 font-semibold text-ink break-words">
                  {miss.prompt}
                  <span className="block">✗ {miss.your} → ✓ {miss.correct}</span>
                  <span className="block text-ink/75">{miss.explanation}</span>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </GameShell>
  );
}
