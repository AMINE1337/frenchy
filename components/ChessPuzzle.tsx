"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { HelpLang } from "../lib/types";
import { pick } from "../lib/i18n";
import type { AnimeReward, AnimeSessionResult } from "../lib/anime-city";
import {
  CHESS_PUZZLES, PIECE_FR, PIECE_GLYPH, THEME_FR, applyMove, dailyChessPuzzle,
  gameStatus, inCheck, kingSquare, legalMoves, moveFromUci, moveUci, notationFr,
  parseFen, ratingDelta, sqName,
  type ChessPuzzle as Puzzle, type ChessState, type Move, type PieceType,
} from "../lib/chess";

interface ChessProfile { rating: number; streak: number; solved: string[]; dailyDone: string[] }
const emptyProfile: ChessProfile = { rating: 1000, streak: 0, solved: [], dailyDone: [] };

function loadProfile(): ChessProfile {
  try {
    const raw = window.localStorage.getItem("frenchy-chess-v1");
    if (!raw) return emptyProfile;
    const p = JSON.parse(raw) as Partial<ChessProfile>;
    return {
      rating: typeof p.rating === "number" ? p.rating : 1000,
      streak: typeof p.streak === "number" ? p.streak : 0,
      solved: Array.isArray(p.solved) ? p.solved.filter((x): x is string => typeof x === "string") : [],
      dailyDone: Array.isArray(p.dailyDone) ? p.dailyDone.filter((x): x is string => typeof x === "string") : [],
    };
  } catch { return emptyProfile; }
}

function beep(kind: "move" | "capture" | "check" | "mate" | "wrong" | "power", muted: boolean) {
  if (muted || typeof window === "undefined") return;
  try {
    const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    const notes: Record<typeof kind, number[]> = {
      move: [220], capture: [160, 90], check: [660, 880], mate: [523, 659, 784, 1046], wrong: [140, 110], power: [784, 1046],
    };
    notes[kind].forEach((freq, i) => {
      const osc = ctx.createOscillator(); const gain = ctx.createGain();
      osc.type = kind === "capture" || kind === "wrong" ? "square" : "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.12, ctx.currentTime + i * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.09 + 0.16);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.09); osc.stop(ctx.currentTime + i * 0.09 + 0.18);
    });
  } catch { /* sound is decoration */ }
}

