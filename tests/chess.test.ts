import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  CHESS_PUZZLES, PIECE_FR, applyMove, dailyChessPuzzle, gameStatus, inCheck,
  legalMoves, matingMoves, moveFromUci, moveUci, notationFr, parseFen,
  ratingDelta, toFen,
} from "../lib/chess";
import { ANIME_DISTRICTS, dailyEpisode } from "../lib/anime-city";

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

describe("chess engine legality", () => {
  it("start position has 20 legal moves and FEN round-trips", () => {
    const s = parseFen("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1");
    expect(legalMoves(s)).toHaveLength(20);
    expect(toFen(s)).toBe("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1");
  });

  it("pinned piece cannot expose the king; check must be answered", () => {
    // Knight e2 is pinned by rook e8 against king e1
    const s = parseFen("4r3/8/8/8/8/8/4N3/4K2k w - - 0 1");
    const knightMoves = legalMoves(s).filter((m) => m.piece === "n");
    expect(knightMoves).toHaveLength(0);
    const check = parseFen("4r3/8/8/8/8/8/8/4K2k w - - 0 1");
    expect(inCheck(check)).toBe(true);
    expect(gameStatus(check)).toBe("check");
    expect(legalMoves(check).every((m) => m.piece === "k")).toBe(true);
  });

  it("castling both sides, not through check, rights update", () => {
    const s = parseFen("r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1");
    const castles = legalMoves(s).filter((m) => m.castle).map(moveUci).sort();
    expect(castles).toEqual(["e1c1", "e1g1"]);
    const after = applyMove(s, moveFromUci(s, "e1g1")!);
    expect(toFen(after)).toContain("R4RK1");
    expect(after.castling).toBe("kq");
    // f1 attacked by rook f8: kingside castle illegal, queenside still ok
    const attacked = parseFen("5r2/8/8/8/8/8/8/R3K2R w KQ - 0 1");
    expect(legalMoves(attacked).filter((m) => m.castle).map(moveUci)).toEqual(["e1c1"]);
  });

  it("en passant capture and promotion choices", () => {
    const s = parseFen("8/8/8/3Pp3/8/8/8/4K2k w - e6 0 1");
    const ep = moveFromUci(s, "d5e6");
    expect(ep?.enPassant).toBe(true);
    expect(toFen(applyMove(s, ep!))).toContain("4P3");
    const promo = parseFen("8/1P6/8/8/8/8/8/4K2k w - - 0 1");
    const promos = legalMoves(promo).filter((m) => m.promotion).map(moveUci).sort();
    expect(promos).toEqual(["b7b8b", "b7b8n", "b7b8q", "b7b8r"]);
  });

  it("checkmate and stalemate detection", () => {
    expect(gameStatus(parseFen("6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1"))).toBe("playing");
    const mate = applyMove(parseFen("6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1"),
      moveFromUci(parseFen("6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1"), "a1a8")!);
    expect(gameStatus(mate)).toBe("checkmate");
    // classic stalemate: black king h8, white Qf7 Kg6
    expect(gameStatus(parseFen("7k/5Q2/6K1/8/8/8/8/8 b - - 0 1"))).toBe("stalemate");
  });

  it("French notation and piece names", () => {
    expect(PIECE_FR).toEqual({ k: "Roi", q: "Dame", r: "Tour", b: "Fou", n: "Cavalier", p: "Pion" });
    const s = parseFen("6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1");
    expect(notationFr(s, moveFromUci(s, "a1a8")!)).toBe("Ta8#");
    const castle = parseFen("r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1");
    expect(notationFr(castle, moveFromUci(castle, "e1g1")!)).toBe("O-O");
    const promo = parseFen("k7/1P6/8/8/8/2K5/8/1R6 w - - 0 1");
    expect(notationFr(promo, moveFromUci(promo, "b7b8q")!)).toBe("b8=D#");
  });
});

