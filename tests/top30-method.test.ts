import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { top30Verbs, verbById } from "../data/verb-master";
import {
  TOP30_PHRASES,
  TOP30_PHRASE_CONTEXT_LABELS,
  top30PhrasesForVerb,
} from "../data/top30-phrases";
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
  top30AnswerMission,
  top30AnswerTeach,
  top30CurrentTeachStep,
  top30PatternNote,
  top30TenseChunk,
  top30VerbTeachSteps,
  top30AttemptSwap,
  top30BeginMatch,
  top30BossMissions,
  top30BuyPowerup,
  top30ClaimChest,
  top30ContinueAfterMission,
  top30ChooseMissionReward,
  top30ClaimChestChoice,
  top30StarThresholds,
  top30GrowthStage,
  top30LevelStakes,
  top30DailyQuest,
  top30PlantMysterySeed,
  top30RevealMysterySeed,
  buyTop30ShopItem,
  top30NextShopUnlock,
  TOP30_FARM_FRIENDS,
  top30ContinueWithCoins,
  top30CurrentMission,
  top30CurrentNodeIndex,
  top30DarijaMeaning,
  top30FindMatches,
  top30FindValidMove,
  top30GenerateBoard,
  top30LevelNode,
  top30MethodCounts,
  top30PlaySwap,
  top30PresentLadder,
  top30PronounForm,
  top30ResolveBoard,
  top30RestartMatch,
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
  top30DueVerbIds,
  top30ExitMatch,
  top30SetBuiltTiles,
  isTop30VerbLearned,
  emptyEvidence,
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
    if (step.choices?.length || step.tiles?.length) {
      next = top30AnswerTeach(next, step.correctChoice ?? "");
    }
    next = top30AdvanceTeach(next);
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
  const mission = top30CurrentMission(state);
  if (!mission) return state;
  const selected = known
    ? mission.correctChoice ?? ""
    : mission.tiles?.length
      ? [...mission.tiles].reverse().join(" ")
      : mission.choices?.find((choice) => choice !== mission.correctChoice) ?? "wrong";
  const next = top30AnswerMission(state, selected, 1_700_000_000_000);
  if (next.matchSession?.missionRewardPending) return top30ChooseMissionReward(next, "move");
  return top30ContinueAfterMission(next);
}

