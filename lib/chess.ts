/**
 * Chess Puzzles + French — real chess engine (legal moves, check/mate,
 * castling, en passant, promotion) with authored, test-verified puzzles.
 * French is integrated: instructions, piece names and notation are French,
 * and a daily-life phrase challenge earns hint power. No typing/speaking/TTS.
 */

export type Color = "w" | "b";
export type PieceType = "k" | "q" | "r" | "b" | "n" | "p";
export interface Piece { type: PieceType; color: Color }
export interface Move {
  from: number; to: number;
  piece: PieceType;
  captured?: PieceType;
  promotion?: PieceType;
  castle?: "K" | "Q";
  enPassant?: boolean;
  doublePush?: boolean;
}
export interface ChessState {
  board: (Piece | null)[];
  turn: Color;
  castling: string; // subset of KQkq or "-"
  ep: number; // en-passant target square or -1
  halfmove: number;
  fullmove: number;
}

export const PIECE_FR: Record<PieceType, string> = {
  k: "Roi", q: "Dame", r: "Tour", b: "Fou", n: "Cavalier", p: "Pion",
};
export const PIECE_LETTER_FR: Record<PieceType, string> = {
  k: "R", q: "D", r: "T", b: "F", n: "C", p: "",
};
export const PIECE_GLYPH: Record<Color, Record<PieceType, string>> = {
  w: { k: "♔", q: "♕", r: "♖", b: "♗", n: "♘", p: "♙" },
  b: { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" },
};
export const PIECE_VALUE: Record<PieceType, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

export const sqName = (sq: number): string => "abcdefgh"[sq % 8] + String(8 - Math.floor(sq / 8));
export const sqFromName = (name: string): number =>
  "abcdefgh".indexOf(name[0]) + (8 - Number(name[1])) * 8;
const fileOf = (sq: number) => sq % 8;
const rankOf = (sq: number) => Math.floor(sq / 8); // 0 = rank 8
const inside = (f: number, r: number) => f >= 0 && f < 8 && r >= 0 && r < 8;
const opp = (c: Color): Color => (c === "w" ? "b" : "w");

export function parseFen(fen: string): ChessState {
  const [placement, turn = "w", castling = "-", ep = "-", half = "0", full = "1"] = fen.trim().split(/\s+/);
  const board: (Piece | null)[] = Array(64).fill(null);
  placement.split("/").forEach((row, r) => {
    let f = 0;
    for (const ch of row) {
      if (/\d/.test(ch)) f += Number(ch);
      else {
        board[r * 8 + f] = { type: ch.toLowerCase() as PieceType, color: ch === ch.toUpperCase() ? "w" : "b" };
        f += 1;
      }
    }
  });
  return {
    board,
    turn: turn === "b" ? "b" : "w",
    castling,
    ep: ep === "-" ? -1 : sqFromName(ep),
    halfmove: Number(half) || 0,
    fullmove: Number(full) || 1,
  };
}

export function toFen(s: ChessState): string {
  const rows: string[] = [];
  for (let r = 0; r < 8; r += 1) {
    let row = ""; let empty = 0;
    for (let f = 0; f < 8; f += 1) {
      const p = s.board[r * 8 + f];
      if (!p) empty += 1;
      else {
        if (empty) { row += empty; empty = 0; }
        row += p.color === "w" ? p.type.toUpperCase() : p.type;
      }
    }
    if (empty) row += empty;
    rows.push(row);
  }
  return `${rows.join("/")} ${s.turn} ${s.castling || "-"} ${s.ep >= 0 ? sqName(s.ep) : "-"} ${s.halfmove} ${s.fullmove}`;
}

const KNIGHT = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
const KING = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
const DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
const STRAIGHT = [[1, 0], [-1, 0], [0, 1], [0, -1]];

export function isAttacked(board: (Piece | null)[], sq: number, by: Color): boolean {
  const f = fileOf(sq); const r = rankOf(sq);
  // pawns: a white pawn attacks upward (rank decreases), so it sits one rank below target
  const pr = by === "w" ? r + 1 : r - 1;
  for (const df of [-1, 1]) {
    if (inside(f + df, pr)) {
      const p = board[pr * 8 + f + df];
      if (p && p.color === by && p.type === "p") return true;
    }
  }
  for (const [df, dr] of KNIGHT) {
    if (!inside(f + df, r + dr)) continue;
    const p = board[(r + dr) * 8 + f + df];
    if (p && p.color === by && p.type === "n") return true;
  }
  for (const [df, dr] of KING) {
    if (!inside(f + df, r + dr)) continue;
    const p = board[(r + dr) * 8 + f + df];
    if (p && p.color === by && p.type === "k") return true;
  }
  const slide = (dirs: number[][], types: PieceType[]) => {
    for (const [df, dr] of dirs) {
      let nf = f + df; let nr = r + dr;
      while (inside(nf, nr)) {
        const p = board[nr * 8 + nf];
        if (p) {
          if (p.color === by && types.includes(p.type)) return true;
          break;
        }
        nf += df; nr += dr;
      }
    }
    return false;
  };
  return slide(DIAG, ["b", "q"]) || slide(STRAIGHT, ["r", "q"]);
}

export function kingSquare(board: (Piece | null)[], color: Color): number {
  return board.findIndex((p) => p && p.type === "k" && p.color === color);
}
export function inCheck(s: ChessState, color: Color = s.turn): boolean {
  const k = kingSquare(s.board, color);
  return k >= 0 && isAttacked(s.board, k, opp(color));
}

function pseudoMoves(s: ChessState, color: Color): Move[] {
  const moves: Move[] = [];
  const { board } = s;
  for (let sq = 0; sq < 64; sq += 1) {
    const p = board[sq];
    if (!p || p.color !== color) continue;
    const f = fileOf(sq); const r = rankOf(sq);
    const push = (to: number, extra: Partial<Move> = {}) => {
      const target = board[to];
      moves.push({ from: sq, to, piece: p.type, captured: target?.type, ...extra });
    };
    if (p.type === "p") {
      const dir = color === "w" ? -1 : 1;
      const startRank = color === "w" ? 6 : 1;
      const promoRank = color === "w" ? 0 : 7;
      const oneR = r + dir;
      if (inside(f, oneR) && !board[oneR * 8 + f]) {
        if (oneR === promoRank) for (const promotion of ["q", "r", "b", "n"] as PieceType[]) push(oneR * 8 + f, { promotion });
        else push(oneR * 8 + f);
        const twoR = r + dir * 2;
        if (r === startRank && !board[twoR * 8 + f]) push(twoR * 8 + f, { doublePush: true });
      }
      for (const df of [-1, 1]) {
        const nf = f + df; const nr = r + dir;
        if (!inside(nf, nr)) continue;
        const to = nr * 8 + nf;
        const target = board[to];
        if (target && target.color !== color) {
          if (nr === promoRank) for (const promotion of ["q", "r", "b", "n"] as PieceType[]) push(to, { promotion });
          else push(to);
        } else if (to === s.ep) {
          moves.push({ from: sq, to, piece: "p", captured: "p", enPassant: true });
        }
      }
    } else if (p.type === "n" || p.type === "k") {
      for (const [df, dr] of p.type === "n" ? KNIGHT : KING) {
        const nf = f + df; const nr = r + dr;
        if (!inside(nf, nr)) continue;
        const target = board[nr * 8 + nf];
        if (!target || target.color !== color) push(nr * 8 + nf);
      }
      if (p.type === "k") {
        const home = color === "w" ? 60 : 4;
        if (sq === home && !inCheck(s, color)) {
          const rights = color === "w" ? ["K", "Q"] : ["k", "q"];
          const enemy = opp(color);
          // kingside
          if (s.castling.includes(rights[0]) && !board[home + 1] && !board[home + 2]
            && board[home + 3]?.type === "r" && board[home + 3]?.color === color
            && !isAttacked(board, home + 1, enemy) && !isAttacked(board, home + 2, enemy)) {
            moves.push({ from: sq, to: home + 2, piece: "k", castle: "K" });
          }
          if (s.castling.includes(rights[1]) && !board[home - 1] && !board[home - 2] && !board[home - 3]
            && board[home - 4]?.type === "r" && board[home - 4]?.color === color
            && !isAttacked(board, home - 1, enemy) && !isAttacked(board, home - 2, enemy)) {
            moves.push({ from: sq, to: home - 2, piece: "k", castle: "Q" });
          }
        }
      }
    } else {
      const dirs = p.type === "b" ? DIAG : p.type === "r" ? STRAIGHT : [...DIAG, ...STRAIGHT];
      for (const [df, dr] of dirs) {
        let nf = f + df; let nr = r + dr;
        while (inside(nf, nr)) {
          const target = board[nr * 8 + nf];
          if (!target) push(nr * 8 + nf);
          else {
            if (target.color !== color) push(nr * 8 + nf);
            break;
          }
          nf += df; nr += dr;
        }
      }
    }
  }
  return moves;
}

export function applyMove(s: ChessState, m: Move): ChessState {
  const board = [...s.board];
  const piece = board[m.from];
  if (!piece) return s;
  board[m.from] = null;
  if (m.enPassant) board[m.to + (piece.color === "w" ? 8 : -8)] = null;
  board[m.to] = m.promotion ? { type: m.promotion, color: piece.color } : piece;
  if (m.castle) {
    const home = piece.color === "w" ? 60 : 4;
    if (m.castle === "K") { board[home + 1] = board[home + 3]; board[home + 3] = null; }
    else { board[home - 1] = board[home - 4]; board[home - 4] = null; }
  }
  let castling = s.castling === "-" ? "" : s.castling;
  const strip = (chars: string) => { castling = castling.split("").filter((c) => !chars.includes(c)).join(""); };
  if (piece.type === "k") strip(piece.color === "w" ? "KQ" : "kq");
  if (m.from === 63 || m.to === 63) strip("K");
  if (m.from === 56 || m.to === 56) strip("Q");
  if (m.from === 7 || m.to === 7) strip("k");
  if (m.from === 0 || m.to === 0) strip("q");
  return {
    board,
    turn: opp(s.turn),
    castling: castling || "-",
    ep: m.doublePush ? (m.from + m.to) / 2 : -1,
    halfmove: piece.type === "p" || m.captured ? 0 : s.halfmove + 1,
    fullmove: s.fullmove + (s.turn === "b" ? 1 : 0),
  };
}

export function legalMoves(s: ChessState, color: Color = s.turn): Move[] {
  return pseudoMoves(s, color).filter((m) => {
    const next = applyMove({ ...s, turn: color }, m);
    const k = kingSquare(next.board, color);
    return k >= 0 && !isAttacked(next.board, k, opp(color));
  });
}

export type GameStatus = "playing" | "check" | "checkmate" | "stalemate";
export function gameStatus(s: ChessState): GameStatus {
  const moves = legalMoves(s);
  const check = inCheck(s);
  if (moves.length === 0) return check ? "checkmate" : "stalemate";
  return check ? "check" : "playing";
}

export const moveUci = (m: Move): string =>
  sqName(m.from) + sqName(m.to) + (m.promotion ?? "");
export function moveFromUci(s: ChessState, uci: string): Move | null {
  return legalMoves(s).find((m) => moveUci(m) === uci) ?? null;
}

/** French algebraic notation: Roi=R, Dame=D, Tour=T, Fou=F, Cavalier=C. */
export function notationFr(s: ChessState, m: Move): string {
  if (m.castle === "K") return "O-O";
  if (m.castle === "Q") return "O-O-O";
  let text = "";
  if (m.piece === "p") {
    text = m.captured ? `${"abcdefgh"[fileOf(m.from)]}x${sqName(m.to)}` : sqName(m.to);
    if (m.promotion) text += `=${PIECE_LETTER_FR[m.promotion]}`;
  } else {
    // disambiguation among same-type pieces that can also reach the square
    const rivals = legalMoves(s).filter((x) => x.piece === m.piece && x.to === m.to && x.from !== m.from);
    let dis = "";
    if (rivals.length) {
      dis = rivals.some((x) => fileOf(x.from) === fileOf(m.from))
        ? String(8 - rankOf(m.from))
        : "abcdefgh"[fileOf(m.from)];
    }
    text = `${PIECE_LETTER_FR[m.piece]}${dis}${m.captured ? "x" : ""}${sqName(m.to)}`;
  }
  const next = applyMove(s, m);
  const status = gameStatus(next);
  if (status === "checkmate") text += "#";
  else if (status === "check") text += "+";
  return text;
}

/** All moves that checkmate immediately (for mate-in-1 uniqueness checks). */
export function matingMoves(s: ChessState): Move[] {
  return legalMoves(s).filter((m) => gameStatus(applyMove(s, m)) === "checkmate");
}

/* ---------------- puzzles ---------------- */

export type PuzzleTheme = "mat-1" | "mat-2" | "fourchette" | "clouage" | "enfilade" | "couloir" | "decouverte" | "promotion";
export interface FrenchPower {
  /** daily-life French phrase with a blank */
  promptFr: string;
  choices: string[];
  correct: string;
  meaningDarija: string;
  meaningEn: string;
  exampleFr: string;
}
export interface ChessPuzzle {
  id: string;
  fen: string;
  theme: PuzzleTheme;
  rating: number;
  /** French instruction shown to the player */
  instructionFr: string;
  /** solution UCI, alternating player / opponent / player… */
  solution: string[];
  /** refutation shown when the player tries a tempting wrong first move */
  refutation?: { wrongUci: string; replyUci: string; noteDarija: string; noteEn: string };
  explainDarija: string;
  explainEn: string;
  exampleFr: string;
  power: FrenchPower;
}

const power = (promptFr: string, choices: string[], correct: string, meaningDarija: string, meaningEn: string, exampleFr: string): FrenchPower =>
  ({ promptFr, choices, correct, meaningDarija, meaningEn, exampleFr });

export const CHESS_PUZZLES: ChessPuzzle[] = [
  {
    id: "mat-couloir-1", theme: "couloir", rating: 800,
    fen: "6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1",
    instructionFr: "Les Blancs jouent. Échec et mat en 1 coup !",
    solution: ["a1a8"],
    explainDarija: "الملك محبوس بالبيادق ديالو، والبرج كيسد الصف الأخير.",
    explainEn: "The king is trapped by his own pawns; the rook seals the back rank.",
    exampleFr: "Je suis prêt pour l'entretien.",
    power: power("Je ___ prêt pour l'entretien.", ["suis", "es", "est", "sommes"], "suis",
      "أنا واجد للمقابلة", "I am ready for the interview", "Je suis prêt pour l'entretien."),
  },
  {
    id: "mat-dame-1", theme: "mat-1", rating: 900,
    fen: "6k1/5ppp/8/8/8/8/8/3Q2K1 w - - 0 1",
    instructionFr: "Les Blancs jouent. Échec et mat en 1 coup !",
    solution: ["d1d8"],
    explainDarija: "الوزير كياخد البيدق وكيغطي الملك، ما عندو حتى بلاصة يهرب ليها.",
    explainEn: "The queen takes the pawn and covers the king; there is no escape square.",
    exampleFr: "Elle est fatiguée après le travail.",
    power: power("Elle ___ fatiguée après le travail.", ["suis", "est", "sont", "êtes"], "est",
      "هي عيانة من بعد الخدمة", "She is tired after work", "Elle est fatiguée après le travail."),
  },
  {
    id: "mat-cavalier-1", theme: "mat-1", rating: 1100,
    fen: "6rk/6pp/3N4/8/8/8/8/6K1 w - - 0 1",
    instructionFr: "Les Blancs jouent. Échec et mat en 1 coup !",
    solution: ["d6f7"],
    explainDarija: "الحصان كيعطي الشاه والملك محبوس بالبرج والبيادق ديالو.",
    explainEn: "The knight gives check while the king is boxed in by his own rook and pawns.",
    exampleFr: "Nous sommes en retard pour le train.",
    power: power("Nous ___ en retard pour le train.", ["suis", "êtes", "sommes", "sont"], "sommes",
      "حنا معطلين على التران", "We are late for the train", "Nous sommes en retard pour le train."),
  },
  {
    id: "mat-promotion-1", theme: "promotion", rating: 1000,
    fen: "k7/1P6/8/8/8/2K5/8/1R6 w - - 0 1",
    instructionFr: "Les Blancs jouent. Échec et mat en 1 coup !",
    solution: ["b7b8q"],
    explainDarija: "البيدق كيولي وزير، والبرج كيحميه، والملك ما يقدرش ياخدو.",
    explainEn: "The pawn promotes to a queen protected by the rook; the king cannot capture it.",
    exampleFr: "Demain, je serai à l'agence à huit heures.",
    power: power("Demain, je ___ à l'agence à huit heures.", ["suis", "étais", "serai", "ai été"], "serai",
      "غدا غادي نكون في الوكالة مع الثمنية", "Tomorrow I will be at the agency at eight", "Demain, je serai à l'agence à huit heures."),
  },
  {
    id: "mat-tour-2", theme: "mat-2", rating: 1400,
    fen: "r5k1/5ppp/2b5/8/8/8/8/R2R2K1 w - - 0 1",
    instructionFr: "Les Blancs jouent. Échec et mat en 2 coups !",
    solution: ["a1a8", "c6a8", "d1d8"],
    refutation: { wrongUci: "d1d8", replyUci: "a8d8", noteDarija: "البرج كياخد البرج، وضاعت فرصة المات.", noteEn: "The rook captures and the mate is gone." },
    explainDarija: "ضحي بالبرج الأول باش تجبد الفيل، والبرج الثاني كيسالي في الصف الأخير.",
    explainEn: "Sacrifice the first rook to deflect the bishop; the second rook mates on the back rank.",
    exampleFr: "Hier, j'ai travaillé toute la journée.",
    power: power("Hier, j'___ travaillé toute la journée.", ["ai", "suis", "avais", "aurai"], "ai",
      "البارح خدمت النهار كامل", "Yesterday I worked all day", "Hier, j'ai travaillé toute la journée."),
  },
  {
    id: "fourchette-1", theme: "fourchette", rating: 1200,
    fen: "r3k3/8/8/3N4/8/8/8/6K1 w - - 0 1",
    instructionFr: "Les Blancs jouent. Gagne la Tour !",
    solution: ["d5c7", "e8d7", "c7a8"],
    explainDarija: "الحصان كيهاجم الملك والبرج في نفس الوقت، هادي هي الشوكة.",
    explainEn: "The knight attacks king and rook at once — a fork.",
    exampleFr: "Tu peux m'aider, s'il te plaît ?",
    power: power("Tu ___ m'aider, s'il te plaît ?", ["peux", "peut", "pouvons", "pouvez"], "peux",
      "تقدر تعاوني عفاك؟", "Can you help me, please?", "Tu peux m'aider, s'il te plaît ?"),
  },
  {
    id: "enfilade-1", theme: "enfilade", rating: 1300,
    fen: "4k2r/8/8/8/8/8/8/R5K1 w - - 0 1",
    instructionFr: "Les Blancs jouent. Gagne la Tour !",
    solution: ["a1a8", "e8d7", "a8h8"],
    explainDarija: "البرج كيعطي الشاه في الصف الأخير، الملك كيهرب، والبرج الثاني كيضيع.",
    explainEn: "The rook checks along the back rank; the king flees and the far rook falls.",
    exampleFr: "Je vais au travail en train.",
    power: power("Je ___ au travail en train.", ["vais", "vas", "va", "allons"], "vais",
      "كنمشي للخدمة بالتران", "I go to work by train", "Je vais au travail en train."),
  },
  {
    id: "clouage-1", theme: "clouage", rating: 1500,
    fen: "4k3/3q4/2n5/1B1P4/8/8/8/6K1 w - - 0 1",
    instructionFr: "Les Blancs jouent. Gagne une pièce !",
    solution: ["b5c6", "d7c6", "d5c6"],
    explainDarija: "الحصان مربوط حيت الوزير وراه في نفس القطر، والفيل كياخدو.",
    explainEn: "The knight is pinned because the queen sits behind it on the diagonal; the bishop takes it.",
    exampleFr: "Vous avez un rendez-vous demain ?",
    power: power("Vous ___ un rendez-vous demain ?", ["ai", "as", "avez", "ont"], "avez",
      "عندكم موعد غدا؟", "Do you have an appointment tomorrow?", "Vous avez un rendez-vous demain ?"),
  },
  {
    id: "mat-dame-2", theme: "mat-2", rating: 1600,
    fen: "Q3brrk/6pp/8/3BN3/8/8/8/6K1 w - - 0 1",
    instructionFr: "Les Blancs jouent. Échec et mat en 2 coups !",
    solution: ["a8e8", "f8e8", "e5f7"],
    explainDarija: "ضحي بالوزير باش تجبد البرج، والحصان كيسالي المات والملك محبوس بالبيادق.",
    explainEn: "Sacrifice the queen to deflect the rook; the knight mates the king trapped by his pawns.",
    exampleFr: "Avant, je travaillais dans un hôtel.",
    power: power("Avant, je ___ dans un hôtel.", ["travaille", "travaillais", "travaillerai", "ai travaillé"], "travaillais",
      "قبل كنت كنخدم في أوتيل", "Before, I used to work in a hotel", "Avant, je travaillais dans un hôtel."),
  },
  {
    id: "decouverte-1", theme: "decouverte", rating: 1700,
    fen: "4k3/3p1p2/1B6/4N3/8/8/8/4R1K1 w - - 0 1",
    instructionFr: "Les Blancs jouent. Échec et mat en 1 coup !",
    solution: ["e5g6"],
    explainDarija: "الحصان كيتحرك وكيحل الطريق للفيل، والشاه كيجي من جوج جهات.",
    explainEn: "The knight moves and uncovers the bishop — check from two directions.",
    exampleFr: "Ils sont en train de manger.",
    power: power("Ils ___ en train de manger.", ["suis", "est", "sommes", "sont"], "sont",
      "هما كياكلو دابا", "They are eating now", "Ils sont en train de manger."),
  },
  {
    id: "mat-couloir-2", theme: "couloir", rating: 1500,
    fen: "3r2k1/5ppp/8/8/8/8/8/3R2K1 w - - 0 1",
    instructionFr: "Les Blancs jouent. Échec et mat en 1 coup !",
    solution: ["d1d8"],
    explainDarija: "البرج كيضحي براسو في الصف الأخير والملك كيبقى محبوس بالبيادق.",
    explainEn: "The rook sacrifices itself on the back rank and the king stays trapped by his pawns.",
    exampleFr: "Je ne sais pas encore, montrez-moi une fois.",
    power: power("Je ne ___ pas encore, montrez-moi une fois.", ["sais", "sait", "savons", "savez"], "sais",
      "باقي ما عرفتش، وريني مرة وحدة", "I don't know yet, show me once", "Je ne sais pas encore, montrez-moi une fois."),
  },
  {
    id: "fourchette-dame", theme: "fourchette", rating: 1900,
    fen: "q3k3/8/8/3N4/8/8/8/6K1 w - - 0 1",
    instructionFr: "Les Blancs jouent. Gagne la Dame !",
    solution: ["d5c7", "e8d7", "c7a8"],
    explainDarija: "الحصان كيدير شوكة على الملك والوزير، والوزير خاصو يهرب ولا يضيع.",
    explainEn: "The knight forks king and queen; the queen must run or fall.",
    exampleFr: "On peut commencer lundi matin.",
    power: power("On ___ commencer lundi matin.", ["peux", "peut", "pouvons", "pouvez"], "peut",
      "نقدرو نبداو نهار الاثنين في الصباح", "We can start Monday morning", "On peut commencer lundi matin."),
  },
];

export const THEME_FR: Record<PuzzleTheme, string> = {
  "mat-1": "Mat en 1", "mat-2": "Mat en 2", fourchette: "Fourchette",
  clouage: "Clouage", enfilade: "Enfilade", couloir: "Mat du couloir",
  decouverte: "Échec à la découverte", promotion: "Promotion",
};

export function dailyChessPuzzle(day: string): ChessPuzzle {
  let h = 0;
  for (const ch of day) h = (Math.imul(h, 31) + ch.charCodeAt(0)) >>> 0;
  return CHESS_PUZZLES[h % CHESS_PUZZLES.length];
}

/** Rating change: beat a harder puzzle, gain more; fail, lose a little. */
export function ratingDelta(player: number, puzzle: number, solved: boolean, firstTry: boolean): number {
  const expected = 1 / (1 + 10 ** ((puzzle - player) / 400));
  const score = solved ? (firstTry ? 1 : 0.7) : 0;
  return Math.round(32 * (score - expected));
}
