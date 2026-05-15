import type { Cell, DifficultyId } from "@/lib/minesweeper";
import type { BattleChallenge } from "@/lib/battle";
import { DEFAULT_SKIN_ID, normalizeSkinId, type SkinId } from "@/lib/skins";
import {
  defaultLeaderboardProfile,
  normalizeLeaderboardProfile,
  type LeaderboardProfile,
} from "@/lib/leaderboard-model";

export type ThemeMode = "light" | "dark";
export type GameOutcome = "won" | "lost";
export type ReplayActionKind = "reveal" | "flag";
export type ReplayActionResult = "cascade" | "risk" | "mine" | "flagged" | "unflagged";

export type ReplayAction = {
  id: string;
  kind: ReplayActionKind;
  row: number;
  col: number;
  atSeconds: number;
  move: number;
  result: ReplayActionResult;
  revealedCount?: number;
  adjacentMines?: number;
};

export type GameReplay = {
  initialBoard: Cell[][];
  finalBoard: Cell[][];
  actions: ReplayAction[];
};

export type GameRecord = {
  id: string;
  difficultyId: DifficultyId;
  difficultyLabel: string;
  outcome: GameOutcome;
  durationSeconds: number;
  moves: number;
  flagsPlaced: number;
  boardFootprint: string;
  createdAt: string;
  battleChallenge?: BattleChallenge;
  replay?: GameReplay;
};

export type InteractionMode = "reveal" | "flag";
export type GameMode = "standard" | "daily" | "battle";

export type ActiveReplayDraft = {
  initialBoard: Cell[][] | null;
  actions: ReplayAction[];
};

export type ActiveGameSnapshot = {
  difficultyId: DifficultyId;
  board: Cell[][];
  status: "idle" | "running";
  seconds: number;
  moves: number;
  interactionMode: InteractionMode;
  mode: GameMode;
  battleChallenge?: BattleChallenge;
  replayDraft?: ActiveReplayDraft;
};

export type PlayerSnapshot = {
  theme: ThemeMode;
  activeSkinId: SkinId;
  activeDifficultyId: DifficultyId;
  history: GameRecord[];
  activeGame: ActiveGameSnapshot | null;
  updatedAt: string;
  proUnlocked: boolean;
  coachEnabled: boolean;
  leaderboardProfile: LeaderboardProfile;
};

export const STORAGE_KEY = "minesweeper-platform-snapshot";

export const defaultSnapshot: PlayerSnapshot = {
  theme: "dark",
  activeSkinId: DEFAULT_SKIN_ID,
  activeDifficultyId: "quick",
  history: [],
  activeGame: null,
  updatedAt: new Date(0).toISOString(),
  proUnlocked: false,
  coachEnabled: true,
  leaderboardProfile: defaultLeaderboardProfile,
};

export function readLocalSnapshot(): PlayerSnapshot {
  if (typeof window === "undefined") {
    return defaultSnapshot;
  }

  const rawValue = window.localStorage.getItem(STORAGE_KEY);
  if (!rawValue) {
    return defaultSnapshot;
  }

  try {
    return normalizeSnapshot(JSON.parse(rawValue));
  } catch {
    return defaultSnapshot;
  }
}

export function writeLocalSnapshot(snapshot: PlayerSnapshot): void {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
}

export function normalizeSnapshot(value: unknown): PlayerSnapshot {
  if (!value || typeof value !== "object") {
    return defaultSnapshot;
  }

  const candidate = value as Partial<PlayerSnapshot>;
  const history = Array.isArray(candidate.history)
    ? candidate.history.filter(isGameRecord).slice(0, 40)
    : [];

  return {
    theme: candidate.theme === "light" ? "light" : "dark",
    activeSkinId: normalizeSkinId(candidate.activeSkinId),
    activeDifficultyId:
      candidate.activeDifficultyId === "classic" || candidate.activeDifficultyId === "expert"
        ? candidate.activeDifficultyId
        : "quick",
    history,
    activeGame: isActiveGameSnapshot(candidate.activeGame) ? candidate.activeGame : null,
    updatedAt:
      typeof candidate.updatedAt === "string" ? candidate.updatedAt : new Date(0).toISOString(),
    proUnlocked: Boolean(candidate.proUnlocked),
    coachEnabled: candidate.coachEnabled !== false,
    leaderboardProfile: normalizeLeaderboardProfile(candidate.leaderboardProfile),
  };
}

export function buildSnapshot(
  theme: ThemeMode,
  activeSkinId: SkinId,
  activeDifficultyId: DifficultyId,
  history: GameRecord[],
  activeGame: ActiveGameSnapshot | null,
  proUnlocked: boolean,
  coachEnabled: boolean,
  leaderboardProfile: LeaderboardProfile
): PlayerSnapshot {
  return {
    theme,
    activeSkinId,
    activeDifficultyId,
    history: history.slice(0, 40),
    activeGame,
    updatedAt: new Date().toISOString(),
    proUnlocked,
    coachEnabled,
    leaderboardProfile,
  };
}