/** Play a whole level with valid moves and objective mission answers. */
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
  it("each verb level has 4 short objective daily-phrase missions", () => {
    for (const verb of top30Verbs) {
      const levelNumber = top30Verbs.indexOf(verb) + 1;
      const missions = top30VerbMissions(verb, levelNumber);
      expect(missions).toHaveLength(4);
      expect(new Set(missions.map((mission) => mission.drill))).toEqual(new Set([
        "meaningMatch", "formChoice", "buildPhrase", "tenseTransform",
      ]));
      expect(new Set(missions.map((mission) => mission.phraseId)).size).toBe(4);
      expect(new Set(missions.map((mission) => mission.promptFr)).size).toBe(4);
      for (const mission of missions) {
        expect(mission.correctChoice, mission.id).toBeTruthy();
        expect(mission.explanationDarija).toMatch(/[\u0600-\u06FF]/);
        expect(mission.translationDarija).toMatch(/[\u0600-\u06FF]/);
        expect(mission.translationEnglish?.length).toBeGreaterThan(3);
        if (mission.tiles?.length) {
          expect(mission.tiles.join(" ")).not.toBe(mission.correctChoice);
          // Chunk tiles + one distractor chunk: correct phrase is buildable.
          expect(mission.tiles.length).toBeGreaterThan(2);
        } else {
          expect(mission.choices).toContain(mission.correctChoice);
          expect(new Set(mission.choices).size).toBe(mission.choices?.length);
        }
      }
    }
  });

  it("boss board missions are three objective reviews, no repeats", () => {
    const missions = top30BossMissions(TOP30_GROUPS[0].verbs.map((v) => v.id), 42);
    expect(missions).toHaveLength(3);
    expect(new Set(missions.map((mission) => mission.id)).size).toBe(3);
    expect(new Set(missions.map((mission) => mission.promptFr)).size).toBe(3);
    for (const mission of missions) expect(mission.choices).toContain(mission.correctChoice);
  });

  it("a mission pauses the board every two moves and is checked by the app", () => {
    let state = startLevel("verb-1");
    state = playOneMove(state);
    expect(state.matchSession?.phase).toBe("board");
    state = playOneMove(state);
    expect(state.matchSession?.phase).toBe("mission");
    const mission = top30CurrentMission(state)!;
    const movesBefore = state.matchSession!.movesLeft;
    const coinsBefore = state.coins;
    state = top30AnswerMission(state, mission.correctChoice ?? "", 1_700_000_000_000);
    expect(state.matchSession?.missionFeedback?.known).toBe(true);
    expect(state.matchSession?.missionFeedback?.selected).toBe(mission.correctChoice);
    expect(state.matchSession?.movesLeft).toBe(movesBefore);
    expect(state.coins).toBeGreaterThan(coinsBefore);
    expect(state.matchSession?.missionRewardPending).toBe(true);
    state = top30ContinueAfterMission(state);
    expect(state.matchSession?.phase).toBe("mission"); // reward choice first
    state = top30ChooseMissionReward(state, "move");
    expect(state.matchSession?.phase).toBe("board");
    expect(state.matchSession?.missionsDone).toBe(1);
    expect(state.matchSession?.movesLeft).toBe(movesBefore + 1);
  });

  it("wrong mission returns later in a fresh phrase and joins review", () => {
    let state = startLevel("verb-1");
    state = playOneMove(playOneMove(state));
    const mission = top30CurrentMission(state)!;
    const totalBefore = state.matchSession!.missions.length;
    const wrong = mission.choices?.find((choice) => choice !== mission.correctChoice) ?? "wrong";
    state = top30AnswerMission(state, wrong, 1_700_000_000_000);
    expect(state.matchSession?.missionFeedback?.known).toBe(false);
    expect(state.matchSession?.missionFeedback?.returnsLater).toBe(true);
    expect(state.matchSession?.missions.length).toBe(totalBefore + 1);
    const retry = state.matchSession!.missions.find((item) => item.id.startsWith("mission-retry-"));
    expect(retry?.phraseId).not.toBe(mission.phraseId);
    expect(retry?.promptFr).not.toBe(mission.promptFr);
    expect(state.reviewVerbIds).toContain(mission.verbId);
    const xpBefore = state.totalXp;
    state = top30ContinueAfterMission(state);
    // Board does not resume until the fresh-phrase retry is correct.
    expect(state.matchSession?.phase).toBe("mission");
    expect(state.matchSession?.missionsDone).toBe(0);
    expect(state.totalXp).toBe(xpBefore);
    const retryMission = top30CurrentMission(state)!;
    expect(retryMission.phraseId).not.toBe(mission.phraseId);
    state = top30AnswerMission(state, retryMission.correctChoice ?? "");
    state = top30ChooseMissionReward(state, "special");
    expect(state.matchSession?.phase).toBe("board");
    expect(state.matchSession?.missionsDone).toBe(1);
  });
});

