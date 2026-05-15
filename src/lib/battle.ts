import {
  DIFFICULTIES,
  initializeBoard,
  revealCell,
  type Cell,
  type DifficultyConfig,
  type DifficultyId,
} from "@/lib/minesweeper";
import { createSeededRandom } from "@/lib/daily";

export const BATTLE_QUERY_PARAM = "battle";

export type BattleChallenge = {
  difficultyId: DifficultyId;
  seed: string;
};

const BATTLE_SEED_PATTERN = /^[a-z0-9-]{6,32}$/i;

export function createBattleChallenge(difficultyId: DifficultyId): BattleChallenge {
  return {
    difficultyId,
    seed: createBattleSeed(),
  };
}

export function encodeBattleChallenge(challenge: BattleChallenge): string {
  return `${challenge.difficultyId}.${challenge.seed}`;
}

export function parseBattleChallenge(value: string | null): BattleChallenge | null {
  if (!value) {
    return null;
  }

  const parts = value.split(".");
  if (parts.length !== 2) {
    return null;
  }

  const [difficultyId, seed] = parts;
  if (!isDifficultyId(difficultyId) || !seed || !BATTLE_SEED_PATTERN.test(seed)) {
    return null;
  }

  return {
    difficultyId,
    seed,
  };
}

export function buildBattleUrl(baseUrl: string, challenge: BattleChallenge): string {
  const url = new URL("/", baseUrl);
  url.searchParams.set(BATTLE_QUERY_PARAM, encodeBattleChallenge(challenge));
  return url.toString();
}

export function getBattleChallengeId(challenge: BattleChallenge): string {
  return encodeBattleChallenge(challenge);
}

export function buildBattleSeed(challenge: BattleChallenge): string {
  return `battle:${challenge.difficultyId}:${challenge.seed}`;
}

export function getBattleOpeningCell(config: DifficultyConfig): { row: number; col: number } {
  return {
    row: Math.floor(config.rows / 2),
    col: Math.floor(config.cols / 2),
  };
}

export function buildBattleStartBoard(challenge: BattleChallenge): Cell[][] {
  const config = DIFFICULTIES[challenge.difficultyId];
  const openingCell = getBattleOpeningCell(config);
  const board = initializeBoard(
    config,
    openingCell.row,
    openingCell.col,
    undefined,
    createSeededRandom(buildBattleSeed(challenge))
  );

  return revealCell(board, openingCell.row, openingCell.col).board;
}

export function isSameBattleChallenge(
  left: BattleChallenge | undefined,
  right: BattleChallenge | null
): boolean {
  return Boolean(
    left &&
      right &&
      left.difficultyId === right.difficultyId &&
      left.seed === right.seed
  );
}

function createBattleSeed(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID().slice(0, 8);
  }

  return Math.random().toString(36).slice(2, 10).padEnd(8, "0");
}

function isDifficultyId(value: string | undefined): value is DifficultyId {
  return value === "quick" || value === "classic" || value === "expert";
}