describe("chess puzzles verified", () => {
  it("every solution line is legal and mate puzzles end in checkmate", () => {
    expect(CHESS_PUZZLES.length).toBeGreaterThanOrEqual(12);
    const themes = new Set(CHESS_PUZZLES.map((p) => p.theme));
    for (const t of ["mat-1", "mat-2", "fourchette", "clouage", "enfilade", "couloir", "decouverte", "promotion"]) {
      expect(themes.has(t as never), t).toBe(true);
    }
    for (const p of CHESS_PUZZLES) {
      let s = parseFen(p.fen);
      expect(s.turn, p.id).toBe("w");
      expect(inCheck(s), `${p.id} start not in check`).toBe(false);
      for (const uci of p.solution) {
        const m = moveFromUci(s, uci);
        expect(m, `${p.id} ${uci}`).not.toBeNull();
        s = applyMove(s, m!);
      }
      if (p.theme === "mat-1" || p.theme === "mat-2" || p.theme === "couloir"
        || p.theme === "promotion" || p.theme === "decouverte") {
        expect(gameStatus(s), p.id).toBe("checkmate");
      }
    }
  });

  it("mate-in-1 keys are the unique mating move", () => {
    for (const p of CHESS_PUZZLES.filter((x) => x.solution.length === 1)) {
      const mates = matingMoves(parseFen(p.fen)).map(moveUci);
      expect(mates, p.id).toEqual([p.solution[0]]);
    }
  });

  it("tactics win material along the solution", () => {
    const value = (fen: string) => {
      const s = parseFen(fen);
      const v: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
      return s.board.reduce((sum, piece) => sum + (piece ? (piece.color === "w" ? v[piece.type] : -v[piece.type]) : 0), 0);
    };
    for (const p of CHESS_PUZZLES.filter((x) => ["fourchette", "enfilade", "clouage"].includes(x.theme))) {
      let s = parseFen(p.fen);
      for (const uci of p.solution) s = applyMove(s, moveFromUci(s, uci)!);
      expect(value(toFen(s)), p.id).toBeGreaterThan(value(p.fen));
    }
  });

  it("refutation line is legal", () => {
    for (const p of CHESS_PUZZLES.filter((x) => x.refutation)) {
      const s = parseFen(p.fen);
      const wrong = moveFromUci(s, p.refutation!.wrongUci);
      expect(wrong, p.id).not.toBeNull();
      const reply = moveFromUci(applyMove(s, wrong!), p.refutation!.replyUci);
      expect(reply, p.id).not.toBeNull();
    }
  });

  it("French integration: instructions, power phrase, explanations", () => {
    for (const p of CHESS_PUZZLES) {
      expect(p.instructionFr).toContain("Les Blancs jouent");
      expect(p.power.choices).toContain(p.power.correct);
      expect(new Set(p.power.choices).size).toBe(p.power.choices.length);
      expect(p.power.promptFr).toContain("___");
      expect(p.power.exampleFr).not.toContain("___");
      expect(p.exampleFr.length).toBeGreaterThan(8);
      expect(p.explainDarija).toMatch(/[\u0600-\u06FF]/);
      expect(p.explainDarija).not.toMatch(/[A-Za-z]/);
      expect(p.power.meaningDarija).toMatch(/[\u0600-\u06FF]/);
    }
    expect(CHESS_PUZZLES.some((p) => p.instructionFr.includes("Échec et mat en 1 coup"))).toBe(true);
    expect(CHESS_PUZZLES.some((p) => p.instructionFr.includes("Échec et mat en 2 coups"))).toBe(true);
  });

  it("daily puzzle deterministic; rating moves sensibly", () => {
    expect(dailyChessPuzzle("2026-12-31").id).toBe(dailyChessPuzzle("2026-12-31").id);
    expect(ratingDelta(1000, 1600, true, true)).toBeGreaterThan(ratingDelta(1000, 900, true, true));
    expect(ratingDelta(1000, 900, false, false)).toBeLessThan(0);
  });
});

describe("chess in Anime City", () => {
  it("prominent first full-game tile, route, daily episode", () => {
    expect(ANIME_DISTRICTS[0].id).toBe("echecs");
    expect(ANIME_DISTRICTS[0].status).toBe("full");
    expect(ANIME_DISTRICTS[0].view).toBe("echecs");
    expect(dailyEpisode("2026-12-31", 0)).toHaveLength(3);
    const page = read("app/page.tsx");
    expect(page).toContain('case "echecs"');
    expect(page).toContain("<ChessPuzzleGame");
    expect(page).toContain("claimAnime");
  });

  it("board UI: tap/drag, legal dots, promotion, hint power, no typing/speaking/TTS", () => {
    const component = read("components/ChessPuzzle.tsx");
    expect(component).toContain("legalMoves");
    expect(component).toContain("onPointerDown");
    expect(component).toContain("elementFromPoint");
    expect(component).toContain("chess-dot");
    expect(component).toContain("Promotion !");
    expect(component).toContain("Phrase pouvoir");
    expect(component).toContain("Échec et mat");
    expect(component).toContain("frenchy-chess-v1");
    expect(component).not.toContain("<input");
    expect(component).not.toContain("VoiceRecorder");
    expect(component).not.toContain("speechSynthesis");
    expect(component).not.toContain("SpeechRecognition");
    const css = read("app/globals.css");
    expect(css).toContain(".chess-board");
    expect(css).toContain("width:min(94vw,52dvh,520px)");
    expect(css).toContain("height:calc(100dvh - 168px)");
    expect(css).toContain("@media (max-height:700px)");
  });
});
