import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { top30Verbs, verbById } from "../data/verb-master";
import {
  TOP30_BOARD_COLS,
  TOP30_BOARD_ROWS,
  TOP30_CONTINUE_PRICE,
  TOP30_DAILY_BONUS_COINS,
  TOP30_GROUPS,
  TOP30_LEVELS_PER_PAGE,
  TOP30_LEVEL_NODES,
  TOP30_SCENARIOS,
  top30MixedTeachSteps,
  TOP30_NON_JE_PRONOUNS,
  TOP30_POWERUP_PRICES,
  TOP30_PRONOUNS,
  TOP30_TENSES,
  claimTop30DailyBonus,
  emptyTop30MethodState,
  evidenceFor,
  isTop30VerbMastered,
  nonJePronounCount,
  parseTop30MethodState,
  tenseEvidenceCount,
  top30AdvanceTeach,
  top30CurrentTeachStep,
  top30PatternNote,
  top30RevealTeach,
  top30TenseChunk,
  top30VerbTeachSteps,
  top30AttemptSwap,
  top30BeginMatch,
  top30BossMissions,
  top30BuyPowerup,
  top30ClaimChest,
  top30ContinueAfterMission,
  top30ContinueWithCoins,
  top30CurrentMission,
  top30CurrentNodeIndex,
  top30DarijaMeaning,
  top30FindMatches,
  top30FindValidMove,
  top30GenerateBoard,
  top30GradeMission,
  top30LevelNode,
  top30MethodCounts,
  top30PlaySwap,
  top30PresentLadder,
  top30PronounForm,
  top30ResolveBoard,
  top30RestartMatch,
  top30RevealMission,
  top30ShuffleBoard,
  top30StartLevel,
  top30StartReviewLevel,
  top30Timeline,
  top30UseBlast,
  top30UseHint,
  top30UseShuffle,
  top30UseUndo,
  top30VerbMissions,
  top30WiltingVerbIds,
  type Top30MethodState,
  type Top30Tile,
  type Top30TileKind,
} from "../lib/top30-method";

const EXPECTED_MEANINGS = [
  "يكون", "يكون عندو / يملك", "يمشي", "يدير / يصاوب", "يقدر",
  "يبغي", "خاصّو", "يجي", "ياخد", "يحط",
  "يقول", "يشوف", "يعرف معلومة", "يعرف شخص ولا بلاصة", "يهضر",
  "ياكل", "يخدم", "يسكن", "يعجبو / يبغي", "يتفرّج",
  "يسمع بانتباه", "يشري", "يخلّص", "يقلّب على", "يلقى",
  "يسوّل / يطلب", "يعطي", "يغادر", "يخرج", "يوصل",
];

function tile(id: number, kind: Top30TileKind, special?: Top30Tile["special"]): Top30Tile {
  return { id, kind, special };
}

/** Hand board with a known match setup and no accidental matches. */
function craftedBoard(): Top30Tile[][] {
  const kinds: Top30TileKind[] = ["tomato", "melon", "eggplant", "pumpkin", "carrot"];
  let id = 1;
  const board = Array.from({ length: TOP30_BOARD_ROWS }, (_, row) =>
    Array.from({ length: TOP30_BOARD_COLS }, (_, col) =>
      tile(id++, kinds[(row * 2 + col) % kinds.length])));
  // Row 0: tomato tomato melon -> swap (1,2) melon/tomato pattern below.
  board[0][0] = tile(id++, "tomato");
  board[0][1] = tile(id++, "tomato");
  board[0][2] = tile(id++, "melon");
  board[1][2] = tile(id++, "tomato");
  return board;
}

function finishTeaching(state: Top30MethodState): Top30MethodState {
  let next = state;
  let guard = 0;
  while (next.matchSession?.phase === "intro" && guard < 80) {
    const step = top30CurrentTeachStep(next);
    if (!step) break;
    const noGrade = ["anchor", "pattern", "ready"].includes(step.stage);
    if (!noGrade) next = top30RevealTeach(next);
    next = top30AdvanceTeach(next, noGrade ? null : true);
    guard += 1;
  }
  return next;
}

function startLevel(nodeId = "verb-1", state = emptyTop30MethodState(), seed = 42): Top30MethodState {
  return finishTeaching(top30StartLevel(state, nodeId, seed));
}

function playOneMove(state: Top30MethodState): Top30MethodState {
  const session = state.matchSession;
  if (!session) return state;
  const move = top30FindValidMove(session.board);
  if (!move) throw new Error("board has no valid move");
  const outcome = top30PlaySwap(state, move[0], move[1]);
  expect(outcome.valid).toBe(true);
  return outcome.state;
}

function answerMission(state: Top30MethodState, known = true): Top30MethodState {
  let next = top30RevealMission(state);
  next = top30GradeMission(next, known, 1_700_000_000_000);
  return top30ContinueAfterMission(next);
}

/** Play a whole level with valid moves and honest mission grades. */
function playLevel(state: Top30MethodState, known = true): Top30MethodState {
  let next = state.matchSession?.phase === "intro" ? finishTeaching(state) : state;
  let guard = 0;
  while (next.matchSession
    && next.matchSession.phase !== "won"
    && next.matchSession.phase !== "lost"
    && guard < 200) {
    if (next.matchSession.phase === "mission") next = answerMission(next, known);
    else next = playOneMove(next);
    guard += 1;
  }
  return next;
}