export function ChessPuzzleGame({ lang, today, onExit, onNext, onClaim }: {
  lang: HelpLang;
  today: string;
  onExit: () => void;
  onNext: () => void;
  onClaim: (result: AnimeSessionResult) => AnimeReward;
}) {
  const daily = useMemo(() => dailyChessPuzzle(today), [today]);
  const [profile, setProfile] = useState<ChessProfile>(emptyProfile);
  const [puzzle, setPuzzle] = useState<Puzzle>(daily);
  const [state, setState] = useState<ChessState>(() => parseFen(daily.fen));
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [history, setHistory] = useState<{ state: ChessState; step: number; notation: string }[]>([]);
  const [movesPlayed, setMovesPlayed] = useState<string[]>([]);
  const [attempts, setAttempts] = useState(0);
  const [solved, setSolved] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [refutation, setRefutation] = useState<string | null>(null);
  const [hintLevel, setHintLevel] = useState(0);
  const [powerOpen, setPowerOpen] = useState(false);
  const [powerEarned, setPowerEarned] = useState(false);
  const [powerWrong, setPowerWrong] = useState(false);
  const [promoChoice, setPromoChoice] = useState<Move[] | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [muted, setMuted] = useState(false);
  const [timerOn, setTimerOn] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [reward, setReward] = useState<AnimeReward | null>(null);
  const [ratingChange, setRatingChange] = useState(0);
  const dragFrom = useRef<number | null>(null);
  const claimedRef = useRef<string | null>(null);

  useEffect(() => { setProfile(loadProfile()); }, []);
  useEffect(() => {
    if (!timerOn || solved) return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [timerOn, solved]);

  const saveProfile = useCallback((next: ChessProfile) => {
    setProfile(next);
    try { window.localStorage.setItem("frenchy-chess-v1", JSON.stringify(next)); } catch { /* local only */ }
  }, []);

  const start = useCallback((p: Puzzle) => {
    setPuzzle(p);
    setState(parseFen(p.fen));
    setStep(0); setSelected(null); setHistory([]); setMovesPlayed([]);
    setAttempts(0); setSolved(false); setMessage(null); setRefutation(null);
    setHintLevel(0); setPowerOpen(false); setPowerEarned(false); setPowerWrong(false);
    setPromoChoice(null); setSeconds(0); setReward(null); setRatingChange(0);
    claimedRef.current = null;
  }, []);

  const legal = useMemo(() => (solved ? [] : legalMoves(state)), [state, solved]);
  const legalFromSelected = selected === null ? [] : legal.filter((m) => m.from === selected);
  const status = gameStatus(state);
  const checkSq = inCheck(state) ? kingSquare(state.board, state.turn) : -1;
  const hintMove = useMemo(() => {
    const uci = puzzle.solution[step];
    return uci ? moveFromUci(state, uci) : null;
  }, [puzzle, state, step]);

  const finish = useCallback((finalAttempts: number) => {
    setSolved(true);
    beep("mate", muted);
    const firstTry = finalAttempts === 0;
    const delta = ratingDelta(profile.rating, puzzle.rating, true, firstTry);
    setRatingChange(delta);
    const nextProfile: ChessProfile = {
      rating: Math.max(400, profile.rating + delta),
      streak: firstTry ? profile.streak + 1 : 0,
      solved: [...new Set([...profile.solved, puzzle.id])],
      dailyDone: puzzle.id === daily.id ? [...new Set([...profile.dailyDone, today])] : profile.dailyDone,
    };
    saveProfile(nextProfile);
    const sessionId = `chess:${puzzle.id}:${today}`;
    if (claimedRef.current !== sessionId) {
      claimedRef.current = sessionId;
      const r = onClaim({
        districtId: "echecs",
        sessionId,
        correctIds: [`chess:${puzzle.id}`],
        wrongIds: finalAttempts > 0 ? [`chess:${puzzle.id}:retry`] : [],
        correct: 1,
        total: firstTry ? 1 : 2,
        bestCombo: nextProfile.streak,
        day: today,
      });
      setReward(r);
    }
  }, [daily.id, muted, onClaim, profile, puzzle, saveProfile, today]);

  const playMove = useCallback((move: Move) => {
    if (solved || refutation) return;
    const expected = puzzle.solution[step];
    const notation = notationFr(state, move);
    if (moveUci(move) !== expected) {
      const nextAttempts = attempts + 1;
      setAttempts(nextAttempts);
      setSelected(null);
      beep("wrong", muted);
      if (puzzle.refutation && moveUci(move) === puzzle.refutation.wrongUci && step === 0) {
        const afterWrong = applyMove(state, move);
        const reply = moveFromUci(afterWrong, puzzle.refutation.replyUci);
        if (reply) {
          setHistory((h) => [...h, { state, step, notation }]);
          setState(applyMove(afterWrong, reply));
          setMovesPlayed((m) => [...m, notation, notationFr(afterWrong, reply)]);
          setRefutation(pick(lang, puzzle.refutation.noteDarija, puzzle.refutation.noteEn,
            "L'adversaire réfute ce coup. Réessaie !"));
          return;
        }
      }
      setMessage(pick(lang, "ماشي هادا هو الحل، عاود فكر", "Not the solution — think again.", "Ce n'est pas la solution. Réfléchis encore !"));
      return;
    }
    // correct player move
    const afterPlayer = applyMove(state, move);
    const newHistory = [...history, { state, step, notation }];
    const played = [...movesPlayed, notation];
    setMessage(null);
    beep(move.captured ? "capture" : gameStatus(afterPlayer) === "check" ? "check" : "move", muted);
    const nextStep = step + 1;
    if (nextStep >= puzzle.solution.length) {
      setHistory(newHistory); setMovesPlayed(played); setState(afterPlayer); setStep(nextStep); setSelected(null);
      finish(attempts);
      return;
    }
    // opponent reply from the solution line
    const replyUci = puzzle.solution[nextStep];
    const reply = moveFromUci(afterPlayer, replyUci);
    if (!reply) { // should not happen with verified puzzles
      setHistory(newHistory); setMovesPlayed(played); setState(afterPlayer); setStep(nextStep); setSelected(null);
      finish(attempts);
      return;
    }
    const afterReply = applyMove(afterPlayer, reply);
    window.setTimeout(() => beep(reply.captured ? "capture" : "move", muted), 260);
    setHistory(newHistory);
    setMovesPlayed([...played, notationFr(afterPlayer, reply)]);
    setState(afterReply);
    setStep(nextStep + 1);
    setSelected(null);
    setHintLevel(0);
  }, [attempts, finish, history, lang, movesPlayed, muted, puzzle, refutation, solved, state, step]);

  const tapSquare = (sq: number) => {
    if (solved || refutation || promoChoice) return;
    if (selected !== null) {
      const options = legalFromSelected.filter((m) => m.to === sq);
      if (options.length > 1) { setPromoChoice(options); return; }
      if (options.length === 1) { playMove(options[0]); return; }
    }
    const piece = state.board[sq];
    if (piece && piece.color === state.turn && legal.some((m) => m.from === sq)) setSelected(sq);
    else setSelected(null);
  };

  const undo = () => {
    const prev = history[history.length - 1];
    if (!prev) return;
    setState(prev.state); setStep(prev.step);
    setHistory(history.slice(0, -1));
    setMovesPlayed((m) => m.slice(0, Math.max(0, m.length - (refutation ? 2 : 2))));
    setRefutation(null); setSolved(false); setSelected(null); setMessage(null);
  };

  const useHint = () => {
    if (!powerEarned) { setPowerOpen(true); return; }
    setHintLevel((h) => Math.min(2, h + 1));
  };

  const answerPower = (choice: string) => {
    if (choice === puzzle.power.correct) {
      setPowerEarned(true); setPowerOpen(false); setPowerWrong(false);
      setHintLevel(1);
      beep("power", muted);
      setMessage(pick(lang, "ربحتي قوة التلميح", "Hint power earned!", "Pouvoir d'indice gagné !"));
    } else {
      setPowerWrong(true);
      beep("wrong", muted);
    }
  };

  const squares = Array.from({ length: 64 }, (_, i) => i);
  const ordered = flipped ? [...squares].reverse() : squares;
  const nextPuzzle = CHESS_PUZZLES[(CHESS_PUZZLES.findIndex((p) => p.id === puzzle.id) + 1) % CHESS_PUZZLES.length];

  return (
    <div className="chess-game" aria-label="Échecs — Puzzles en français">
      <div className="chess-head">
        <button type="button" className="anime-icon-btn" onClick={onExit} aria-label={pick(lang, "رجع للمدينة", "Back to city", "Retour à la ville")}>←</button>
        <div className="min-w-0 flex-1">
          <b className="chess-title">♞ Club d&apos;Échecs</b>
          <div className="chess-sub">
            {puzzle.id === daily.id ? "Puzzle du jour · " : ""}{THEME_FR[puzzle.theme]} · {puzzle.rating}
          </div>
        </div>
        <span className="anime-badge" title="Rating">Elo {profile.rating}{ratingChange !== 0 && solved ? ` (${ratingChange > 0 ? "+" : ""}${ratingChange})` : ""}</span>
        <span className="anime-badge" title="Streak">🔥{profile.streak}</span>
        <button type="button" className="anime-icon-btn" onClick={() => setMuted((m) => !m)} aria-label="Son">{muted ? "🔇" : "🔊"}</button>
      </div>

      <div className="chess-puzzle-row" role="tablist" aria-label="Puzzles">
        <button type="button" className={`anime-chip ${puzzle.id === daily.id ? "anime-chip-on" : ""}`} onClick={() => start(daily)}>
          ★ {pick(lang, "ديال اليوم", "Daily", "Du jour")}
        </button>
        {CHESS_PUZZLES.map((p, i) => (
          <button key={p.id} type="button" onClick={() => start(p)}
            className={`anime-chip ${p.id === puzzle.id ? "anime-chip-on" : ""}`}
            aria-label={`${THEME_FR[p.theme]} ${p.rating}`}>
            {profile.solved.includes(p.id) ? "✓ " : ""}{i + 1} · {p.rating}
          </button>
        ))}
      </div>

      <p className="chess-instruction" dir="ltr">{puzzle.instructionFr}</p>
      <p className="chess-pieces" dir="ltr">Roi ♔ · Dame ♕ · Tour ♖ · Fou ♗ · Cavalier ♘ · Pion ♙</p>

      <div className="chess-board-wrap">
        <div className="chess-board" role="grid" aria-label="Échiquier">
          {ordered.map((sq) => {
            const piece = state.board[sq];
            const isLight = (Math.floor(sq / 8) + (sq % 8)) % 2 === 0;
            const isLegalTarget = legalFromSelected.some((m) => m.to === sq);
            const isCaptureTarget = isLegalTarget && (!!piece || legalFromSelected.some((m) => m.to === sq && m.enPassant));
            const hintFrom = hintLevel >= 1 && hintMove?.from === sq;
            const hintTo = hintLevel >= 2 && hintMove?.to === sq;
            return (
              <button
                key={sq} type="button" role="gridcell" data-sq={sq}
                aria-label={`${sqName(sq)}${piece ? ` ${PIECE_FR[piece.type]} ${piece.color === "w" ? "blanc" : "noir"}` : ""}`}
                className={`chess-sq ${isLight ? "chess-light" : "chess-dark"} ${selected === sq ? "chess-selected" : ""} ${checkSq === sq ? "chess-check" : ""} ${hintFrom || hintTo ? "chess-hint" : ""}`}
                onClick={() => tapSquare(sq)}
                onPointerDown={() => { dragFrom.current = sq; if (piece && piece.color === state.turn) setSelected(sq); }}
                onPointerUp={(e) => {
                  const el = document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-sq]") as HTMLElement | null;
                  const target = el ? Number(el.dataset.sq) : sq;
                  if (dragFrom.current !== null && target !== dragFrom.current) tapSquare(target);
                  dragFrom.current = null;
                }}
              >
                {(sq % 8 === (flipped ? 7 : 0)) && <span className="chess-coord chess-coord-rank">{8 - Math.floor(sq / 8)}</span>}
                {(Math.floor(sq / 8) === (flipped ? 0 : 7)) && <span className="chess-coord chess-coord-file">{"abcdefgh"[sq % 8]}</span>}
                {isLegalTarget && !isCaptureTarget && <span className="chess-dot" aria-hidden />}
                {isCaptureTarget && <span className="chess-ring" aria-hidden />}
                {piece && (
                  <span className={`chess-piece chess-piece-${piece.color}`} aria-hidden>
                    {PIECE_GLYPH[piece.color][piece.type]}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        {promoChoice && (
          <div className="chess-promo" role="dialog" aria-label="Promotion">
            <b dir="ltr">Promotion !</b>
            <div className="flex gap-2">
              {promoChoice.map((m) => (
                <button key={m.promotion} type="button" className="chess-promo-btn"
                  aria-label={PIECE_FR[m.promotion as PieceType]}
                  onClick={() => { setPromoChoice(null); playMove(m); }}>
                  {PIECE_GLYPH[state.turn][m.promotion as PieceType]}
                  <small>{PIECE_FR[m.promotion as PieceType]}</small>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="chess-status" aria-live="polite">
        {solved ? (
          <b dir="ltr">{status === "checkmate" ? "Échec et mat ! 🎉" : "Puzzle résolu ! 🎉"}</b>
        ) : refutation ? (
          <span>{refutation}</span>
        ) : message ? (
          <span>{message}</span>
        ) : (
          <span dir="ltr">{state.turn === "w" ? "Les Blancs jouent" : "Les Noirs jouent"}{status === "check" ? " — échec !" : ""}</span>
        )}
        {movesPlayed.length > 0 && <span className="chess-moves" dir="ltr">{movesPlayed.join(" ")}</span>}
      </div>

      {powerOpen && !powerEarned && (
        <div className="chess-power" role="dialog" aria-label="Phrase pouvoir">
          <b dir="ltr">⚡ Phrase pouvoir</b>
          <p dir="ltr" className="chess-power-prompt">{puzzle.power.promptFr}</p>
          <div className="chess-power-choices">
            {puzzle.power.choices.map((c) => (
              <button key={c} type="button" className="anime-chip" dir="ltr" onClick={() => answerPower(c)}>{c}</button>
            ))}
          </div>
          {powerWrong && <p className="chess-power-wrong">{pick(lang, "لا، عاود جرب", "No — try again.", "Non, réessaie !")}</p>}
          <p className="chess-power-meaning">{puzzle.power.meaningDarija} <small>{puzzle.power.meaningEn}</small></p>
        </div>
      )}

      {solved && (
        <div className="chess-explain">
          <p>{lang === "english" ? puzzle.explainEn : puzzle.explainDarija}
            {lang !== "english" && <small> {puzzle.explainEn}</small>}</p>
          <p dir="ltr" className="chess-example">🇫🇷 {puzzle.exampleFr}</p>
          {reward && !reward.alreadyClaimed && (
            <p className="chess-reward">+{reward.xp} XP · +{reward.coins} 🪙{reward.keys ? " · +1 🔑" : ""} · {"★".repeat(reward.stars)}</p>
          )}
        </div>
      )}

      <div className="chess-controls">
        <button type="button" className="anime-chip" onClick={useHint} disabled={solved}>
          💡 {powerEarned ? pick(lang, "تلميح", "Hint", "Indice") : pick(lang, "قوة التلميح", "Hint power", "Phrase pouvoir")}
        </button>
        <button type="button" className="anime-chip" onClick={undo} disabled={history.length === 0}>
          ↩ {pick(lang, "رجع", "Undo", "Annuler")}
        </button>
        <button type="button" className="anime-chip" onClick={() => start(puzzle)}>
          ⟳ {pick(lang, "عاود", "Reset", "Recommencer")}
        </button>
        <button type="button" className="anime-chip" onClick={() => setFlipped((f) => !f)}>
          ⇅ {pick(lang, "قلب", "Flip", "Retourner")}
        </button>
        <button type="button" className={`anime-chip ${timerOn ? "anime-chip-on" : ""}`} onClick={() => setTimerOn((t) => !t)}>
          ⏱ {timerOn ? `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}` : pick(lang, "الوقت", "Timer", "Chrono")}
        </button>
        {solved ? (
          <button type="button" className="anime-primary chess-next" onClick={() => start(nextPuzzle)}>
            ▶ {pick(lang, "اللغز الجاي", "Next puzzle", "Puzzle suivant")}
          </button>
        ) : (
          <button type="button" className="anime-chip" onClick={onNext}>
            {pick(lang, "لعبة أخرى", "Other game", "Autre jeu")} →
          </button>
        )}
      </div>
    </div>
  );
}
