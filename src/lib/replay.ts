import {
  revealCell,
  toggleFlag,
  type Cell,
} from "@/lib/minesweeper";
import {
  type GameRecord,
  type GameReplay,
  type ReplayAction,
} from "@/lib/storage";

export function buildRevealReplayAction(
  cell: Cell,
  row: number,
  col: number,
  atSeconds: number,
  move: number,
  revealedCount: number,
  exploded: boolean
): ReplayAction {
  return {
    id: crypto.randomUUID(),
    kind: "reveal",
    row,
    col,
    atSeconds,
    move,
    result: exploded ? "mine" : revealedCount > 1 || cell.adjacentMines === 0 ? "cascade" : "risk",
    revealedCount,
    adjacentMines: cell.adjacentMines,
  };
}

export function buildFlagReplayAction(
  cell: Cell,
  row: number,
  col: number,
  atSeconds: number,
  move: number
): ReplayAction {
  return {
    id: crypto.randomUUID(),
    kind: "flag",
    row,
    col,
    atSeconds,
    move,
    result: cell.isFlagged ? "unflagged" : "flagged",
  };
}

export function buildReplayBoard(replay: GameReplay, step: number): Cell[][] {
  if (step >= replay.actions.length) {
    return cloneReplayBoard(replay.finalBoard);
  }

  let replayBoard = cloneReplayBoard(replay.initialBoard);
  for (const action of replay.actions.slice(0, step)) {
    replayBoard =
      action.kind === "flag"
        ? toggleFlag(replayBoard, action.row, action.col)
        : revealCell(replayBoard, action.row, action.col).board;
  }

  return replayBoard;
}

export function buildReplaySummary(record: GameRecord) {
  const actions = record.replay?.actions ?? [];

  return {
    risks: actions.filter((action) => action.result === "risk" || action.result === "mine").length,
    flags: actions.filter((action) => action.result === "flagged").length,
    mistakes: actions.filter((action) => action.result === "mine").length,
    cascades: actions.filter((action) => action.result === "cascade").length,
  };
}

export function formatReplayAction(action: ReplayAction): string {
  if (action.result === "flagged") {
    return "Флаг поставлен";
  }
  if (action.result === "unflagged") {
    return "Флаг снят";
  }
  if (action.result === "mine") {
    return "Ошибка: мина";
  }
  if (action.result === "risk") {
    return `Риск: число ${action.adjacentMines ?? "?"}`;
  }

  return `Каскад: ${action.revealedCount ?? 0} клеток`;
}

function cloneReplayBoard(board: Cell[][]): Cell[][] {
  return board.map((row) => row.map((cell) => ({ ...cell })));
}