describe("level nodes and verb data", () => {
  it("has 30 verb levels in Top 30 order plus a boss after every five", () => {
    expect(TOP30_LEVEL_NODES).toHaveLength(36);
    const verbNodes = TOP30_LEVEL_NODES.filter((node) => node.kind === "verb");
    const bossNodes = TOP30_LEVEL_NODES.filter((node) => node.kind === "boss");
    expect(verbNodes.map((node) => node.levelNumber)).toEqual(
      Array.from({ length: 30 }, (_, i) => i + 1),
    );
    expect(verbNodes.map((node) => node.verbId)).toEqual(top30Verbs.map((verb) => verb.id));
    expect(verbNodes.slice(0, 5).map((node) => verbById[node.verbId as string].infinitive))
      .toEqual(["être", "avoir", "aller", "faire", "pouvoir"]);
    expect(bossNodes.map((node) => node.id)).toEqual(["boss-1", "boss-2", "boss-3", "boss-4", "boss-5", "boss-6"]);
    for (const boss of bossNodes) {
      expect(boss.verbIds).toEqual(TOP30_GROUPS[boss.groupIndex].verbs.map((verb) => verb.id));
      expect(boss.nodeIndex % 6).toBe(5);
    }
    expect(TOP30_LEVELS_PER_PAGE).toBe(12);
    expect(Math.ceil(TOP30_LEVEL_NODES.length / TOP30_LEVELS_PER_PAGE)).toBe(3);
  });

  it("keeps exact Arabic-script Darija meanings under every verb", () => {
    expect(top30Verbs.map((verb) => top30DarijaMeaning(verb))).toEqual(EXPECTED_MEANINGS);
    for (const meaning of EXPECTED_MEANINGS) {
      expect(meaning).toMatch(/[؀-ۿ]/);
      expect(meaning).not.toMatch(/[A-Za-z]/);
    }
  });

  it("covers every pronoun and all four tenses for every verb", () => {
    expect(TOP30_PRONOUNS.map((pronoun) => pronoun.id))
      .toEqual(["je", "tu", "ilElleOn", "nous", "vous", "ilsElles"]);
    expect(TOP30_TENSES).toEqual(["imparfait", "passeCompose", "present", "futurSimple"]);
    for (const verb of top30Verbs) {
      expect(top30PresentLadder(verb)).toHaveLength(6);
      for (const pronoun of TOP30_PRONOUNS) {
        const timeline = top30Timeline(verb, pronoun.id);
        expect(timeline.map((row) => row.marker)).toEqual([
          "Avant, chaque jour", "Hier", "Aujourd'hui", "Demain",
        ]);
        for (const tense of TOP30_TENSES) {
          expect(top30PronounForm(verb, pronoun.id, tense).length).toBeGreaterThan(2);
        }
      }
    }
  });
});