describe("win, lose, stars, chest, continue", () => {
  it("playing level 1 well wins, earns stars, unlocks level 2 and learns (not masters) être", () => {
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
    expect(isTop30VerbLearned(evidence)).toBe(true);
    expect(isTop30VerbMastered(won, "etre")).toBe(false);
    expect(won.harvestedVerbIds).toContain("etre");
  });

  it("chest choice reveals one of three slots and pays only the chosen slot once", () => {
    const won = playLevel(startLevel("verb-1"));
    expect(won.matchSession?.chestChoices).toHaveLength(3);
    const choice = won.matchSession!.chestChoices[1];
    const coinsBefore = won.coins;
    const claimed = top30ClaimChestChoice(won, 1);
    expect(claimed.matchSession?.chestClaimed).toBe(true);
    expect(claimed.matchSession?.chestRevealed).toContain(1);
    expect(claimed.coins).toBe(coinsBefore + choice.coins);
    if (choice.powerup) expect(claimed.powerups[choice.powerup]).toBe(won.powerups[choice.powerup] + 1);
    const again = top30ClaimChestChoice(claimed, 2);
    expect(again.coins).toBe(claimed.coins);
    expect(top30StarThresholds(won.matchSession!).three).toBeGreaterThan(top30StarThresholds(won.matchSession!).one);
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
    expect(boss.matchSession?.missions).toHaveLength(3);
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
    const mission = top30CurrentMission(state)!;
    state = top30AnswerMission(state, mission.correctChoice ?? "");
    const parsed = parseTop30MethodState(JSON.parse(JSON.stringify(state)));
    expect(parsed.version).toBe(8);
    expect(JSON.parse(JSON.stringify(parsed.matchSession))).toEqual(JSON.parse(JSON.stringify(state.matchSession)));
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

  it("migrates v4 progress but resets speaking evidence: no false objective mastery", () => {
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
    expect(parsed.version).toBe(8);
    expect(parsed.totalXp).toBe(1234);
    expect(parsed.coins).toBe(321);
    expect(parsed.streakDays).toBe(4);
    expect(parsed.decorations).toEqual(["flowers"]);
    expect(parsed.levelStars["verb-1"]).toBe(2);
    expect(parsed.levelStars["boss-1"]).toBe(2);
    expect(parsed.unlockedNode).toBeGreaterThanOrEqual(6);
    expect(parsed.powerups.hint).toBe(3 + 2);
    expect(isTop30VerbMastered(parsed, "etre")).toBe(false);
    expect(isTop30VerbMastered(parsed, "avoir")).toBe(false);
    expect(parsed.harvestedVerbIds).toEqual(expect.arrayContaining(["etre", "avoir", "aller", "faire", "pouvoir"]));
    expect(parsed.evidence).toEqual({});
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
    expect(v1.version).toBe(8);
    expect(evidenceFor(v1, "etre").pronouns.je).toBeUndefined();
    expect(nonJePronounCount(evidenceFor(v1, "etre"))).toBe(0);
    expect(isTop30VerbMastered(v1, "etre")).toBe(false);
    for (const junk of [null, undefined, 42, "x", [], { version: 99 }, { version: 6, matchSession: { board: "no" } }]) {
      const parsed = parseTop30MethodState(junk);
      expect(parsed.version).toBe(8);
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
          ...emptyEvidence(),
          meaningToVerb: true, verbToMeaning: true,
          production: true, useIt: true, correct: 5, wrong: 0,
          lastAt: now - 4 * 86400000, nextRecallAt: now - 86400000, recallStage: 1,
        },
      },
    };
    expect(top30WiltingVerbIds(state, now)).toContain("etre");
  });
});