export function getPreferredSnapshot(
  localSnapshot: PlayerSnapshot,
  remoteSnapshot: PlayerSnapshot | null
): PlayerSnapshot {
  if (!remoteSnapshot) {
    return localSnapshot;
  }

  return new Date(remoteSnapshot.updatedAt).getTime() > new Date(localSnapshot.updatedAt).getTime()
    ? remoteSnapshot
    : localSnapshot;
}

function isGameRecord(value: unknown): value is GameRecord {
  if (!value || typeof value !== "object") {
    return false;
  }

  const record = value as Partial<GameRecord>;
  return (
    typeof record.id === "string" &&
    (record.difficultyId === "quick" ||
      record.difficultyId === "classic" ||
      record.difficultyId === "expert") &&
    typeof record.difficultyLabel === "string" &&
    (record.outcome === "won" || record.outcome === "lost") &&
    typeof record.durationSeconds === "number" &&
    typeof record.moves === "number" &&
    typeof record.flagsPlaced === "number" &&
    typeof record.boardFootprint === "string" &&
    typeof record.createdAt === "string" &&
    (typeof record.battleChallenge === "undefined" ||
      isBattleChallenge(record.battleChallenge)) &&
    (typeof record.replay === "undefined" || isGameReplay(record.replay))
  );
}

function isActiveGameSnapshot(value: unknown): value is ActiveGameSnapshot {
  if (!value || typeof value !== "object") {
    return false;
  }

  const snapshot = value as Partial<ActiveGameSnapshot>;
  return (
    (snapshot.difficultyId === "quick" ||
      snapshot.difficultyId === "classic" ||
      snapshot.difficultyId === "expert") &&
    (snapshot.status === "idle" || snapshot.status === "running") &&
    typeof snapshot.seconds === "number" &&
    typeof snapshot.moves === "number" &&
    (snapshot.interactionMode === "reveal" || snapshot.interactionMode === "flag") &&
    (snapshot.mode === "standard" || snapshot.mode === "daily" || snapshot.mode === "battle") &&
    (typeof snapshot.battleChallenge === "undefined" ||
      isBattleChallenge(snapshot.battleChallenge)) &&
    isCellGrid(snapshot.board) &&
    (typeof snapshot.replayDraft === "undefined" || isActiveReplayDraft(snapshot.replayDraft))
  );
}

function isBattleChallenge(value: unknown): value is BattleChallenge {
  if (!value || typeof value !== "object") {
    return false;
  }

  const challenge = value as Partial<BattleChallenge>;
  return (
    (challenge.difficultyId === "quick" ||
      challenge.difficultyId === "classic" ||
      challenge.difficultyId === "expert") &&
    typeof challenge.seed === "string" &&
    /^[a-z0-9-]{6,32}$/i.test(challenge.seed)
  );
}

function isActiveReplayDraft(value: unknown): value is ActiveReplayDraft {
  if (!value || typeof value !== "object") {
    return false;
  }

  const draft = value as Partial<ActiveReplayDraft>;
  return (
    (draft.initialBoard === null || isCellGrid(draft.initialBoard)) &&
    Array.isArray(draft.actions) &&
    draft.actions.every(isReplayAction)
  );
}

function isGameReplay(value: unknown): value is GameReplay {
  if (!value || typeof value !== "object") {
    return false;
  }

  const replay = value as Partial<GameReplay>;
  return (
    isCellGrid(replay.initialBoard) &&
    isCellGrid(replay.finalBoard) &&
    Array.isArray(replay.actions) &&
    replay.actions.every(isReplayAction)
  );
}

function isReplayAction(value: unknown): value is ReplayAction {
  if (!value || typeof value !== "object") {
    return false;
  }

  const action = value as Partial<ReplayAction>;
  return (
    typeof action.id === "string" &&
    (action.kind === "reveal" || action.kind === "flag") &&
    typeof action.row === "number" &&
    typeof action.col === "number" &&
    typeof action.atSeconds === "number" &&
    typeof action.move === "number" &&
    (action.result === "cascade" ||
      action.result === "risk" ||
      action.result === "mine" ||
      action.result === "flagged" ||
      action.result === "unflagged") &&
    (typeof action.revealedCount === "undefined" || typeof action.revealedCount === "number") &&
    (typeof action.adjacentMines === "undefined" || typeof action.adjacentMines === "number")
  );
}

function isCellGrid(value: unknown): value is Cell[][] {
  if (!Array.isArray(value)) {
    return false;
  }

  return value.every(
    (row) =>
      Array.isArray(row) &&
      row.every((cell) => {
        if (!cell || typeof cell !== "object") {
          return false;
        }

        const candidate = cell as Partial<Cell>;
        return (
          typeof candidate.row === "number" &&
          typeof candidate.col === "number" &&
          typeof candidate.isMine === "boolean" &&
          typeof candidate.isRevealed === "boolean" &&
          typeof candidate.isFlagged === "boolean" &&
          typeof candidate.adjacentMines === "number" &&
          typeof candidate.isExploded === "boolean"
        );
      })
  );
}