describe("match-3 board engine", () => {
  it("generates deterministic boards with no initial matches and a valid move", () => {
    for (const seed of [1, 7, 42, 1234, 99999, 1_700_000_000_000]) {
      for (const kindCount of [5, 6]) {
        const a = top30GenerateBoard(seed, kindCount);
        const b = top30GenerateBoard(seed, kindCount);
        expect(a.board).toEqual(b.board);
        expect(a.board).toHaveLength(TOP30_BOARD_ROWS);
        expect(a.board[0]).toHaveLength(TOP30_BOARD_COLS);
        expect(top30FindMatches(a.board)).toEqual([]);
        expect(top30FindValidMove(a.board)).not.toBeNull();
        const ids = a.board.flat().map((t) => t.id);
        expect(new Set(ids).size).toBe(ids.length);
      }
    }
  });

  it("detects horizontal and vertical matches", () => {
    const board = craftedBoard();
    board[0][2] = tile(900, "tomato");
    board[2][0] = tile(901, "melon");
    board[3][0] = tile(902, "melon");
    board[4][0] = tile(903, "melon");
    const groups = top30FindMatches(board);
    expect(groups.some((g) => g.horizontal && g.kind === "tomato" && g.positions.length === 3)).toBe(true);
    expect(groups.some((g) => !g.horizontal && g.kind === "melon" && g.positions.length === 3)).toBe(true);
  });

  it("invalid swap is rejected so the UI can animate it back", () => {
    const board = top30GenerateBoard(42, 5).board;
    // Find a swap that creates no match and involves no special.
    let invalid: [{ row: number; col: number }, { row: number; col: number }] | null = null;
    outer: for (let row = 0; row < TOP30_BOARD_ROWS; row += 1) {
      for (let col = 0; col < TOP30_BOARD_COLS - 1; col += 1) {
        const outcome = top30AttemptSwap(board, { row, col }, { row, col: col + 1 }, { seed: 5, nextTileId: 500 });
        if (!outcome.valid) {
          invalid = [{ row, col }, { row, col: col + 1 }];
          break outer;
        }
      }
    }
    expect(invalid).not.toBeNull();
    const outcome = top30AttemptSwap(board, invalid![0], invalid![1], { seed: 5, nextTileId: 500 });
    expect(outcome.valid).toBe(false);
    expect(outcome.resolve).toBeNull();
    expect(outcome.swappedBoard).not.toEqual(board);
    // Non-adjacent swaps are invalid too.
    expect(top30AttemptSwap(board, { row: 0, col: 0 }, { row: 3, col: 3 }, { seed: 5, nextTileId: 500 }).valid).toBe(false);
  });

  it("valid swap clears, cascades with gravity/refill and scores", () => {
    const board = craftedBoard();
    const outcome = top30AttemptSwap(board, { row: 0, col: 2 }, { row: 1, col: 2 }, {
      seed: 99, kindCount: 5, nextTileId: 1000,
    });
    expect(outcome.valid).toBe(true);
    expect(outcome.resolve).not.toBeNull();
    const resolve = outcome.resolve!;
    expect(resolve.steps.length).toBeGreaterThanOrEqual(1);
    expect(resolve.totalCleared).toBeGreaterThanOrEqual(3);
    expect(resolve.clearedByKind.tomato ?? 0).toBeGreaterThanOrEqual(3);
    expect(resolve.score).toBeGreaterThan(0);
    expect(resolve.maxCombo).toBe(resolve.steps.length);
    // Final board is full, stable and still playable.
    expect(resolve.board).toHaveLength(TOP30_BOARD_ROWS);
    expect(resolve.board.flat()).toHaveLength(TOP30_BOARD_ROWS * TOP30_BOARD_COLS);
    expect(top30FindMatches(resolve.board)).toEqual([]);
    const ids = resolve.board.flat().map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("match-4 leaves a striped special and match-5 leaves a rainbow", () => {
    const board = craftedBoard();
    board[0][0] = tile(910, "tomato");
    board[0][1] = tile(911, "tomato");
    board[0][2] = tile(912, "tomato");
    board[0][3] = tile(913, "melon");
    board[1][3] = tile(914, "tomato");
    const four = top30AttemptSwap(board, { row: 0, col: 3 }, { row: 1, col: 3 }, {
      seed: 7, kindCount: 5, nextTileId: 2000,
    });
    expect(four.valid).toBe(true);
    expect(four.resolve!.steps[0].createdSpecial?.special).toBe("col");
    expect(four.resolve!.board.flat().some((t) => t.special === "col" || t.special === "row")).toBe(true);

    const board5 = craftedBoard();
    board5[0][0] = tile(920, "tomato");
    board5[0][1] = tile(921, "tomato");
    board5[0][3] = tile(922, "tomato");
    board5[0][4] = tile(923, "tomato");
    board5[0][2] = tile(924, "melon");
    board5[1][2] = tile(925, "tomato");
    const five = top30AttemptSwap(board5, { row: 0, col: 2 }, { row: 1, col: 2 }, {
      seed: 7, kindCount: 5, nextTileId: 3000,
    });
    expect(five.valid).toBe(true);
    expect(five.resolve!.steps[0].createdSpecial?.special).toBe("rainbow");
  });

  it("swapping a special activates it; rainbow clears a whole kind", () => {
    const board = top30GenerateBoard(42, 5).board;
    board[3][3] = { ...board[3][3], special: "bomb" };
    const bomb = top30AttemptSwap(board, { row: 3, col: 3 }, { row: 3, col: 4 }, {
      seed: 3, kindCount: 5, nextTileId: 4000,
    });
    expect(bomb.valid).toBe(true);
    expect(bomb.resolve!.totalCleared).toBeGreaterThanOrEqual(6);

    const board2 = top30GenerateBoard(43, 5).board;
    const targetKind = board2[2][3].kind;
    const kindCountBefore = board2.flat().filter((t) => t.kind === targetKind).length;
    board2[2][2] = { ...board2[2][2], special: "rainbow" };
    const rainbow = top30AttemptSwap(board2, { row: 2, col: 2 }, { row: 2, col: 3 }, {
      seed: 3, kindCount: 5, nextTileId: 5000,
    });
    expect(rainbow.valid).toBe(true);
    expect(rainbow.resolve!.clearedByKind[targetKind] ?? 0).toBeGreaterThanOrEqual(kindCountBefore - 1);
  });

  it("shuffle produces a stable board with a valid move and keeps specials", () => {
    const board = top30GenerateBoard(42, 5).board;
    board[0][0] = { ...board[0][0], special: "row" };
    const shuffled = top30ShuffleBoard(board, 123, 5);
    expect(top30FindMatches(shuffled.board)).toEqual([]);
    expect(top30FindValidMove(shuffled.board)).not.toBeNull();
    expect(shuffled.board[0][0].special).toBe("row");
    expect(shuffled.board.flat().map((t) => t.id).sort((a, b) => a - b))
      .toEqual(board.flat().map((t) => t.id).sort((a, b) => a - b));
  });

  it("resolve with forced clears (blast) cascades to a stable board", () => {
    const board = top30GenerateBoard(42, 5).board;
    const resolve = top30ResolveBoard(board, {
      seed: 8, kindCount: 5, nextTileId: 6000,
      forcedClears: [{ row: 4, col: 3 }, { row: 4, col: 4 }, { row: 5, col: 3 }],
    });
    expect(resolve.totalCleared).toBeGreaterThanOrEqual(3);
    expect(top30FindMatches(resolve.board)).toEqual([]);
  });
});

describe("verb missions inside the board", () => {
  it("each verb level has 8 missions covering meaning, 4 non-je pronouns, 4 tenses, flip, use-it", () => {
    for (const verb of top30Verbs) {
      const levelNumber = top30Verbs.indexOf(verb) + 1;
      const missions = top30VerbMissions(verb, levelNumber);
      expect(missions).toHaveLength(8);
      expect(missions.filter((m) => m.kind === "meaning").map((m) => m.meaningDirection).sort())
        .toEqual(["meaningToVerb", "verbToMeaning"]);
      const formPronouns = missions.filter((m) => m.kind === "form").map((m) => m.pronoun);
      expect(new Set(formPronouns).size).toBe(4);
      for (const pronoun of formPronouns) expect(TOP30_NON_JE_PRONOUNS).toContain(pronoun);
      expect(new Set(missions.filter((m) => m.kind === "form").map((m) => m.tense)))
        .toEqual(new Set(TOP30_TENSES));
      expect(missions.some((m) => m.kind === "flip")).toBe(true);
      expect(missions.some((m) => m.kind === "useIt")).toBe(true);
      for (const mission of missions) {
        expect(mission.answerFr.length).toBeGreaterThan(1);
        expect(mission.promptFr.length).toBeGreaterThan(1);
      }
    }
  });

  it("boss missions mix all five verbs twice with varied pronouns", () => {
    const missions = top30BossMissions(TOP30_GROUPS[0].verbs.map((v) => v.id), 42);
    expect(missions).toHaveLength(10);
    for (const verb of TOP30_GROUPS[0].verbs) {
      expect(missions.filter((m) => m.verbId === verb.id)).toHaveLength(2);
    }
    const pronouns = new Set(missions.map((m) => m.pronoun).filter(Boolean));
    expect(pronouns.size).toBeGreaterThanOrEqual(4);
  });

  it("a mission pauses the board every three moves; grading needs reveal first", () => {
    let state = startLevel("verb-1");
    state = playOneMove(state);
    expect(state.matchSession?.phase).toBe("board");
    state = playOneMove(state);
    expect(state.matchSession?.phase).toBe("board");
    state = playOneMove(state);
    expect(state.matchSession?.phase).toBe("mission");
    const mission = top30CurrentMission(state);
    expect(mission).not.toBeNull();
    // Cannot grade before saying it aloud and revealing.
    const unrevealed = top30GradeMission(state, true);
    expect(unrevealed.matchSession?.missionFeedback).toBeNull();
    const movesBefore = state.matchSession!.movesLeft;
    const coinsBefore = state.coins;
    state = top30RevealMission(state);
    state = top30GradeMission(state, true, 1_700_000_000_000);
    expect(state.matchSession?.missionFeedback?.known).toBe(true);
    expect(state.matchSession?.movesLeft).toBe(movesBefore + 1);
    expect(state.coins).toBeGreaterThan(coinsBefore);
    state = top30ContinueAfterMission(state);
    expect(state.matchSession?.phase).toBe("board");
    expect(state.matchSession?.missionsDone).toBe(1);
  });

  it("wrong mission is gentle, returns later, and joins the review list", () => {
    let state = startLevel("verb-1");
    state = playOneMove(playOneMove(playOneMove(state)));
    const mission = top30CurrentMission(state)!;
    const totalBefore = state.matchSession!.missions.length;
    state = top30RevealMission(state);
    state = top30GradeMission(state, false, 1_700_000_000_000);
    expect(state.matchSession?.missionFeedback?.returnsLater).toBe(true);
    expect(state.matchSession?.missions.length).toBe(totalBefore + 1);
    expect(state.reviewVerbIds).toContain(mission.verbId);
    expect(state.matchSession?.phase).toBe("mission");
    state = top30ContinueAfterMission(state);
    expect(state.matchSession?.phase).toBe("board");
  });
});

describe("win, lose, stars, chest, continue", () => {
  it("playing level 1 well wins, earns stars, unlocks level 2 and masters être", () => {
    const won = playLevel(startLevel("verb-1"));
    expect(won.matchSession?.phase).toBe("won");
    expect(won.matchSession?.starsEarned).toBeGreaterThanOrEqual(1);
    expect(won.levelStars["verb-1"]).toBe(won.matchSession?.starsEarned);
    expect(won.unlockedNode).toBeGreaterThanOrEqual(1);
    expect(top30CurrentNodeIndex(won)).toBe(1);
    const evidence = evidenceFor(won, "etre");
    expect(evidence.meaningToVerb).toBe(true);
    expect(evidence.verbToMeaning).toBe(true);
    expect(nonJePronounCount(evidence)).toBeGreaterThanOrEqual(4);
    expect(tenseEvidenceCount(evidence)).toBeGreaterThanOrEqual(2);
    expect(evidence.useIt).toBe(true);
    expect(isTop30VerbMastered(won, "etre")).toBe(true);
    expect(won.harvestedVerbIds).toContain("etre");
  });

  it("chest claims once with coins and a power-up", () => {
    const won = playLevel(startLevel("verb-1"));
    const coinsBefore = won.coins;
    const powerBefore = { ...won.powerups };
    const claimed = top30ClaimChest(won);
    expect(claimed.matchSession?.chestClaimed).toBe(true);
    expect(claimed.coins).toBeGreaterThan(coinsBefore);
    const powerGain = (Object.keys(powerBefore) as (keyof typeof powerBefore)[])
      .reduce((sum, key) => sum + claimed.powerups[key] - powerBefore[key], 0);
    expect(powerGain).toBe(1);
    const again = top30ClaimChest(claimed);
    expect(again.coins).toBe(claimed.coins);
  });

  it("running out of moves loses; retry and coin-continue work", () => {
    let state = startLevel("verb-1");
    // Drain moves without missions by forcing the session near the end.
    state = {
      ...state,
      matchSession: { ...state.matchSession!, movesLeft: 1, targetCount: 999, targetScore: 999999 },
    };
    state = playOneMove(state);
    if (state.matchSession?.phase === "mission") state = answerMission(state, false);
    expect(state.matchSession?.phase).toBe("lost");
    // Continue costs coins once.
    const rich = { ...state, coins: TOP30_CONTINUE_PRICE + 10 };
    const continued = top30ContinueWithCoins(rich);
    expect(continued.matchSession?.phase).toBe("board");
    expect(continued.matchSession?.movesLeft).toBe(5);
    expect(continued.coins).toBe(10);
    const broke = { ...state, coins: 0 };
    expect(top30ContinueWithCoins(broke).matchSession?.phase).toBe("lost");
    // Retry restarts fresh.
    const retried = top30RestartMatch(state, 777);
    expect(retried.matchSession?.phase).toBe("intro");
    expect(retried.matchSession?.score).toBe(0);
    expect(retried.matchSession?.missionsDone).toBe(0);
  });

  it("locked levels cannot start; boss unlocks after its five verbs", () => {
    const fresh = emptyTop30MethodState();
    expect(top30StartLevel(fresh, "verb-2", 1).matchSession).toBeNull();
    expect(top30StartLevel(fresh, "boss-1", 1).matchSession).toBeNull();
    let state = fresh;
    for (const nodeId of ["verb-1", "verb-2", "verb-3", "verb-4", "verb-5"]) {
      state = playLevel(startLevel(nodeId, state, 100 + state.unlockedNode));
      expect(state.matchSession?.phase, nodeId).toBe("won");
    }
    expect(state.unlockedNode).toBeGreaterThanOrEqual(5);
    const boss = startLevel("boss-1", state, 4242);
    expect(boss.matchSession?.kind).toBe("boss");
    expect(boss.matchSession?.missions).toHaveLength(10);
    const bossWon = playLevel(boss);
    expect(bossWon.matchSession?.phase).toBe("won");
    expect(bossWon.completedGroups).toContain(0);
    expect(bossWon.unlockedNode).toBeGreaterThanOrEqual(6);
  });
});

describe("power-ups and shop", () => {
  it("undo restores the exact pre-move board and spends one charge", () => {
    let state = startLevel("verb-1");
    const boardBefore = state.matchSession!.board;
    const movesBefore = state.matchSession!.movesLeft;
    state = playOneMove(state);
    expect(state.matchSession?.board).not.toEqual(boardBefore);
    const undone = top30UseUndo(state);
    expect(undone.matchSession?.board).toEqual(boardBefore);
    expect(undone.matchSession?.movesLeft).toBe(movesBefore);
    expect(undone.powerups.undo).toBe(state.powerups.undo - 1);
    // Second undo without a new move does nothing.
    expect(top30UseUndo(undone).powerups.undo).toBe(undone.powerups.undo);
  });

  it("hint highlights a real valid move and spends one charge", () => {
    const state = startLevel("verb-1");
    const hinted = top30UseHint(state);
    expect(hinted.powerups.hint).toBe(state.powerups.hint - 1);
    expect(hinted.matchSession?.hintMove).not.toBeNull();
    const [a, b] = hinted.matchSession!.hintMove!;
    const outcome = top30AttemptSwap(hinted.matchSession!.board, a, b, { seed: 1, nextTileId: 9000 });
    expect(outcome.valid).toBe(true);
  });

  it("shuffle and blast work, spend charges, and keep the board playable", () => {
    let state = startLevel("verb-1");
    const shuffled = top30UseShuffle(state);
    expect(shuffled.powerups.shuffle).toBe(state.powerups.shuffle - 1);
    expect(top30FindMatches(shuffled.matchSession!.board)).toEqual([]);
    expect(top30FindValidMove(shuffled.matchSession!.board)).not.toBeNull();

    state = shuffled;
    const blast = top30UseBlast(state, { row: 4, col: 3 });
    expect(blast.steps.length).toBeGreaterThanOrEqual(1);
    expect(blast.state.powerups.blast).toBe(state.powerups.blast - 1);
    expect(blast.state.matchSession?.score).toBeGreaterThan(0);
    expect(top30FindMatches(blast.state.matchSession!.board)).toEqual([]);
    // No charge left -> no-op.
    const empty = { ...blast.state, powerups: { ...blast.state.powerups, blast: 0 } };
    expect(top30UseBlast(empty, { row: 0, col: 0 }).steps).toEqual([]);
  });

  it("shop buys power-ups with coins and refuses when broke", () => {
    const rich = { ...emptyTop30MethodState(), coins: 500 };
    const bought = top30BuyPowerup(rich, "blast");
    expect(bought.powerups.blast).toBe(rich.powerups.blast + 1);
    expect(bought.coins).toBe(500 - TOP30_POWERUP_PRICES.blast);
    const broke = emptyTop30MethodState();
    expect(top30BuyPowerup(broke, "blast")).toEqual(broke);
  });

  it("daily bonus pays once per local day", () => {
    const now = new Date(2026, 11, 30, 10, 0, 0).getTime();
    const once = claimTop30DailyBonus(emptyTop30MethodState(), now);
    expect(once.coins).toBe(TOP30_DAILY_BONUS_COINS);
    const twice = claimTop30DailyBonus(once, now + 3600000);
    expect(twice.coins).toBe(TOP30_DAILY_BONUS_COINS);
    const tomorrow = claimTop30DailyBonus(twice, now + 86400000);
    expect(tomorrow.coins).toBe(TOP30_DAILY_BONUS_COINS * 2);
    expect(tomorrow.streakDays).toBe(2);
  });
});

describe("resume, review and migration", () => {
  it("exact resume preserves board, missions, score, moves and power-ups", () => {
    let state = startLevel("verb-1");
    state = playOneMove(playOneMove(state)); // mission phase
    state = top30RevealMission(state);
    const parsed = parseTop30MethodState(JSON.parse(JSON.stringify(state)));
    expect(parsed.version).toBe(5);
    expect(parsed.matchSession).toEqual(state.matchSession);
    expect(parsed.powerups).toEqual(state.powerups);
    expect(parsed.levelStars).toEqual(state.levelStars);
    expect(parsed.unlockedNode).toBe(state.unlockedNode);
    expect(top30CurrentMission(parsed)?.id).toBe(top30CurrentMission(state)?.id);
  });

  it("wilting/review verbs get a review board that clears them on a win", () => {
    const base = emptyTop30MethodState();
    const withReview: Top30MethodState = {
      ...base,
      reviewVerbIds: ["etre", "avoir"],
      harvestedVerbIds: ["etre", "avoir"],
    };
    const review = top30StartReviewLevel(withReview, 42);
    expect(review.matchSession?.kind).toBe("review");
    expect(review.matchSession?.verbIds).toEqual(["etre", "avoir"]);
    const won = playLevel(finishTeaching(review));
    expect(won.matchSession?.phase).toBe("won");
    expect(won.reviewVerbIds).toEqual([]);
  });

  it("migrates v4 farm progress: XP, coins, stars, unlocks, evidence, no false mastery", () => {
    const v4 = {
      version: 4,
      evidence: {
        etre: {
          meaningToVerb: true, verbToMeaning: true,
          pronouns: { je: true, tu: true, nous: true, vous: true, ilsElles: true },
          tenses: { present: true, passeCompose: true },
          production: true, useIt: true, correct: 9, wrong: 1,
          lastAt: 1_700_000_000_000, nextRecallAt: 1_700_100_000_000, recallStage: 2,
        },
        avoir: {
          meaningToVerb: true, verbToMeaning: false, pronouns: { je: true },
          tenses: { present: true }, production: false, useIt: false,
          correct: 1, wrong: 2, lastAt: null, nextRecallAt: null, recallStage: 0,
        },
      },
      completedGroups: [0],
      day2ReviewDone: false,
      finalDone: false,
      session: null,
      totalXp: 1234,
      coins: 321,
      bestSunnyStreak: 7,
      streakDays: 4,
      lastPlayedDay: "2026-12-29",
      lastDailyBonusDay: "2026-12-29",
      dailyBonusCoins: 20,
      groupStars: { "0": 2 },
      harvestedVerbIds: ["etre", "avoir", "aller", "faire", "pouvoir"],
      decorations: ["flowers"],
      hintTokens: 2,
      streakFreeze: 1,
    };
    const parsed = parseTop30MethodState(v4);
    expect(parsed.version).toBe(5);
    expect(parsed.totalXp).toBe(1234);
    expect(parsed.coins).toBe(321);
    expect(parsed.streakDays).toBe(4);
    expect(parsed.decorations).toEqual(["flowers"]);
    expect(parsed.levelStars["verb-1"]).toBe(2);
    expect(parsed.levelStars["boss-1"]).toBe(2);
    expect(parsed.unlockedNode).toBeGreaterThanOrEqual(6);
    expect(parsed.powerups.hint).toBe(3 + 2);
    expect(isTop30VerbMastered(parsed, "etre")).toBe(true);
    expect(isTop30VerbMastered(parsed, "avoir")).toBe(false);
    expect(top30MethodCounts(parsed).stars).toBe(12);
    // Next playable level is verb-6.
    expect(TOP30_LEVEL_NODES[top30CurrentNodeIndex(parsed)].id).toBe("verb-6");
  });

  it("migrates v1 je-only proof without inventing non-je evidence; junk is safe", () => {
    const v1 = parseTop30MethodState({
      version: 1,
      evidence: { etre: { meaningToVerb: true, verbToMeaning: true, tenseProof: true } },
      completedGroups: [],
      totalXp: 50,
      coins: 10,
    });
    expect(v1.version).toBe(5);
    expect(evidenceFor(v1, "etre").pronouns.je).toBe(true);
    expect(nonJePronounCount(evidenceFor(v1, "etre"))).toBe(0);
    expect(isTop30VerbMastered(v1, "etre")).toBe(false);
    for (const junk of [null, undefined, 42, "x", [], { version: 99 }, { version: 5, matchSession: { board: "no" } }]) {
      const parsed = parseTop30MethodState(junk);
      expect(parsed.version).toBe(5);
      expect(parsed.matchSession).toBeNull();
    }
  });

  it("wilting verbs surface for watering review after three days", () => {
    const now = 1_800_000_000_000;
    const state: Top30MethodState = {
      ...emptyTop30MethodState(),
      harvestedVerbIds: ["etre"],
      evidence: {
        etre: {
          meaningToVerb: true, verbToMeaning: true, pronouns: {}, tenses: {},
          production: true, useIt: true, correct: 5, wrong: 0,
          lastAt: now - 4 * 86400000, nextRecallAt: now - 86400000, recallStage: 1,
        },
      },
    };
    expect(top30WiltingVerbIds(state, now)).toContain("etre");
  });
});


describe("learning-first verb pedagogy", () => {
  it("every verb teaches anchor, pattern, build, hide, flip, time, use-it, personal, ready in order", () => {
    for (const verb of top30Verbs) {
      const steps = top30VerbTeachSteps(verb, 1);
      const stages = steps.map((step) => step.stage);
      expect(stages[0], verb.id).toBe("anchor");
      expect(stages[1], verb.id).toBe("pattern");
      expect(stages.slice(2, 8), verb.id).toEqual(["build", "build", "build", "build", "build", "build"]);
      expect(stages[8], verb.id).toBe("hide");
      expect(stages.filter((stage) => stage === "flip").length, verb.id).toBeGreaterThanOrEqual(2);
      expect(stages.filter((stage) => stage === "time").length, verb.id).toBe(4);
      expect(stages.at(-3), verb.id).toBe("useIt");
      expect(stages.at(-2), verb.id).toBe("personal");
      expect(stages.at(-1), verb.id).toBe("ready");
      const buildPronouns = steps.filter((step) => step.stage === "build").map((step) => step.pronoun);
      expect(buildPronouns, verb.id).toEqual(["je", "tu", "ilElleOn", "nous", "vous", "ilsElles"]);
      const timeTenses = new Set(steps.filter((step) => step.stage === "time").map((step) => step.tense));
      expect(timeTenses.size, verb.id).toBe(4);
    }
  });

  it("pattern notes group pronouns by sound with family-specific chunks", () => {
    const parler = top30PatternNote(verbById.parler);
    expect(parler.stem).toBe("parl");
    expect(parler.endings).toEqual(["e", "es", "e", "ons", "ez", "ent"]);
    expect(parler.groups.map((group) => group.label)).toEqual([
      "je / tu / il-elle-on", "nous", "vous", "ils / elles",
    ]);
    expect(top30PatternNote(verbById.etre).noteDarija).toContain("suis / es / est");
    expect(top30PatternNote(verbById.manger).noteDarija).toContain("nous mangeons");
    expect(top30PatternNote(verbById.partir).noteDarija).toContain("je pars");
    expect(top30TenseChunk(verbById.arriver, "passeCompose").chunkFr).toContain("être + arrivé");
    expect(top30TenseChunk(verbById.etre, "imparfait").chunkFr).toContain("ét + ais");
    expect(top30TenseChunk(verbById.aller, "futurSimple").chunkFr).toContain("ir + ai");
  });

  it("board stays locked until teaching finishes; wrong steps return after 1/3/7", () => {
    let state = top30StartLevel(emptyTop30MethodState(), "verb-1", 42);
    expect(state.matchSession?.phase).toBe("intro");
    expect(top30BeginMatch(state).matchSession?.phase).toBe("intro");
    expect(top30PlaySwap(state, { row: 0, col: 0 }, { row: 0, col: 1 }).valid).toBe(false);
    // anchor + pattern (no grade), then first build step graded wrong.
    state = top30AdvanceTeach(state, null);
    state = top30AdvanceTeach(state, null);
    expect(top30CurrentTeachStep(state)?.stage).toBe("build");
    const wrongId = top30CurrentTeachStep(state)?.id;
    state = top30RevealTeach(state);
    state = top30AdvanceTeach(state, false);
    const queueIds = state.matchSession?.teachQueue.map((step) => step.id) ?? [];
    const retryIndex = queueIds.findIndex((id) => id.startsWith(`${wrongId}-retry`));
    expect(retryIndex).toBe(state.matchSession!.teachIndex + 1);
    expect(state.reviewVerbIds).toContain("etre");
    const done = finishTeaching(state);
    expect(done.matchSession?.phase).toBe("board");
  });


  it("no sentence is repeated inside one verb session", () => {
    for (const verb of top30Verbs) {
      const steps = top30VerbTeachSteps(verb, 3);
      const answers = steps
        .filter((step) => !["pattern", "hide"].includes(step.stage))
        .map((step) => step.answerFr);
      expect(new Set(answers).size, verb.id).toBe(answers.length);
      const prompts = steps.map((step) => `${step.stage}:${step.promptFr}`);
      expect(new Set(prompts).size, verb.id).toBe(prompts.length);
    }
  });

  it("each group scenario uses all five verbs twice, varied pronouns and tenses", () => {
    expect(TOP30_SCENARIOS).toHaveLength(6);
    TOP30_SCENARIOS.forEach((scenario, groupIndex) => {
      expect(scenario.lines.length, `group ${groupIndex}`).toBeGreaterThanOrEqual(10);
      expect(scenario.lines.length, `group ${groupIndex}`).toBeLessThanOrEqual(15);
      const groupVerbIds = TOP30_GROUPS[groupIndex].verbs.map((verb) => verb.id);
      for (const verbId of groupVerbIds) {
        expect(
          scenario.lines.filter((line) => line.verbId === verbId).length,
          `${groupIndex}:${verbId}`,
        ).toBeGreaterThanOrEqual(2);
      }
      expect(new Set(scenario.lines.map((line) => line.pronoun)).size).toBeGreaterThanOrEqual(4);
      expect(new Set(scenario.lines.map((line) => line.tense)).size).toBe(4);
      const answers = scenario.lines.map((line) => line.answerFr);
      expect(new Set(answers).size).toBe(answers.length);
      if (groupIndex > 0) {
        const earlier = scenario.lines.filter((line) => !groupVerbIds.includes(line.verbId));
        expect(earlier.length, `interleave ${groupIndex}`).toBeGreaterThanOrEqual(2);
      }
    });
  });

  it("boss teaching is the scenario, and next group stays locked until it is passed", () => {
    const steps = top30MixedTeachSteps(TOP30_GROUPS[0].verbs.map((verb) => verb.id));
    expect(steps.filter((step) => step.stage === "useIt")).toHaveLength(12);
    expect(steps.at(-1)?.stage).toBe("ready");
    let state = emptyTop30MethodState();
    for (const nodeId of ["verb-1", "verb-2", "verb-3", "verb-4", "verb-5"]) {
      state = playLevel(startLevel(nodeId, state, 200 + state.unlockedNode));
      expect(state.matchSession?.phase, nodeId).toBe("won");
    }
    // verb-6 (next group) is still locked: the scenario boss comes first.
    expect(top30StartLevel(state, "verb-6", 1).matchSession?.nodeId).not.toBe("verb-6");
    const boss = playLevel(startLevel("boss-1", state, 5150));
    expect(boss.matchSession?.phase).toBe("won");
    expect(boss.unlockedNode).toBeGreaterThanOrEqual(6);
  });

  it("wrong flip returns in a fresh sentence, not the same line", () => {
    let state = top30StartLevel(emptyTop30MethodState(), "verb-1", 42);
    let guard = 0;
    while (top30CurrentTeachStep(state)?.stage !== "flip" && guard < 30) {
      const step = top30CurrentTeachStep(state);
      if (!step) break;
      const noGrade = ["anchor", "pattern", "ready"].includes(step.stage);
      if (!noGrade) state = top30RevealTeach(state);
      state = top30AdvanceTeach(state, noGrade ? null : true);
      guard += 1;
    }
    const flip = top30CurrentTeachStep(state);
    expect(flip?.stage).toBe("flip");
    state = top30RevealTeach(state);
    state = top30AdvanceTeach(state, false);
    const retry = state.matchSession?.teachQueue.find((step) => step.id.startsWith(`${flip?.id}-retry`));
    expect(retry).toBeTruthy();
    expect(retry?.answerFr).not.toBe(flip?.answerFr);
    expect(retry?.promptFr).not.toBe(flip?.promptFr);
  });

  it("surprise gift tile pays coins and a bonus move when cleared", () => {
    const state = startLevel("verb-1", emptyTop30MethodState(), 42);
    const session = state.matchSession!;
    const outcome = top30UseBlast(state, session.bonusPos);
    expect(outcome.bonusEarned).toBe(true);
    expect(outcome.state.coins).toBe(state.coins + 10);
    expect(outcome.state.matchSession?.movesLeft).toBe(session.movesLeft + 1);
    expect(outcome.state.matchSession?.bonusPos).toBeTruthy();
  });

  it("later levels interleave the previous verb", () => {
    const steps = top30VerbTeachSteps(verbById.avoir, 2);
    expect(steps.some((step) => step.verbId === "etre" && step.stage === "flip")).toBe(true);
  });
});

describe("match-3 UI source guarantees", () => {
  const component = readFileSync(new URL("../components/Top30Method.tsx", import.meta.url), "utf8");
  const verbMaster = readFileSync(new URL("../components/VerbMaster.tsx", import.meta.url), "utf8");
  const sound = readFileSync(new URL("../lib/top30-sound.ts", import.meta.url), "utf8");
  const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");

  it("level select matches the reference: banner, wooden tiles, stars, locks, pagination", () => {
    for (const needle of [
      "اختار المستوى", "Select Level", "m3-banner", "m3-wood-tile",
      "m3-level-stars", "LockIcon", "m3-arrow", "m3-dot",
      "TOP30_LEVELS_PER_PAGE", "is-current", "is-locked", "is-boss",
    ]) {
      expect(component, needle).toContain(needle);
    }
    expect(verbMaster).toContain("Top30LevelSelect");
    expect(verbMaster).toContain("Top30MatchGame");
    expect(verbMaster).toContain("Top 30 — 4 temps");
  });

  it("board matches the reference: grass HUD, star progress, chest, cream tiles, wood power bar", () => {
    for (const needle of [
      "m3-grass-hud", "m3-star-track", "m3-star-fill", "ChestIcon",
      "m3-board", "m3-tile", "Top30CropArt", "m3-wood-bar", "m3-power",
      "m3-power-count", "m3-combo-text", "m3-particle", "is-clearing", "is-new",
      "onPointerDown", "onPointerUp",
    ]) {
      expect(component, needle).toContain(needle);
    }
    for (const kind of ["tomato", "melon", "eggplant", "pumpkin", "carrot", "corn", "berry"]) {
      expect(component, kind).toContain(`case "${kind}"`);
    }
  });

  it("pause, chest, win, lose, shop and mission overlays are all wired", () => {
    for (const needle of [
      "top30RestartMatch", "top30ClaimChest", "top30ContinueWithCoins",
      "top30BuyPowerup", "top30UseUndo", "top30UseHint", "top30UseShuffle",
      "top30UseBlast", "MissionCard", "TeachCard", "VoiceRecorder",
      "قلت الجواب بصوت عالي", "عرفتها", "باقي صعيبة",
    ]) {
      expect(component, needle).toContain(needle);
    }
  });

  it("no typing, no TTS, no speech recognition; generated game SFX only", () => {
    expect(component).not.toContain("<input");
    expect(component).not.toContain("<textarea");
    expect(component).not.toContain("speechSynthesis");
    expect(component).not.toContain("SpeechRecognition");
    expect(sound).not.toContain("speechSynthesis");
    expect(sound).not.toContain("SpeechRecognition");
    for (const kind of ["swap", "pop", "match", "combo", "power", "win", "lose", "coin", "cascade", "special", "chest", "character", "blip", "bonus"]) {
      expect(sound, kind).toContain(`case "${kind}"`);
    }
    expect(component).toContain("loadTop30SoundMuted");
    for (const needle of [
      "startTop30Ambience", "stopTop30Ambience", "top30Haptic",
      "useFarmAmbience", "m3-combo-meter", "m3-float-reward",
      "is-bonus", "is-charging", "m3-confetti", "m3-collection-card",
    ]) {
      expect(component + css, needle).toContain(needle);
    }
    expect(sound).toContain("navigator.vibrate");
    expect(sound).toContain("prefers-reduced-motion");
  });

  it("old rejected farm/monster surfaces are gone from the Top 30 UI", () => {
    for (const banned of [
      "Top30FarmMap", "Top30FarmShop", "Top30MethodSession",
      "لعبة مزرعة الأفعال السعيدة", "كمل المغامرة", "monster", "Monster",
      "battle", "Battle",
    ]) {
      expect(component, banned).not.toContain(banned);
      expect(verbMaster, banned).not.toContain(banned);
    }
  });


  it("phone board fits one viewport: fixed game screen, height-aware tiles, nav reserved", () => {
    for (const needle of [
      "m3-game-screen", "m3-shell--game", "m3-hud-chips", "m3-board-hint",
      "m3-power-label", "document.body.style.overflow",
    ]) {
      expect(component, needle).toContain(needle);
    }
    for (const needle of [
      ".m3-game-screen", "height: 100dvh", "position: fixed",
      "padding-bottom: calc(var(--bottom-nav-h, 56px) + env(safe-area-inset-bottom))",
      "padding-top: env(safe-area-inset-top)",
      ".m3-shell--game", "display: flex; flex-direction: column",
      "container-type: size",
      "width: min(100cqw, calc((100cqh - 30px) * 7 / 8), 470px)",
      "aspect-ratio: 7 / 8",
      "grid-template-rows: repeat(8, minmax(0, 1fr))",
      "touch-action: none",
      "@media (max-height: 740px)",
      "@media (max-width: 380px)",
    ]) {
      expect(css, needle).toContain(needle);
    }
  });

  it("teach, mission and shop cards scroll internally with sticky actions", () => {
    for (const needle of [
      "m3-teach-card", "m3-teach-actions", "m3-mission-card",
      "m3-card-actions", "m3-overlay-fixed", "m3-level-select",
    ]) {
      expect(component, needle).toContain(needle);
    }
    for (const needle of [
      ".m3-card", "max-height: 100%", "overflow-y: auto",
      "overscroll-behavior: contain", ".m3-teach-actions",
      "position: sticky", ".m3-overlay-fixed",
      "clamp(42px, 13vw, 60px)",
    ]) {
      expect(css, needle).toContain(needle);
    }
  });

  it("animations respect reduced motion", () => {
    expect(css).toContain("prefers-reduced-motion");
    expect(css).toContain(".m3-tile.is-clearing");
    expect(component).toContain("reducedMotion()");
  });

  it("level node helper resolves ids", () => {
    expect(top30LevelNode("verb-30")?.verbId).toBe("arriver");
    expect(top30LevelNode("boss-6")?.groupIndex).toBe(5);
    expect(top30LevelNode("nope")).toBeNull();
  });
});