describe("learning-first verb pedagogy", () => {
  it("every verb has a short objective queue: phrase, pattern, teaser, varied drills, no ready card", () => {
    for (const verb of top30Verbs) {
      const steps = top30VerbTeachSteps(verb, 1);
      expect(steps.length, verb.id).toBeLessThanOrEqual(8);
      expect(steps[0].stage, verb.id).toBe("anchor");
      expect(steps[0].phraseId, verb.id).toBeTruthy();
      expect(steps[0].translationDarija, verb.id).toMatch(/[\u0600-\u06FF]/);
      expect(steps[1].stage, verb.id).toBe("pattern");
      expect(steps.some((step) => step.stage === "boardTeaser"), verb.id).toBe(true);
      expect(steps.some((step) => step.stage === "ready"), verb.id).toBe(false);
      const drills = steps.map((step) => step.drill).filter(Boolean);
      for (const drill of [
        "buildPhrase", "meaningMatch", "dialogueReply",
        "pronounFlip", "tenseTransform",
      ]) {
        expect(drills, `${verb.id}:${drill}`).toContain(drill);
      }
      const pronouns = new Set(steps.map((step) => step.pronoun).filter(Boolean));
      for (const mission of top30VerbMissions(verb, 1, 42)) {
        if (mission.pronoun) pronouns.add(mission.pronoun);
      }
      expect(pronouns, verb.id).toEqual(new Set(TOP30_PRONOUNS.map((pronoun) => pronoun.id)));
      const tenses = new Set(steps.map((step) => step.tense).filter(Boolean));
      expect(tenses.has("present"), verb.id).toBe(true);
      expect([...tenses].some((tense) => tense !== "present"), verb.id).toBe(true);
      for (const step of steps.filter((item) => item.choices?.length || item.tiles?.length)) {
        expect(step.correctChoice, step.id).toBeTruthy();
        expect(step.explanationDarija, step.id).toMatch(/[\u0600-\u06FF]/);
        if (step.choices?.length) expect(step.choices).toContain(step.correctChoice);
      }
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

  it("board stays locked until teaching finishes; wrong answer returns in a fresh phrase", () => {
    let state = top30StartLevel(emptyTop30MethodState(), "verb-1", 42);
    expect(state.matchSession?.phase).toBe("intro");
    expect(top30BeginMatch(state).matchSession?.phase).toBe("intro");
    expect(top30PlaySwap(state, { row: 0, col: 0 }, { row: 0, col: 1 }).valid).toBe(false);
    state = top30AdvanceTeach(state);
    expect(top30CurrentTeachStep(state)?.stage).toBe("pattern");
    state = top30AdvanceTeach(state);
    const step = top30CurrentTeachStep(state)!;
    expect(step.choices?.length || step.tiles?.length).toBeGreaterThan(1);
    // Cannot advance before answering.
    expect(top30AdvanceTeach(state).matchSession?.teachIndex).toBe(state.matchSession?.teachIndex);
    const wrong = step.choices?.find((choice) => choice !== step.correctChoice) ?? "wrong";
    state = top30AnswerTeach(state, wrong);
    expect(state.matchSession?.teachFeedback?.known).toBe(false);
    expect(state.matchSession?.teachFeedback?.correctChoice).toBe(step.correctChoice);
    const retry = state.matchSession?.teachQueue.find((item) => item.id.includes("retry") || item.phraseId !== step.phraseId && item.attempts > 0);
    expect(retry?.phraseId).not.toBe(step.phraseId);
    expect(state.reviewVerbIds).toContain("etre");
    state = top30AdvanceTeach(state);
    const done = finishTeaching(state);
    expect(done.matchSession?.phase).toBe("board");
  });

  it("no phrase or prompt is repeated inside one verb session", () => {
    for (const verb of top30Verbs) {
      const steps = top30VerbTeachSteps(verb, 3);
      const phraseIds = steps.map((step) => step.phraseId).filter(Boolean);
      // Ready reuses the future phrase only as a summary label, not a drill.
      const drillPhraseIds = steps
        .filter((step) => step.choices?.length || step.tiles?.length)
        .map((step) => step.phraseId)
        .filter(Boolean);
      expect(new Set(drillPhraseIds).size, verb.id).toBe(drillPhraseIds.length);
      expect(phraseIds.length, verb.id).toBeGreaterThanOrEqual(6);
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
    expect(steps.filter((step) => step.drill === "scenarioReply")).toHaveLength(10);
    for (const step of steps.filter((item) => item.drill === "scenarioReply")) {
      expect(step.choices).toContain(step.correctChoice);
      expect(step.correctChoice).toBe(step.answerFr);
    }
    expect(new Set(steps.map((step) => step.answerFr)).size).toBe(steps.length);
    expect(steps.some((step) => step.stage === "ready")).toBe(false);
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

  it("wrong flip returns in a fresh phrase, not the same line", () => {
    let state = top30StartLevel(emptyTop30MethodState(), "verb-1", 42);
    let guard = 0;
    while (top30CurrentTeachStep(state)?.drill !== "pronounFlip" && guard < 30) {
      const step = top30CurrentTeachStep(state);
      if (!step) break;
      if (step.choices?.length || step.tiles?.length) {
        state = top30AnswerTeach(state, step.correctChoice ?? "");
      }
      state = top30AdvanceTeach(state);
      guard += 1;
    }
    const flip = top30CurrentTeachStep(state)!;
    expect(flip.drill).toBe("pronounFlip");
    const wrong = flip.choices?.find((choice) => choice !== flip.correctChoice) ?? "wrong";
    state = top30AnswerTeach(state, wrong);
    const retry = state.matchSession?.teachQueue.find((step) => step.attempts > 0);
    expect(retry).toBeTruthy();
    expect(retry?.phraseId).not.toBe(flip.phraseId);
    expect(retry?.promptFr).not.toBe(flip.promptFr);
  });

  it("event tile pays its bonus when cleared and replants", () => {
    const base = startLevel("verb-1", emptyTop30MethodState(), 42);
    const session = base.matchSession!;
    const board = session.board.map((row) => row.map((tile) => ({ ...tile })));
    board[session.bonusPos.row][session.bonusPos.col] = {
      ...board[session.bonusPos.row][session.bonusPos.col], event: "gift" as const,
    };
    const state = { ...base, matchSession: { ...session, board, eventKind: "gift" as const } };
    const outcome = top30UseBlast(state, session.bonusPos);
    expect(outcome.bonusEarned).toBe(true);
    expect(outcome.state.coins).toBe(state.coins); // pending until win
    expect(outcome.state.matchSession?.pendingBoardCoins).toBeGreaterThanOrEqual(15);
    expect(outcome.state.matchSession?.movesLeft).toBe(session.movesLeft + 1);
    expect(outcome.state.matchSession?.bonusPos).toBeTruthy();
    expect(outcome.state.matchSession?.board.flat().some((tile) => tile.event)).toBe(true);
    expect(outcome.state.matchSession?.board.flat().some((tile) => tile.phraseForm)).toBe(true);
  });

  it("later scenarios interleave earlier verbs", () => {
    const steps = top30MixedTeachSteps(TOP30_GROUPS[1].verbs.map((verb) => verb.id), 7);
    const groupIds = TOP30_GROUPS[1].verbs.map((verb) => verb.id);
    expect(steps.some((step) => !groupIds.includes(step.verbId))).toBe(true);
  });
});

describe("match-3 UI source guarantees", () => {
  const component = readFileSync(new URL("../components/Top30Method.tsx", import.meta.url), "utf8");
  const verbMaster = readFileSync(new URL("../components/VerbMaster.tsx", import.meta.url), "utf8");
  const sound = readFileSync(new URL("../lib/top30-sound.ts", import.meta.url), "utf8");
  const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");

  it("level select is a winding farm world: path, plots, barn, locks, daily hooks", () => {
    for (const needle of [
      "m3-banner", "m3-wood-tile",
      "m3-level-stars", "LockIcon",
      "is-current", "is-locked", "is-boss",
      "top30DailyQuest", "top30PlantMysterySeed", "top30NextShopUnlock",
      "personalName", "top30LevelStakes",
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
      "top30UseBlast", "MissionCard", "TeachCard", "ObjectiveAnswer",
      "top30AnswerTeach", "top30AnswerMission", "اختار الجواب الصحيح",
    ]) {
      expect(component, needle).toContain(needle);
    }
  });

  it("no speaking, recording, self-grade, typing, TTS or speech recognition in Top 30 game", () => {
    for (const banned of [
      "VoiceRecorder", "🎤", "بصوت عالي", "عرفتها", "باقي صعيبة",
      "Say the", "aloud", "grade yourself", "top30RevealTeach",
      "top30RevealMission", "top30GradeMission",
    ]) {
      expect(component, banned).not.toContain(banned);
    }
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
      "width: min(100cqw, calc((100cqh - 42px) * 7 / 8), 470px)",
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
      "m3-level-actions", "m3-overlay-fixed", "m3-level-select",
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

  it("daily-life phrase bank covers all verbs, contexts, pronouns and tenses", () => {
    expect(TOP30_PHRASES).toHaveLength(360);
    expect(new Set(TOP30_PHRASES.map((phrase) => phrase.fr)).size).toBe(360);
    expect(new Set(TOP30_PHRASES.map((phrase) => phrase.id)).size).toBe(360);
    expect(new Set(TOP30_PHRASES.map((phrase) => phrase.context)))
      .toEqual(new Set(Object.keys(TOP30_PHRASE_CONTEXT_LABELS)));
    for (const verb of top30Verbs) {
      const phrases = top30PhrasesForVerb(verb.id);
      expect(phrases, verb.id).toHaveLength(12);
      expect(new Set(phrases.map((phrase) => phrase.pronoun)), verb.id)
        .toEqual(new Set(TOP30_PRONOUNS.map((pronoun) => pronoun.id)));
      expect(phrases.filter((phrase) => phrase.kind === "core" && phrase.tense === "present"), verb.id).toHaveLength(6);
      expect(phrases.filter((phrase) => phrase.kind === "transfer"), verb.id).toHaveLength(4);
      expect(new Set(phrases.map((phrase) => phrase.tense)), verb.id).toEqual(new Set(TOP30_TENSES));
      expect(phrases.some((phrase) => ["imparfait", "passeCompose"].includes(phrase.tense)), verb.id).toBe(true);
      expect(phrases.some((phrase) => phrase.tense === "futurSimple"), verb.id).toBe(true);
      for (const phrase of phrases) {
        expect(phrase.fr, phrase.id).toContain(phrase.form);
        expect(phrase.darija, phrase.id).toMatch(/[\u0600-\u06FF]/);
        expect(phrase.darija, phrase.id).not.toMatch(/[A-Za-z]/);
        expect(phrase.english.length, phrase.id).toBeGreaterThan(5);
        expect(phrase.fr, phrase.id).not.toMatch(/Dans le train, nous sommes à la maison/);
      }
    }
  });

  it("board goal crop exists on the board and in refills; level actions stay visible", () => {
    for (const seed of [1, 2, 3, 42, 99, 12345]) {
      const state = top30StartLevel(emptyTop30MethodState(), "verb-1", seed);
      const session = state.matchSession!;
      expect(session.board.flat().some((tile) => tile.kind === session.targetKind)).toBe(true);
      expect(session.targetKind).not.toBe("corn");
      expect(session.movesTotal).toBe(12);
      expect(session.missions).toHaveLength(4);
    }
    expect(component).toContain("m3-level-actions");
    expect(component).toContain("مهرجان: محادثة");
    expect(component).toContain("كمل المستوى الحالي");
    expect(css).toContain(".m3-level-actions");
    expect(css).toContain("position: sticky");
    // Objective choices: dark text on cream, white on dark green/brown.
    expect(component).toContain("bg-[#FFF7E0] text-[#451A03]");
    expect(component).toContain("bg-[#365314] text-white");
    expect(component).toContain("bg-[#7C2D12] text-white");
  });
});

describe("upgrade plan integrity", () => {
  it("seeded replay changes phrase/choice order; no bare infinitive distractor", () => {
    const a = top30VerbTeachSteps(verbById.etre, 1, 111);
    const b = top30VerbTeachSteps(verbById.etre, 1, 999);
    expect(a.map((step) => step.id)).not.toEqual(b.map((step) => step.id));
    for (const verb of top30Verbs) {
      for (const step of top30VerbTeachSteps(verb, 1, 123)) {
        if (step.drill === "formChoice") expect(step.choices).not.toContain(verb.infinitive);
        if (step.choices?.length) {
          expect(new Set(step.choices).size).toBe(step.choices.length);
          expect(step.choices).toContain(step.correctChoice);
        }
      }
    }
  });

  it("flip keeps same complement; dialogue has interlocutor; build has meaning", () => {
    for (const verb of top30Verbs) {
      const steps = top30VerbTeachSteps(verb, 1, 55);
      const flip = steps.find((step) => step.drill === "pronounFlip")!;
      expect(flip.sourceFr).toBeTruthy();
      if (verb.complement) {
        expect(flip.answerFr).toContain(verb.complement);
        expect(flip.sourceFr).toContain(verb.complement);
      }
      const dialogue = steps.find((step) => step.drill === "dialogueReply")!;
      expect(dialogue.interlocutorFr).toContain("—");
      expect(dialogue.promptDarija).toMatch(/[\u0600-\u06FF]/);
      const build = steps.find((step) => step.drill === "buildPhrase")!;
      expect(build.promptDarija).toMatch(/[\u0600-\u06FF]/);
      expect(build.tiles!.length).toBeGreaterThan(2);
    }
  });

  it("wrong answers never advance XP/missions; exit and built tiles persist", () => {
    let state = top30StartLevel(emptyTop30MethodState(), "verb-1", 42);
    state = top30SetBuiltTiles(state, [2, 0]);
    const parsed = parseTop30MethodState(JSON.parse(JSON.stringify(state)));
    expect(parsed.matchSession?.builtTileIndexes).toEqual([2, 0]);
    expect(top30ExitMatch(state).matchSession).toBeNull();
    const xp = state.totalXp;
    state = top30AdvanceTeach(state);
    const step = top30CurrentTeachStep(state)!;
    const wrong = step.choices?.find((choice) => choice !== step.correctChoice) ?? "wrong";
    state = top30AnswerTeach(state, wrong, 1_700_000_000_000);
    expect(state.totalXp).toBe(xp);
    expect(evidenceFor(state, "etre").confidence).toBe(0);
  });

  it("mastery needs delayed review across two days; due review surfaces first", () => {
    const won = playLevel(startLevel("verb-1"));
    expect(isTop30VerbMastered(won, "etre")).toBe(false);
    expect(top30DueVerbIds({ ...won, reviewVerbIds: ["etre"] })).toContain("etre");
    const evidence = evidenceFor(won, "etre");
    expect(evidence.sessionDays.length).toBeGreaterThanOrEqual(1);
    expect(evidence.delayedReviewAt).toBeNull();
  });

  it("chest cannot be farmed by replaying the same star level", () => {
    const won = playLevel(startLevel("verb-1"));
    const claimed = top30ClaimChest(won);
    const replay = {
      ...claimed,
      matchSession: { ...claimed.matchSession!, phase: "won" as const, chestClaimed: false },
    };
    const again = top30ClaimChest(replay);
    expect(again.coins).toBe(claimed.coins);
    expect(again.matchSession?.chestClaimed).toBe(true);
  });

  it("board is 12 moves/4 missions, boss 14 moves/3 missions, scenario 10", () => {
    const verb = top30StartLevel(emptyTop30MethodState(), "verb-1", 42).matchSession!;
    expect(verb.movesTotal).toBe(12);
    expect(verb.missionsTarget).toBe(4);
    expect(verb.teachQueue.length).toBeLessThanOrEqual(8);
    const bossState = { ...emptyTop30MethodState(), unlockedNode: 5 };
    const boss = top30StartLevel(bossState, "boss-1", 42).matchSession!;
    expect(boss.movesTotal).toBe(14);
    expect(boss.missionsTarget).toBe(3);
    expect(boss.teachQueue.filter((step) => step.drill === "scenarioReply")).toHaveLength(10);
  });

  it("phrase bank transfer metadata and both past tenses", () => {
    for (const verb of top30Verbs) {
      const phrases = top30PhrasesForVerb(verb.id);
      expect(phrases.some((phrase) => phrase.tense === "imparfait"), verb.id).toBe(true);
      expect(phrases.some((phrase) => phrase.tense === "passeCompose"), verb.id).toBe(true);
      for (const phrase of phrases) {
        expect(phrase.register).toBeTruthy();
        expect(phrase.speechAct).toBeTruthy();
        expect(phrase.frequency).toBeTruthy();
        expect(phrase.difficulty).toBeTruthy();
        expect(phrase.fr).toContain(phrase.chunk);
        expect(phrase.sayOrHear).toBeTruthy();
      }
    }
  });

  it("parser repairs teachIndex/targetKind/choices", () => {
    const state = top30StartLevel(emptyTop30MethodState(), "verb-1", 42);
    const raw = JSON.parse(JSON.stringify(state));
    raw.matchSession.teachIndex = 999;
    raw.matchSession.targetKind = "corn";
    raw.matchSession.kindCount = 5;
    raw.matchSession.missions[0].choices = ["x"];
    const parsed = parseTop30MethodState(raw);
    expect(parsed.matchSession!.teachIndex).toBeLessThanOrEqual(parsed.matchSession!.teachQueue.length);
    expect(parsed.matchSession!.targetKind).not.toBe("corn");
    expect(parsed.matchSession!.missions[0].choices).toContain(parsed.matchSession!.missions[0].correctChoice);
  });
});

describe("fun upgrade", () => {
  it("named friends, stakes and growth stages", () => {
    const names = Object.values(TOP30_FARM_FRIENDS).map((friend) => friend.personalName);
    expect(new Set(names).size).toBe(30);
    expect(top30LevelStakes("etre").francais.length).toBeGreaterThan(10);
    expect(top30LevelStakes("etre").darija).toMatch(/[\u0600-\u06FF]/);
    expect([0,1,2,3,4].map(top30GrowthStage)).toEqual([0,1,2,2,3]);
  });

  it("combo 3 plants a striped special; wrong resets and thirsts", () => {
    let state = top30StartLevel(emptyTop30MethodState(), "verb-1", 42);
    let guard = 0;
    while ((state.matchSession?.answerCombo ?? 0) < 3 && guard < 30) {
      const step = top30CurrentTeachStep(state);
      if (!step) break;
      if (step.choices?.length || step.tiles?.length) {
        state = top30AnswerTeach(state, step.correctChoice ?? "");
      }
      state = top30AdvanceTeach(state);
      guard += 1;
    }
    expect(state.matchSession?.answerCombo).toBeGreaterThanOrEqual(3);
    expect(state.matchSession?.board.flat().some((tile) => tile.special === "row" || tile.special === "col")).toBe(true);
    expect(state.matchSession?.comboChargeNotice).toContain("combo-3");
    expect(state.matchSession?.growthCorrect).toBeGreaterThanOrEqual(3);
  });

  it("L/T match creates a bomb and special+special clears big", () => {
    const kinds: Top30TileKind[] = ["tomato", "melon", "eggplant", "pumpkin", "carrot"];
    let id = 1;
    const board = Array.from({ length: TOP30_BOARD_ROWS }, (_, row) =>
      Array.from({ length: TOP30_BOARD_COLS }, (_, col) => tile(id++, kinds[(row * 2 + col) % kinds.length])));
    // L shape of tomatoes meeting at (2,2) after swap from (2,3)? Craft directly:
    board[2][0] = tile(id++, "tomato"); board[2][1] = tile(id++, "tomato"); board[2][2] = tile(id++, "tomato");
    board[0][2] = tile(id++, "tomato"); board[1][2] = tile(id++, "tomato");
    const resolved = top30ResolveBoard(board, { seed: 7, kindCount: 5, nextTileId: id });
    expect(resolved.steps[0].createdSpecials.some((item) => item.special === "bomb")).toBe(true);
    const comboBoard = craftedBoard();
    comboBoard[3][3] = tile(900, "tomato", "bomb");
    comboBoard[3][4] = tile(901, "melon", "row");
    const outcome = top30AttemptSwap(comboBoard, { row: 3, col: 3 }, { row: 3, col: 4 }, { seed: 7, kindCount: 5, nextTileId: 1000 });
    expect(outcome.valid).toBe(true);
    expect(outcome.resolve!.totalCleared).toBeGreaterThanOrEqual(12);
  });

  it("shop accessories/skins, next unlock, daily quest and mystery seed gate", () => {
    const now = new Date(2026, 11, 31, 10).getTime();
    let state = { ...emptyTop30MethodState(), coins: 500 };
    expect(top30NextShopUnlock(state)).toBeTruthy();
    state = buyTop30ShopItem(state, "hat");
    expect(state.accessories).toContain("hat");
    state = buyTop30ShopItem(state, "marketSkin");
    expect(state.boardSkins).toContain("marketSkin");
    expect(state.activeBoardSkin).toBe("marketSkin");
    const quest = top30DailyQuest(state, now);
    expect(quest.target).toBeGreaterThan(0);
    state = top30PlantMysterySeed(state, now);
    const refused = top30RevealMysterySeed(state, now);
    expect(refused.mysterySeedRevealedDay).toBeNull();
    const progressed = { ...state, dailyQuestDay: quest.day, dailyQuestProgress: 1 };
    const revealed = top30RevealMysterySeed(progressed, now);
    expect(revealed.mysterySeedRevealedDay).toBe(quest.day);
    expect(revealed.coins).toBeGreaterThan(progressed.coins);
  });

  it("missions never repeat teach phrase ids in a level", () => {
    const state = top30StartLevel(emptyTop30MethodState(), "verb-1", 42);
    const teachIds = new Set(state.matchSession!.teachQueue.map((step) => step.phraseId).filter(Boolean));
    for (const mission of state.matchSession!.missions) {
      expect(teachIds.has(mission.phraseId), mission.id).toBe(false);
    }
    const missionIds = state.matchSession!.missions.map((mission) => mission.phraseId);
    expect(new Set(missionIds).size).toBe(missionIds.length);
  });
});
