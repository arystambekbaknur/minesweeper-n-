import {
  countFlags,
  countRevealed,
  type Cell,
  type DifficultyId,
  type GameStatus,
} from "@/lib/minesweeper";
import type { BattleChallenge } from "@/lib/battle";
import {
  type ActiveGameSnapshot,
  type GameMode,
  type InteractionMode,
  type ReplayAction,
} from "@/lib/storage";

export function buildActiveGameSnapshot(
  difficultyId: DifficultyId,
  board: Cell[][],
  status: GameStatus,
  seconds: number,
  moves: number,
  interactionMode: InteractionMode,
  mode: GameMode,
  replayInitialBoard: Cell[][] | null,
  replayActions: ReplayAction[],
  battleChallenge: BattleChallenge | null
): ActiveGameSnapshot | null {
  if (!shouldPersistActiveGame(board, status, moves)) {
    return null;
  }

  return {
    difficultyId,
    board,
    status: status as ActiveGameSnapshot["status"],
    seconds,
    moves,
    interactionMode,
    mode,
    ...(battleChallenge ? { battleChallenge } : {}),
    replayDraft: {
      initialBoard: replayInitialBoard,
      actions: replayActions,
    },
  };
}

export function shouldPersistActiveGame(
  board: Cell[][],
  status: GameStatus,
  moves: number
): boolean {
  if (status === "won" || status === "lost") {
    return false;
  }

  return status === "running" || moves > 0 || countFlags(board) > 0 || countRevealed(board) > 0;
}

export function getDefaultZoom(difficultyId: DifficultyId): number {
  if (difficultyId === "expert") {
    return 0.82;
  }

  if (difficultyId === "classic") {
    return 0.94;
  }

  return 1;
}

export function clampZoom(value: number): number {
  return Math.min(1.4, Math.max(0.65, Math.round(value * 100) / 100));
}
